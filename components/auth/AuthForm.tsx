"use client";

import { signIn, signUp, type AuthState } from "@/actions/auth-actions";
import { useCartStore } from "@/stores/cart-store";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";

const input =
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700";

export default function AuthForm({ mode, redirectUrl }: { mode: "sign-in" | "sign-up"; redirectUrl: string }) {
  const isSignUp = mode === "sign-up";
  const [state, action, pending] = useActionState<AuthState, FormData>(isSignUp ? signUp : signIn, {});
  const load = useCartStore((s) => s.load);
  const submitted = useRef(false);

  // A successful action redirects and unmounts this form; refresh the header and cart then.
  useEffect(
    () => () => {
      if (submitted.current) void load();
    },
    [load],
  );

  const otherHref = `${isSignUp ? "/sign-in" : "/sign-up"}?redirect_url=${encodeURIComponent(redirectUrl)}`;

  return (
    <form
      action={action}
      onSubmit={() => (submitted.current = true)}
      className="mx-auto my-16 flex w-full max-w-sm flex-col gap-4 px-4"
    >
      <h1 className="text-2xl font-bold">{isSignUp ? "Create account" : "Sign in"}</h1>
      <input type="hidden" name="redirect_url" value={redirectUrl} />
      {isSignUp && (
        <label className="flex flex-col gap-1 text-sm">
          Name
          <input name="name" required maxLength={80} autoComplete="name" defaultValue={state.name} className={input} />
        </label>
      )}
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className={input} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={isSignUp ? 8 : undefined}
          maxLength={128}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          className={input}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="cursor-pointer rounded-lg bg-indigo-600 py-2 font-medium text-white disabled:opacity-60">
        {pending ? "Please wait..." : isSignUp ? "Sign up" : "Sign in"}
      </button>
      <Link href={otherHref} className="text-center text-sm text-indigo-600 underline">
        {isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
      </Link>
    </form>
  );
}
