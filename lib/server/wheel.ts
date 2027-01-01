import "server-only";
import { client } from "@/sanity/lib/client";
import type { Product } from "@/sanity.types";

const WHEEL_QUERY = `*[_type == "product" && price > 0 && defined(image.asset)] | order(_id) [0...7]{_id, title, description, price, image}`;

/** One winner per UTC day, decided on the server for both display and claim. */
export async function getWheelConfiguration() {
  const products = await client.fetch<Product[]>(WHEEL_QUERY, {}, { next: { revalidate: 300 } });
  const day = Math.floor(Date.now() / 86_400_000);
  return { products, winningIndex: products.length ? day % products.length : 0 };
}
