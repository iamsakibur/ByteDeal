import "server-only";
import { client } from "./client";

/** Fresh, published-only reads for prices. Never served from the CDN. */
export const serverClient = client.withConfig({
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
});
