"use client";

import { signOut } from "@/actions/auth-actions";
import { useCartStore } from "@/stores/cart-store";
import Link from "next/link";

export default function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const user = useCartStore((state) => state.user);
  const load = useCartStore((state) => state.load);

  if (!user) {
    return (
      <Link
        href="/sign-in"
        onClick={onNavigate}
        className="whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-sm font-medium text-white hover:from-indigo-700 hover:to-purple-700 sm:px-4 sm:py-2"
      >
        Sign In
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="max-w-24 truncate font-medium" title={user.email}>
        {user.name}
      </span>
      <button
        type="button"
        className="cursor-pointer text-gray-500 underline hover:text-gray-900 dark:hover:text-white"
        onClick={async () => {
          await signOut();
          await load();
        }}
      >
        Sign out
      </button>
    </div>
  );
}
