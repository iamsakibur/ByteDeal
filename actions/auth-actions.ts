"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword, isPasswordHash, verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/auth/session";
import { currentUser } from "@/lib/auth/server";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { isRateLimited } from "@/lib/auth/rate-limit";

export type AuthState = { error?: string; redirectTo?: string };

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});
const signUpSchema = signInSchema.extend({
  firstName: z.string().trim().min(1, "Enter your name").max(80),
});

const limited = async (email: string) => {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return isRateLimited(`${ip}:${email}`);
};

// Used to keep response time equal when the account does not exist
let dummyHash: Promise<string> | undefined;

// Existing accounts may be stored with mixed-case emails
// The exact comparison guards against "_" and "%" acting as wildcards in ILIKE
const findByEmail = async (email: string) => {
  const matches = await prisma.user.findMany({
    where: { email: { equals: email, mode: "insensitive" } },
  });
  return matches.find((user) => user.email.toLowerCase() === email) ?? null;
};

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, password } = parsed.data;
  if (await limited(email)) return { error: "Too many attempts. Try again later." };

  const user = await findByEmail(email);
  const hasPassword = user ? isPasswordHash(user.imageUrl) : false;
  const valid = await verifyPassword(
    password,
    hasPassword ? user!.imageUrl : await (dummyHash ??= hashPassword(randomBytes(16).toString("hex"))),
  );
  if (!user || !hasPassword || !valid) return { error: "Invalid email or password" };

  await createSession(user.id);
  return { redirectTo: safeRedirectPath(formData.get("redirect_url")) };
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, password, firstName } = parsed.data;
  if (await limited(email)) return { error: "Too many attempts. Try again later." };

  const existing = await findByEmail(email);
  // Accounts created by Clerk have no password. Without email verification anyone
  // could claim them, so claiming is opt-in.
  const claimable =
    existing &&
    !isPasswordHash(existing.imageUrl) &&
    process.env.ALLOW_LEGACY_ACCOUNT_CLAIM === "true";
  if (existing && !claimable) return { error: "An account with this email already exists" };

  const passwordHash = await hashPassword(password);
  let userId: string;

  if (existing) {
    // Keep the old id so the saved cart and past orders stay linked
    const { count } = await prisma.user.updateMany({
      where: { id: existing.id, imageUrl: existing.imageUrl },
      data: { name: firstName, imageUrl: passwordHash },
    });
    if (count !== 1) return { error: "Please try again" };
    userId = existing.id;
  } else {
    userId = `user_${randomBytes(16).toString("hex")}`;
    try {
      await prisma.user.create({
        data: { id: userId, name: firstName, email, imageUrl: passwordHash },
      });
    } catch (error) {
      // Unique email: another request created it first
      if ((error as { code?: string }).code === "P2002") {
        return { error: "An account with this email already exists" };
      }
      throw error;
    }
  }

  await createSession(userId);
  return { redirectTo: safeRedirectPath(formData.get("redirect_url")) };
}

export async function signOut() {
  await deleteSession();
}

/** Safe user data for client components. */
export async function getSessionUser() {
  const user = await currentUser();
  return user
    ? { id: user.id, firstName: user.firstName, email: user.emailAddresses[0].emailAddress }
    : null;
}
