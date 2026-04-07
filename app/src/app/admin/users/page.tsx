"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type VerifiedUser = {
  id: string;
  name: string;
  mobile: string;
  bikeNumber: string;
  createdAtIso: string;
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<VerifiedUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/admin/users", { method: "GET" });
        if (!res.ok) {
          router.replace("/admin");
          return;
        }

        const data = (await res.json()) as { users: VerifiedUser[] };
        if (!cancelled) {
          setUsers(data.users);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load users.");
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin");
    } catch {
      router.push("/admin");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-3xl rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Verified users</h1>
            <p className="mt-2 text-sm text-black/60">
              Total: <span className="font-medium">{users.length}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="h-10 rounded-xl border border-black/10 px-4 text-sm"
          >
            Logout
          </button>
        </div>

        {error ? (
          <div className="mt-6 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mt-6 overflow-hidden rounded-2xl border border-black/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-black/70">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium">Bike</th>
                <th className="px-4 py-3 font-medium">Verified at</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-black/10">
                  <td className="px-4 py-3">{u.name}</td>
                  <td className="px-4 py-3 font-mono">{u.mobile}</td>
                  <td className="px-4 py-3 font-mono">{u.bikeNumber}</td>
                  <td className="px-4 py-3">
                    {new Date(u.createdAtIso).toLocaleString()}
                  </td>
                </tr>
              ))}
              {users.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-black/60" colSpan={4}>
                    No verified users yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
