import "server-only";
import { client } from "./client";

export const writeClient = client.withConfig({
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_WRITE_TOKEN,
});
