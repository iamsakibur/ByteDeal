import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatPrice = (dollars: number) => usd.format(dollars);
export const formatCents = (cents: number) => usd.format(cents / 100);

/** Only same-site paths, to prevent open redirects. */
export function safeRedirectPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  const url = new URL(value, "http://local.invalid");
  return url.origin === "http://local.invalid" ? url.pathname + url.search : "/";
}
