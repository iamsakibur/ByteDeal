-- Run once against a database created by the previous schema, BEFORE deploying the new code.
-- Back up first. Cart line items are deleted: old rows stored client-supplied prices and
-- free prizes with no prize flag, so they cannot be carried over safely.
BEGIN;

ALTER TABLE "User"
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "prizeClaimedAt" TIMESTAMP(3),
  ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "imageUrl" SET DEFAULT '';

CREATE TABLE "Session" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

DELETE FROM "CartLineItem";
ALTER TABLE "CartLineItem"
  DROP COLUMN "title",
  DROP COLUMN "price",
  DROP COLUMN "image",
  ADD COLUMN "isPrize" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
CREATE UNIQUE INDEX "CartLineItem_cartId_sanityProductId_isPrize_key"
  ON "CartLineItem"("cartId", "sanityProductId", "isPrize");

CREATE TABLE "FulfilledSession" (
  "id" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FulfilledSession_pkey" PRIMARY KEY ("id")
);

COMMIT;
