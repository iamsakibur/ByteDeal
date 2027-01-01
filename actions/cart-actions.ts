"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { MAX_LINES, MAX_QUANTITY } from "@/lib/pricing";
import { addToUserCart, findCart, findOrCreateCart, getCartView } from "@/lib/server/cart";
import { getCatalogProducts, isSellable } from "@/lib/server/catalog";
import { getWheelConfiguration } from "@/lib/server/wheel";

const productId = z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/);

export async function loadCart() {
  const [user, cart] = await Promise.all([getCurrentUser(), getCartView()]);
  return { user, cart };
}

export async function addItem(id: string) {
  const sanityProductId = productId.parse(id);
  const products = await getCatalogProducts([sanityProductId]);
  if (!isSellable(products.get(sanityProductId))) throw new Error("Product unavailable");

  const cart = await findOrCreateCart();
  const exists = cart.items.some((i) => i.sanityProductId === sanityProductId && !i.isPrize);
  if (!exists && cart.items.length >= MAX_LINES) throw new Error("Cart is full");

  await addToUserCart(cart.id, sanityProductId, 1);
  return getCartView();
}

/** A quantity of 0 removes the line. */
export async function setQuantity(id: string, isPrize: boolean, quantity: number) {
  const sanityProductId = productId.parse(id);
  const prize = z.boolean().parse(isPrize);
  const next = z.number().int().min(0).max(prize ? 1 : MAX_QUANTITY).parse(quantity);

  const cart = await findCart();
  if (cart) {
    const where = { cartId: cart.id, sanityProductId, isPrize: prize };
    if (next === 0) await prisma.cartLineItem.deleteMany({ where });
    else await prisma.cartLineItem.updateMany({ where, data: { quantity: next } });
  }
  return getCartView();
}

export async function claimPrize(id: string) {
  const sanityProductId = productId.parse(id);
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to claim your prize." };

  const { products, winningIndex } = await getWheelConfiguration();
  if (products[winningIndex]?._id !== sanityProductId) {
    return { error: "This prize has expired. Refresh the page and try again." };
  }

  const cart = await findOrCreateCart();
  const claimed = await prisma.$transaction(async (tx) => {
    // Conditional update makes "one prize per account" safe under concurrent requests.
    const { count } = await tx.user.updateMany({
      where: { id: user.id, prizeClaimedAt: null },
      data: { prizeClaimedAt: new Date() },
    });
    if (count === 0) return false;
    await tx.cartLineItem.create({
      data: { cartId: cart.id, sanityProductId, quantity: 1, isPrize: true },
    });
    return true;
  });

  if (!claimed) return { error: "You have already claimed a prize." };
  return { cart: await getCartView() };
}
