"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });
    setPending(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    window.location.href = callbackUrl;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm text-[var(--fg-muted)]">
        Use the demo account from seed (<code className="text-xs">DEMO_USER_EMAIL</code> /{" "}
        <code className="text-xs">DEMO_USER_PASSWORD</code>).
      </p>
      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            className="rounded-[var(--radius-md)] border border-[var(--border)] px-3 py-2"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input
            className="rounded-[var(--radius-md)] border border-[var(--border)] px-3 py-2"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="text-sm text-[var(--error)]">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="mt-2 inline-flex justify-center rounded-[var(--radius-md)] bg-[var(--primary)] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Continue"}
        </button>
      </form>
      <p className="mt-6 text-sm text-[var(--fg-muted)]">
        Need an account?{" "}
        <Link href="/register" className="text-[var(--primary)] hover:underline">
          Create one
        </Link>
      </p>
      <Link href="/" className="mt-4 text-sm text-[var(--primary)] hover:underline">
        Back to home
      </Link>
    </div>
  );
}
