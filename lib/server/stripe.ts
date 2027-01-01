import "server-only";
import Stripe from "stripe";

let stripe: Stripe | undefined;

/** Created lazily so builds don't need the key. The SDK pins its own API version. */
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return (stripe ??= new Stripe(key));
}
