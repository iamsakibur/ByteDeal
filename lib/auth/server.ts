import "server-only";
import { cache } from "react";
import prisma from "@/lib/prisma";
import { readSessionUserId } from "./session";

/** Same shape and names as the Clerk user fields this app reads. */
export type AuthUser = {
  id: string;
  firstName: string;
  emailAddresses: [{ emailAddress: string }];
  imageUrl: string;
};

export const currentUser = cache(async (): Promise<AuthUser | null> => {
  const id = await readSessionUserId();
  if (!id) return null;

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true },
  });
  if (!user) return null;

  return {
    id: user.id,
    firstName: user.name,
    emailAddresses: [{ emailAddress: user.email }],
    // The imageUrl column holds the password hash, so it never leaves the server
    imageUrl: "",
  };
});
