# ByteDeal

## Setup
Requires Node 22.21+ and pnpm.

1. `cp .env.example .env` and fill it in. Clerk keys are no longer used.
2. `pnpm install` (also generates the Prisma client)
3. `pnpm exec prisma migrate deploy`
4. `pnpm dev`

`pnpm build` applies pending Prisma migrations before building. Set `DATABASE_URL` to the
intended PostgreSQL database for each deployment environment. Do not use `prisma db push`;
schema changes must be committed as migrations.

## Stripe webhook
Endpoint: `/api/stripe/webhook`. Events: `checkout.session.completed` and
`checkout.session.async_payment_succeeded`.

Local test: `stripe listen --forward-to localhost:3000/api/stripe/webhook`

## Notes
- Passwords are stored as scrypt hashes in `User.imageUrl` (no new column). Never expose that column.
- There is no password reset (it needs an email service).
- Prisma stays on 7.x: Prisma 8 replaces `@prisma/client` entirely.
- ESLint stays on 9.x and `typescript` is the 6.x API package until the lint plugins support newer
  versions. `pnpm typecheck` uses TypeScript 7.
