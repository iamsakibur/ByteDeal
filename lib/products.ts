import "server-only";
import type { Product } from "@/sanity.types";
import { serverClient } from "@/sanity/lib/server-client";
import { urlFor } from "@/sanity/lib/image";

export async function getProductsForCart(ids: string[]) {
  const products = await serverClient.fetch<Product[]>(
    `*[_type == "product" && _id in $ids]{ _id, title, price, image }`,
    { ids },
  );

  return new Map(
    products
      .filter((p) => p.title && typeof p.price === "number" && p.price > 0)
      .map((p) => [
        p._id,
        {
          title: p.title!,
          price: p.price!,
          image: p.image?.asset ? urlFor(p.image).url() : "",
        },
      ]),
  );
}
