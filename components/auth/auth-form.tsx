"use client";

import { signIn, signUp, type AuthState } from "@/actions/auth-actions";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

const input =
  "w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40";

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
    <form action={action} className="w-full max-w-sm space-y-5 rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-xl shadow-black/5">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">ByteDeal account</p>
        <h1 className="text-2xl font-bold tracking-tight">
        {mode === "sign-in" ? "Sign in" : "Create account"}
        </h1>
      </div>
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
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || Boolean(state.redirectTo)}
        className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-red-700 to-red-600 py-3 font-semibold text-white shadow-md shadow-red-900/20 transition hover:from-red-800 hover:to-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {pending ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Sign up"}
      </button>
      <Link
        href={`/${other}?redirect_url=${encodeURIComponent(redirectUrl)}`}
        className="block text-center text-sm font-medium text-primary hover:underline"
      >
        {mode === "sign-in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </Link>
    </form>
  );
}
