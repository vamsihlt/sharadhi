"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return username.trim().length > 0 && password.length > 0;
  }, [username, password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Invalid credentials");
        return;
      }

      router.push("/admin/users");
    } catch {
      setError("Unable to login. Please try again.");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="mt-2 text-sm text-black/60">Sign in to view verified users.</p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-11 rounded-xl border border-black/10 px-3 outline-none focus:border-black/30"
              autoComplete="username"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-xl border border-black/10 px-3 outline-none focus:border-black/30"
              autoComplete="current-password"
            />
          </label>

          {error ? (
            <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-2 h-11 rounded-xl bg-black px-4 text-white disabled:opacity-40"
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="h-11 rounded-xl border border-black/10 px-4"
          >
            Back
          </button>
        </form>

        <p className="mt-6 text-xs text-black/50">
          Dev admin credentials: <span className="font-mono">admin / admin123</span>
        </p>
      </div>
    </div>
  );
}
