import "server-only";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import type { Product } from "@/sanity.types";

const PRODUCTS_BY_ID = `*[_type == "product" && _id in $ids]{_id, title, price, image}`;

/** Uncached, published-only read: this is the source of truth for money. */
export async function getCatalogProducts(ids: string[]) {
  if (ids.length === 0) return new Map<string, Product>();
  const products = await client
    .withConfig({ useCdn: false, perspective: "published" })
    .fetch<Product[]>(PRODUCTS_BY_ID, { ids }, { cache: "no-store" });
  return new Map(products.map((p) => [p._id, p]));
}

export const isSellable = (p?: Product): p is Product & { title: string; price: number } =>
  Boolean(p?.title && typeof p.price === "number" && p.price > 0);

export const imageUrl = (p: Product | undefined, size = 400) =>
  p?.image?.asset ? urlFor(p.image).width(size).height(size).fit("max").auto("format").url() : null;
