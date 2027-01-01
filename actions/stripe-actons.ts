"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { currentUser } from "@/lib/auth/server";
import { findCart } from "@/lib/cart";
import { getProductsForCart } from "@/lib/products";
import { getTotals, isPrize, MAX_QUANTITY, toCents } from "@/lib/pricing";
import { getStripe } from "@/lib/stripe";

export type CheckoutResult = { url: string } | { error: string };

// Errors are returned, not thrown: Next.js hides thrown messages in production
export const createCheckoutSession = async (cartId: string): Promise<CheckoutResult> => {
  try {
    const cart = await findCart(z.string().min(1).max(128).parse(cartId));
    if (!cart || cart.items.length === 0) return { error: "Your cart is empty" };

    // Re-price every paid line from Sanity before charging
    const products = await getProductsForCart(cart.items.map((item) => item.sanityProductId));
    let changed = false;
    let prizes = 0;
    const items = [];

    for (const item of cart.items) {
      if (isPrize(item) && prizes++ === 0) {
        items.push({ ...item, quantity: 1 });
        continue;
      }
      const product = products.get(item.sanityProductId);
      if (!product || isPrize(item)) {
        await prisma.cartLineItem.delete({ where: { id: item.id } });
        changed = true;
        continue;
      }
      const quantity = Math.min(MAX_QUANTITY, item.quantity);
      if (product.price !== item.price || quantity !== item.quantity) {
        await prisma.cartLineItem.update({ where: { id: item.id }, data: { ...product, quantity } });
        changed = true;
      }
      items.push({ ...item, ...product, quantity });
    }

    if (changed) {
      return { error: "Some prices or items changed. Please review your cart and try again." };
    }

    const user = await currentUser();
    const { shipping } = getTotals(items);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "");
    if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not set");

    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: toCents(item.price),
          product_data: {
            name: item.title,
            images: item.image.startsWith("https://") ? [item.image] : undefined,
            metadata: { sanityProductId: item.sanityProductId, cartItemId: item.id },
          },
        },
      })),
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: baseUrl,
      customer_email: user?.emailAddresses[0].emailAddress,
      metadata: { cartId: cart.id, userId: user?.id ?? "-" },
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { currency: "usd", amount: toCents(shipping) },
            display_name: shipping === 0 ? "Free Shipping" : "Shipping",
            delivery_estimate: {
              minimum: { unit: "business_day", value: 3 },
              maximum: { unit: "business_day", value: 5 },
            },
          },
        },
      ],
    });

    return session.url ? { url: session.url } : { error: "Could not start checkout" };
  } catch (error) {
    console.error("Checkout error:", error);
    return { error: "Could not start checkout. Please try again." };
  }
};
