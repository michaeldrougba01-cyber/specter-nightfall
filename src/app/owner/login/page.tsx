"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

// Deliberately plain and unlinked from public nav. Reachable only by
// direct URL — but reachability isn't what protects it; every /owner/**
// route beyond this one is gated by middleware + server-side session
// checks regardless of whether this page's URL is known.
export default function OwnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email, password, redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid credentials.");
      return;
    }
    router.push("/owner");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <p className="text-center text-[11px] uppercase tracking-[0.3em] text-mute">
          SPECTER // Restricted Access
        </p>
        <h1 className="mt-3 text-center text-2xl font-bold text-bone">Investigator Sign-In</h1>

        <form onSubmit={handleSubmit} className="mt-8 grain-border space-y-4 rounded-sm bg-panel p-6">
          <label className="block">
            <span className="text-xs uppercase tracking-widest text-mute">Email</span>
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input mt-2" autoComplete="username"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-widest text-mute">Password</span>
            <input
              type="password" required value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input mt-2" autoComplete="current-password"
            />
          </label>
          {error && <p className="text-xs text-alert">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="w-full rounded-sm bg-violet px-6 py-3 text-xs font-semibold uppercase tracking-widest text-void hover:bg-violet-glow disabled:opacity-50"
          >
            {loading ? "Authenticating…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
