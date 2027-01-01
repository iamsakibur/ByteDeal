CREATE SCHEMA IF NOT EXISTS "public";

CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Cart" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "CartLineItem" (
    "id" TEXT NOT NULL,
    "sanityProductId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "image" TEXT NOT NULL,
    "cartId" TEXT NOT NULL,
    CONSTRAINT "CartLineItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "Cart_userId_key" ON "Cart"("userId");

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'Cart_userId_fkey' AND conrelid = '"Cart"'::regclass
    ) THEN
        ALTER TABLE "Cart"
        ADD CONSTRAINT "Cart_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'CartLineItem_cartId_fkey'
          AND conrelid = '"CartLineItem"'::regclass
    ) THEN
        ALTER TABLE "CartLineItem"
        ADD CONSTRAINT "CartLineItem_cartId_fkey"
        FOREIGN KEY ("cartId") REFERENCES "Cart"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END
$migration$;
