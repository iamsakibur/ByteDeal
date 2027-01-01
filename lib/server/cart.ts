import "server-only";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { cookieOptions, getCurrentUser } from "@/lib/auth/session";
import { calculateTotals, MAX_QUANTITY, toCents } from "@/lib/pricing";
import { getCatalogProducts, imageUrl, isSellable } from "@/lib/server/catalog";
import type { CartLine, CartView } from "@/lib/types";

const COOKIE = "bd_cart";
const withItems = { items: { orderBy: { createdAt: "asc" } } } as const;

/** The cart always comes from the session or an httpOnly cookie, never from an argument. */
export async function findCart() {
  const user = await getCurrentUser();
  if (user) return prisma.cart.findUnique({ where: { userId: user.id }, include: withItems });

  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  // `userId: null` stops a leftover cookie from reading an account's cart.
  return prisma.cart.findFirst({ where: { id, userId: null }, include: withItems });
}

export async function findOrCreateCart() {
  const existing = await findCart();
  if (existing) return existing;

  const user = await getCurrentUser();
  if (user) {
    return prisma.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
      include: withItems,
    });
  }

  const cart = await prisma.cart.create({ data: {}, include: withItems });
  (await cookies()).set(COOKIE, cart.id, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
  return cart;
}

export async function getCartView(): Promise<CartView> {
  const cart = await findCart();
  const rows = cart?.items ?? [];
  const products = await getCatalogProducts(rows.map((r) => r.sanityProductId));

  const items: CartLine[] = rows.map((row) => {
    const product = products.get(row.sanityProductId);
    const available = isSellable(product);
    return {
      productId: row.sanityProductId,
      isPrize: row.isPrize,
      title: product?.title ?? "Unavailable product",
      unitCents: row.isPrize || !available ? 0 : toCents(product.price),
      quantity: row.quantity,
      image: imageUrl(product, 160),
      available,
    };
  });

  return { items, ...calculateTotals(items.filter((i) => i.available)) };
}

export async function addToUserCart(cartId: string, sanityProductId: string, quantity: number) {
  const key = { cartId, sanityProductId, isPrize: false };
  await prisma.cartLineItem.upsert({
    where: { cartId_sanityProductId_isPrize: key },
    update: { quantity: { increment: quantity } },
    create: { ...key, quantity: Math.min(quantity, MAX_QUANTITY) },
  });
  await prisma.cartLineItem.updateMany({
    where: { ...key, quantity: { gt: MAX_QUANTITY } },
    data: { quantity: MAX_QUANTITY },
  });
}

/** Called right after sign-in / sign-up. */
export async function mergeGuestCart(userId: string) {
  const store = await cookies();
  const guestId = store.get(COOKIE)?.value;
  if (!guestId) return;

  const guest = await prisma.cart.findFirst({
    where: { id: guestId, userId: null },
    include: withItems,
  });

  if (guest) {
    const userCart = await prisma.cart.findUnique({ where: { userId } });
    if (!userCart) {
      await prisma.cart.update({ where: { id: guest.id }, data: { userId } });
    } else {
      for (const item of guest.items.filter((i) => !i.isPrize)) {
        await addToUserCart(userCart.id, item.sanityProductId, item.quantity);
      }
      await prisma.cart.delete({ where: { id: guest.id } });
    }
  }
  store.delete(COOKIE);
}

export async function forgetGuestCart() {
  (await cookies()).delete(COOKIE);
}
