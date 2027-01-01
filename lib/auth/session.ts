import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import prisma from "@/lib/prisma";
import type { SessionUser } from "@/lib/types";

const COOKIE = "bd_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await prisma.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
  await prisma.session.create({
    data: { id: digest(token), userId, expiresAt: new Date(Date.now() + MAX_AGE_SECONDS * 1000) },
  });
  (await cookies()).set(COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE_SECONDS });
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { id: digest(token) },
    select: { expiresAt: true, user: { select: { id: true, name: true, email: true } } },
  });
  return session && session.expiresAt > new Date() ? session.user : null;
});

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { id: digest(token) } });
  store.delete(COOKIE);
}
