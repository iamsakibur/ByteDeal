import "server-only";
import Stripe from "stripe";

let stripe: Stripe | undefined;

// Created on first use so `next build` works without the secret
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return (stripe ??= new Stripe(key, { apiVersion: "2026-12-16.endive" }));
}
