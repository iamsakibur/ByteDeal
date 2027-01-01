import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

// Load .env / .env.local exactly like Next.js does
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  // Not required for `prisma generate`, so an unset value must not throw
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
