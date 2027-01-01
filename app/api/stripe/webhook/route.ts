import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { fulfillOrder } from "@/lib/fulfill-order";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });
  }
  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  let event: Stripe.Event;
  try {
    // The signature is checked against the raw body
    event = getStripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch (error) {
    console.error("Invalid Stripe signature", error);
    return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      await fulfillOrder(event.data.object.id);
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    // A 500 makes Stripe retry
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
