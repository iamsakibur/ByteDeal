import "server-only";
import type Stripe from "stripe";
import prisma from "@/lib/prisma";
import { getStripe } from "@/lib/server/stripe";
import { client } from "@/sanity/lib/client";

/**
 * Safe to call repeatedly and concurrently (webhook retries + success page).
 * Works from what Stripe says was paid for, not from the current cart.
 */
export async function fulfillCheckout(sessionId: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const cartId = session.metadata?.cartId;
  // Delayed methods stay "unpaid" until async_payment_succeeded.
  if (!cartId || session.status !== "complete" || session.payment_status === "unpaid") return session;
  if (await prisma.fulfilledSession.findUnique({ where: { id: session.id } })) return session;

  const lines = await stripe.checkout.sessions
    .listLineItems(session.id, { limit: 100, expand: ["data.price.product"] })
    .autoPagingToArray({ limit: 100 });

  const purchased = lines.map((line) => {
    const product = line.price?.product as Stripe.Product;
    return {
      key: line.id,
      productId: product.metadata.sanityProductId,
      isPrize: product.metadata.isPrize === "true",
      quantity: line.quantity ?? 0,
      price: (line.price?.unit_amount ?? 0) / 100,
    };
  });

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) throw new Error("SANITY_API_WRITE_TOKEN is not set");

  const shipping = session.collected_information?.shipping_details;
  const paymentIntent = session.payment_intent;
  const customer = session.customer;

  await client.withConfig({ token, useCdn: false }).createIfNotExists({
    // Deterministic id = one order per session. The dot makes it private (token required to read).
    _id: `order.${session.id}`,
    _type: "order",
    orderId: session.id.slice(-8).toUpperCase(),
    orderDate: new Date(session.created * 1000).toISOString(),
    customerId: session.metadata?.userId || undefined,
    customerEmail: session.customer_details?.email ?? undefined,
    customerName: shipping?.name ?? session.customer_details?.name ?? undefined,
    stripeCustomerId: typeof customer === "string" ? customer : customer?.id,
    stripeCheckoutSessionId: session.id,
    stripePaymentIntentId: typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id,
    totalPrice: (session.amount_total ?? 0) / 100,
    shippingAddress: {
      _type: "shippingAddress",
      name: shipping?.name,
      line1: shipping?.address.line1 ?? undefined,
      line2: shipping?.address.line2 ?? undefined,
      city: shipping?.address.city ?? undefined,
      state: shipping?.address.state ?? undefined,
      postalCode: shipping?.address.postal_code ?? undefined,
      country: shipping?.address.country ?? undefined,
    },
    orderItems: purchased.map((p) => ({
      _type: "orderItem",
      _key: p.key,
      // Weak, so a product deleted mid-checkout can't block a paid order.
      product: { _type: "reference", _ref: p.productId, _weak: true },
      quantity: p.quantity,
      price: p.price,
    })),
    status: "PROCESSING",
  });

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.fulfilledSession.createMany({
      data: [{ id: session.id }],
      skipDuplicates: true,
    });
    if (count === 0) return;

    // Remove only what was bought; items added after checkout started stay.
    for (const p of purchased) {
      const where = { cartId, sanityProductId: p.productId, isPrize: p.isPrize };
      await tx.cartLineItem.updateMany({ where, data: { quantity: { decrement: p.quantity } } });
    }
    await tx.cartLineItem.deleteMany({ where: { cartId, quantity: { lte: 0 } } });
  });

  return session;
}
