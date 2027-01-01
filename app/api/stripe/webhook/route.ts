import type Stripe from "stripe";
import { fulfillCheckout } from "@/lib/server/fulfill";
import { getStripe } from "@/lib/server/stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return Response.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    // The signature is computed over the raw body.
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch (error) {
    console.error("Invalid Stripe webhook", error);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    try {
      await fulfillCheckout(event.data.object.id);
    } catch (error) {
      console.error("Fulfillment failed", error);
      // Non-2xx makes Stripe retry.
      return Response.json({ error: "Fulfillment failed" }, { status: 500 });
    }
  }

  return Response.json({ received: true });
}
