import "server-only";
import type { Product } from "@/sanity.types";
import { serverClient } from "@/sanity/lib/server-client";

export const getWheelProducts = () =>
  serverClient.fetch<Product[]>(`*[_type == "product"] | order(_id)[0..6]`);

export function getWinningIndex(count: number, date = new Date()) {
  if (count === 0) return 0;
  return (date.getUTCDate() * 31 + date.getUTCMonth() * 12 + date.getUTCFullYear()) % count;
}
