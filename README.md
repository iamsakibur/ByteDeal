# ByteDeal

Next.js 16, Sanity, Stripe Checkout, Prisma 7 (PostgreSQL), email/password auth.

## Setup

Needs Node 22.12+ and pnpm.

    cp .env.example .env.local   # fill in values
    pnpm install
    pnpm db:push                 # NEW database only
    pnpm dev

## Upgrading an existing database

Back up, then run `prisma/manual/upgrade-from-clerk.sql` once **instead of** `db:push`.
It empties cart line items. Old Clerk users must sign up again with the same email.

## Stripe

Webhook endpoint: `/api/stripe/webhook`, API version `2026-12-16.endive`, events
`checkout.session.completed` and `checkout.session.async_payment_succeeded`.

    stripe listen --forward-to localhost:3000/api/stripe/webhook

## Held back on purpose

- `prisma` stays on 7: Prisma 8 replaces `@prisma/client` and needs a rewrite.
- `typescript` 6 and `eslint` 9: the Next.js lint plugins don't support 7 / 10 yet.

## Not included

Password reset, email verification, promo codes (the Sanity schema exists but is unused),
stock tracking, refunds. Login rate limiting is in memory, per server instance.
