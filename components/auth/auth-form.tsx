"use client";

import { signIn, signUp, type AuthState } from "@/actions/auth-actions";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

const input =
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-700";

export default function AuthForm({
  mode,
  redirectUrl,
}: {
  mode: "sign-in" | "sign-up";
  redirectUrl: string;
}) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    mode === "sign-in" ? signIn : signUp,
    {},
  );
  // Controlled so React's automatic form reset keeps what was typed after an error
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const other = mode === "sign-in" ? "sign-up" : "sign-in";

  // Full navigation so the session and cart reload from the server
  useEffect(() => {
    if (state.redirectTo) window.location.assign(state.redirectTo);
  }, [state.redirectTo]);

  return (
    <form action={action} className="w-full max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-bold">
        {mode === "sign-in" ? "Sign in" : "Create account"}
      </h1>
      <input type="hidden" name="redirect_url" value={redirectUrl} />
      {mode === "sign-up" && (
        <input
          className={input}
          name="firstName"
          placeholder="Name"
          aria-label="Name"
          autoComplete="given-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
        />
      )}
      <input
        className={input}
        name="email"
        type="email"
        placeholder="Email"
        aria-label="Email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        className={input}
        name="password"
        type="password"
        placeholder="Password (8+ characters)"
        aria-label="Password"
        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
        minLength={8}
        maxLength={128}
        required
      />
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || Boolean(state.redirectTo)}
        className="w-full cursor-pointer rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Sign up"}
      </button>
      <Link
        href={`/${other}?redirect_url=${encodeURIComponent(redirectUrl)}`}
        className="block text-center text-sm text-indigo-600"
      >
        {mode === "sign-in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </Link>
    </form>
  );
}
