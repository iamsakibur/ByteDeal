"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { forgetGuestCart, mergeGuestCart } from "@/lib/server/cart";
import { safeRedirectPath } from "@/lib/utils";

export type AuthState = { error?: string; name?: string; email?: string };

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  email,
  password: z.string().min(8, "Password needs at least 8 characters").max(128),
});
const signInSchema = z.object({ email, password: z.string().min(1).max(128) });

// Per-instance brute-force brake. Use a shared store if you run several instances.
const failures = new Map<string, { count: number; resetAt: number }>();
const isLocked = (key: string) => {
  const entry = failures.get(key);
  return Boolean(entry && entry.resetAt > Date.now() && entry.count >= 5);
};
const recordFailure = (key: string) => {
  const entry = failures.get(key);
  if (failures.size > 10_000) failures.clear();
  failures.set(
    key,
    entry && entry.resetAt > Date.now()
      ? { ...entry, count: entry.count + 1 }
      : { count: 1, resetAt: Date.now() + 15 * 60_000 },
  );
};

async function finishSignIn(userId: string, formData: FormData): Promise<never> {
  await createSession(userId);
  await mergeGuestCart(userId);
  redirect(safeRedirectPath(formData.get("redirect_url")));
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? "") };
  const parsed = signUpSchema.safeParse({ ...raw, password: formData.get("password") });
  if (!parsed.success) return { ...raw, error: parsed.error.issues[0].message };

  const { name, password } = parsed.data;
  const passwordHash = await hashPassword(password);
  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing?.passwordHash) return { ...raw, error: "An account with this email already exists." };

  let userId: string;
  try {
    userId = await prisma.$transaction(async (tx) => {
      // A leftover Clerk row is replaced, not adopted: email ownership is unverified,
      // so the new account must not inherit the old one's id, cart or history.
      if (existing) await tx.user.delete({ where: { id: existing.id } });
      const user = await tx.user.create({ data: { name, email: parsed.data.email, passwordHash } });
      return user.id;
    });
  } catch (error) {
    console.error("Sign up failed", error);
    return { ...raw, error: "Could not create the account. Please try again." };
  }
  return finishSignIn(userId, formData);
}

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = { email: String(formData.get("email") ?? "") };
  const parsed = signInSchema.safeParse({ ...raw, password: formData.get("password") });
  const invalid = { ...raw, error: "Invalid email or password." };
  if (!parsed.success) return invalid;

  const key = parsed.data.email;
  if (isLocked(key)) return { ...raw, error: "Too many attempts. Try again in 15 minutes." };

  const user = await prisma.user.findUnique({ where: { email: key } });
  // Hash even for unknown emails so response time doesn't reveal which accounts exist.
  const ok = user?.passwordHash
    ? await verifyPassword(parsed.data.password, user.passwordHash)
    : (await hashPassword(parsed.data.password), false);

  if (!user || !ok) {
    recordFailure(key);
    return invalid;
  }
  failures.delete(key);
  return finishSignIn(user.id, formData);
}

export async function signOut() {
  await destroySession();
  await forgetGuestCart();
}
