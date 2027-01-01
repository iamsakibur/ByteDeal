"use server";

import { getCurrentUser } from "@/lib/auth/session";
import { findCart, getCartView } from "@/lib/server/cart";
import { getStripe } from "@/lib/server/stripe";

export async function createCheckoutSession(): Promise<{ url: string } | { error: string }> {
  try {
    const [user, cart, view] = await Promise.all([getCurrentUser(), findCart(), getCartView()]);
    if (!cart || view.items.length === 0) return { error: "Your cart is empty." };
    if (view.items.some((i) => !i.available)) {
      return { error: "Remove unavailable products before checking out." };
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    if (!baseUrl) throw new Error("NEXT_PUBLIC_BASE_URL is not set");

    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: view.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: item.unitCents,
          product_data: {
            name: item.isPrize ? `${item.title} (Prize)` : item.title,
            images: item.image ? [item.image] : undefined,
            metadata: { sanityProductId: item.productId, isPrize: String(item.isPrize) },
          },
        },
      })),
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: baseUrl,
      customer_email: user?.email,
      client_reference_id: cart.id,
      metadata: { cartId: cart.id, userId: user?.id ?? "" },
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: view.shippingCents === 0 ? "Free Shipping" : "Shipping",
            fixed_amount: { currency: "usd", amount: view.shippingCents },
            delivery_estimate: {
              minimum: { unit: "business_day", value: 3 },
              maximum: { unit: "business_day", value: 5 },
            },
          },
        },
      ],
    });

    return session.url ? { url: session.url } : { error: "Could not start checkout." };
  } catch (error) {
    console.error("Checkout failed", error);
    return { error: "Could not start checkout. Please try again." };
  }
}
