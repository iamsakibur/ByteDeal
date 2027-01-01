"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { currentUser } from "@/lib/auth/server";
import * as carts from "@/lib/cart";
import { getProductsForCart } from "@/lib/products";
import { isPrize, MAX_QUANTITY, PRIZE_PREFIX } from "@/lib/pricing";
import { getWheelProducts, getWinningIndex } from "@/lib/wheel";
import type { Product } from "@/sanity.types";

// Server Actions are public endpoints: validate every argument and never accept a price
const idSchema = z.string().min(1).max(128);
const cartIdSchema = idSchema.nullish();
const quantitySchema = z.number().int().min(0).max(1000);

export const createCart = async () => carts.createCart();

export const getOrCreateCart = async (cartId?: string | null) =>
  carts.getOrCreateCart(cartIdSchema.parse(cartId));

/** Read-only: visitors without a cart do not create database rows. */
export const getCart = async (cartId?: string | null) =>
  carts.findCart(cartIdSchema.parse(cartId));

async function setLine(
  cartId: string | null | undefined,
  sanityProductId: string,
  getQuantity: (current: number) => number,
) {
  idSchema.parse(sanityProductId);
  const cart = await getOrCreateCart(cartId);
  const product = (await getProductsForCart([sanityProductId])).get(sanityProductId);

  return carts.withCartLock(cart.id, async (tx) => {
    const lines = await tx.cartLineItem.findMany({
      where: { cartId: cart.id, sanityProductId },
    });
    const paid = lines.filter((line) => !isPrize(line));
    const current = paid.reduce((sum, line) => sum + line.quantity, 0);
    const quantity = Math.min(MAX_QUANTITY, Math.max(0, getQuantity(current)));
    const [first, ...duplicates] = paid;

    if (duplicates.length) {
      await tx.cartLineItem.deleteMany({ where: { id: { in: duplicates.map((l) => l.id) } } });
    }
    if (quantity === 0 || !product) {
      if (first) await tx.cartLineItem.delete({ where: { id: first.id } });
    } else if (first) {
      await tx.cartLineItem.update({ where: { id: first.id }, data: { ...product, quantity } });
    } else {
      await tx.cartLineItem.create({
        data: { id: crypto.randomUUID(), cartId: cart.id, sanityProductId, quantity, ...product },
      });
    }
  });
}

export const addCartItem = async (
  cartId: string | null,
  sanityProductId: string,
  quantity = 1,
) => {
  const amount = quantitySchema.parse(quantity);
  return setLine(cartId, sanityProductId, (current) => current + amount);
};

export const updateCartItem = async (
  cartId: string,
  sanityProductId: string,
  data: { quantity: number },
) => {
  const quantity = quantitySchema.parse(data.quantity);
  return setLine(cartId, sanityProductId, () => quantity);
};

export const removeCartItem = async (cartId: string, itemId: string) => {
  idSchema.parse(itemId);
  const cart = await getOrCreateCart(cartId);
  await prisma.cartLineItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  return getOrCreateCart(cart.id);
};

/** Merges the anonymous cart into the account cart after signing in. */
export const syncCartWithUser = async (cartId: string | null) => {
  const id = cartIdSchema.parse(cartId);
  const user = await currentUser();
  if (!user) return null;

  const userCart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: { items: true },
  });
  const anonymous =
    id && id !== userCart?.id
      ? await prisma.cart.findFirst({ where: { id, userId: null }, include: { items: true } })
      : null;

  if (!anonymous) return userCart ? getOrCreateCart(userCart.id) : null;
  if (!userCart) return getOrCreateCart(anonymous.id);

  return carts.withCartLock(userCart.id, async (tx) => {
    const lines = await tx.cartLineItem.findMany({
      where: { cartId: { in: [userCart.id, anonymous.id] } },
    });
    for (const item of lines.filter((line) => line.cartId === anonymous.id)) {
      const match = lines.find(
        (line) =>
          line.cartId === userCart.id &&
          line.sanityProductId === item.sanityProductId &&
          isPrize(line) === isPrize(item),
      );
      // A match that is a prize stays at 1; the duplicate goes with the old cart
      if (!match && !(isPrize(item) && lines.some((l) => l.cartId === userCart.id && isPrize(l)))) {
        await tx.cartLineItem.update({ where: { id: item.id }, data: { cartId: userCart.id } });
        item.cartId = userCart.id;
      } else if (match && !isPrize(item)) {
        match.quantity = Math.min(MAX_QUANTITY, match.quantity + item.quantity);
        await tx.cartLineItem.update({
          where: { id: match.id },
          data: { quantity: match.quantity },
        });
      }
    }
    await tx.cart.deleteMany({ where: { id: anonymous.id } });
  });
};

export const addWinningItemToCart = async (cartId: string | null, product: Product) => {
  const productId = idSchema.parse(product?._id);

  // The client only names the product. The server checks it really is the winner.
  // Yesterday is accepted too, for pages cached across midnight.
  const products = await getWheelProducts();
  const now = new Date();
  const winners = [now, new Date(now.getTime() - 86_400_000)].map(
    (date) => products[getWinningIndex(products.length, date)]?._id,
  );
  if (!winners.includes(productId)) throw new Error("This prize is no longer available");

  const details = (await getProductsForCart([productId])).get(productId);
  if (!details) throw new Error("Product not found");

  const cart = await getOrCreateCart(cartId);
  return carts.withCartLock(cart.id, async (tx) => {
    const lines = await tx.cartLineItem.findMany({ where: { cartId: cart.id } });
    if (lines.some(isPrize)) return; // one prize per cart

    await tx.cartLineItem.create({
      data: {
        id: crypto.randomUUID(),
        cartId: cart.id,
        sanityProductId: productId,
        quantity: 1,
        title: `${PRIZE_PREFIX}${details.title} (Won)`,
        price: 0,
        image: details.image,
      },
    });
  });
};
