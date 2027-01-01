import "server-only";
import prisma from "@/lib/prisma";
import { currentUser } from "@/lib/auth/server";
import { Prisma } from "@/app/generated/prisma/client";

const include = { items: { orderBy: { id: "asc" } } } satisfies Prisma.CartInclude;

export type CartWithItems = Prisma.CartGetPayload<{ include: typeof include }>;

/** The signed-in user's cart, or the anonymous cart with this id. */
export async function findCart(cartId?: string | null): Promise<CartWithItems | null> {
  const user = await currentUser();

  if (user) {
    const userCart = await prisma.cart.findUnique({ where: { userId: user.id }, include });
    if (userCart) return userCart;
  }
  if (!cartId) return null;

  const cart = await prisma.cart.findUnique({ where: { id: cartId }, include });
  // Never hand out a cart that belongs to somebody else
  return cart && (cart.userId === null || cart.userId === user?.id) ? cart : null;
}

export async function createCart(): Promise<CartWithItems> {
  const user = await currentUser();
  const id = crypto.randomUUID();

  if (!user) return prisma.cart.create({ data: { id }, include });

  // upsert: two parallel requests must not create two carts for one user
  return prisma.cart.upsert({
    where: { userId: user.id },
    update: {},
    create: { id, userId: user.id },
    include,
  });
}

export async function getOrCreateCart(cartId?: string | null) {
  const cart = (await findCart(cartId)) ?? (await createCart());
  const user = await currentUser();

  // Link an anonymous cart to the signed-in user
  if (user && cart.userId === null) {
    return prisma.cart.update({ where: { id: cart.id }, data: { userId: user.id }, include });
  }
  return cart;
}

/** Serialises changes to one cart, so double clicks cannot create duplicate lines. */
export async function withCartLock(
  cartId: string,
  change: (tx: Prisma.TransactionClient) => Promise<void>,
) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Cart" WHERE "id" = ${cartId} FOR UPDATE`;
    await change(tx);
    return tx.cart.findUniqueOrThrow({ where: { id: cartId }, include });
  });
}
