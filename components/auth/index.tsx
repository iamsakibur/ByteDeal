"use client";

import { getSessionUser, signOut } from "@/actions/auth-actions";
import { useCartStore } from "@/stores/cart-store";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { createContext, useContext, useEffect, useState } from "react";

type SessionUser = Awaited<ReturnType<typeof getSessionUser>>;

// undefined while loading
const AuthContext = createContext<SessionUser | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | undefined>(undefined);

  useEffect(() => {
    getSessionUser().then(setUser, () => setUser(null));
  }, []);

  return <AuthContext value={user}>{children}</AuthContext>;
}

export function SignedIn({ children }: { children: React.ReactNode }) {
  return useContext(AuthContext) ? children : null;
}

export function SignedOut({ children }: { children: React.ReactNode }) {
  return useContext(AuthContext) === null ? children : null;
}

export function SignInButton({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <Link
      href={`/sign-in?redirect_url=${encodeURIComponent(pathname)}`}
      onClick={onClick}
      className={className}
    >
      {children}
    </Link>
  );
}

export function UserButton({
  afterSignOutUrl = "/",
  placement = "bottom",
}: {
  afterSignOutUrl?: string;
  placement?: "top" | "bottom";
}) {
  const user = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const handleSignOut = async () => {
    await signOut();
    // Drop the signed-in cart from this browser, then reload
    useCartStore.setState({ cartId: null, items: [] });
    window.location.assign(afterSignOutUrl);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white"
      >
        {user.firstName.charAt(0).toUpperCase()}
      </button>
      {open && (
        <div className={`absolute z-50 ${placement === "top" ? "bottom-full left-0 mb-2" : "right-0 mt-2"} w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900`}>
          <p className="truncate px-2 py-1 text-xs text-gray-500">{user.email}</p>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full cursor-pointer rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
