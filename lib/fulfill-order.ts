import "server-only";
import type Stripe from "stripe";
import prisma from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { writeClient } from "@/sanity/lib/write-client";

type OrderLine = {
  key: string;
  productId: string;
  quantity: number;
  price: number;
  cartItemId?: string;
};

async function getLines(sessionId: string, cartId: string): Promise<OrderLine[]> {
  const lines: OrderLine[] = [];

  for await (const line of getStripe().checkout.sessions.listLineItems(sessionId, {
    limit: 100,
    expand: ["data.price.product"],
  })) {
    const product = line.price?.product as Stripe.Product | undefined;
    const { sanityProductId, cartItemId } = product?.metadata ?? {};
    if (!sanityProductId) continue;
    lines.push({
      key: cartItemId || line.id,
      productId: sanityProductId,
      quantity: line.quantity ?? 1,
      price: (line.price?.unit_amount ?? 0) / 100,
      cartItemId,
    });
  }
  if (lines.length) return lines;

  // Sessions created before this version carry no metadata: use the cart
  const items = await prisma.cartLineItem.findMany({ where: { cartId } });
  return items.map((item) => ({
    key: item.id,
    productId: item.sanityProductId,
    quantity: item.quantity,
    price: item.price,
    cartItemId: item.id,
  }));
}

/**
 * Creates the Sanity order for a paid Checkout Session.
 * Safe to run many times, also concurrently (webhook retries and the success page).
 */
export async function fulfillOrder(sessionId: string) {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  const cartId = session.metadata?.cartId;
  if (!cartId || session.status !== "complete" || session.payment_status === "unpaid") return;

  const orderId = `order-${session.id}`; // deterministic: one order per session
  const lines = await getLines(session.id, cartId);

  if (!(await writeClient.getDocument(orderId))) {
    if (!lines.length) throw new Error(`No line items for paid session ${session.id}`);

    // A product deleted after checkout must not block saving a paid order
    const existing = new Set(
      await writeClient.fetch<string[]>(`*[_id in $ids]._id`, {
        ids: lines.map((line) => line.productId),
      }),
    );
    const shipping = session.collected_information?.shipping_details;
    const userId = session.metadata?.userId;
    const text = (value: string | null | undefined) => value ?? undefined;
    const idOf = (value: string | { id: string } | null) =>
      typeof value === "string" ? value : value?.id;

    await writeClient.createIfNotExists({
      _id: orderId,
      _type: "order",
      orderId: session.id.slice(-8).toUpperCase(),
      orderDate: new Date(session.created * 1000).toISOString(),
      customerId: userId && userId !== "-" && userId !== "-1" ? userId : undefined,
      customerEmail: text(session.customer_details?.email),
      customerName: text(shipping?.name ?? session.customer_details?.name),
      stripeCustomerId: idOf(session.customer),
      stripeCheckoutSessionId: session.id,
      stripePaymentIntentId: idOf(session.payment_intent),
      totalPrice: (session.amount_total ?? 0) / 100,
      shippingAddress: {
        _type: "shippingAddress",
        name: text(shipping?.name),
        line1: text(shipping?.address.line1),
        line2: shipping?.address.line2 ?? "",
        city: text(shipping?.address.city),
        state: text(shipping?.address.state),
        postalCode: text(shipping?.address.postal_code),
        country: text(shipping?.address.country),
      },
      orderItems: lines.map((line) => ({
        _type: "orderItem",
        _key: line.key,
        product: {
          _type: "reference",
          _ref: line.productId,
          ...(existing.has(line.productId) ? {} : { _weak: true }),
        },
        quantity: line.quantity,
        price: line.price,
      })),
      status: "PROCESSING",
    });
  }

  // Remove only what was bought; items added afterwards stay in the cart
  await prisma.cartLineItem.deleteMany({
    where: { cartId, id: { in: lines.flatMap((line) => line.cartItemId ?? []) } },
  });
}