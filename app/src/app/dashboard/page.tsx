"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type User = {
  name: string;
  mobile: string;
  bikeNumber: string;
};

type InsuranceSubmission = {
  expiryDate: string;
  fileName: string;
  submittedAtIso: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<InsuranceSubmission | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/me", { method: "GET" });
        if (!res.ok) {
          router.replace("/");
          return;
        }

        const data = (await res.json()) as { user: User };
        if (!cancelled) {
          setUser(data.user);
        }

        const rawSubmission = localStorage.getItem("insurance:submission");
        if (rawSubmission && !cancelled) {
          setSubmission(JSON.parse(rawSubmission) as InsuranceSubmission);
        }
      } catch {
        router.replace("/");
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const canSubmit = useMemo(() => {
    return Boolean(expiryDate) && Boolean(file);
  }, [expiryDate, file]);

  function onUpload(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!expiryDate) {
      setError("Please select insurance expiry date.");
      return;
    }
    if (!file) {
      setError("Please upload the insurance document.");
      return;
    }

    const payload: InsuranceSubmission = {
      expiryDate,
      fileName: file.name,
      submittedAtIso: new Date().toISOString(),
    };

    try {
      localStorage.setItem("insurance:submission", JSON.stringify(payload));
      setSubmission(payload);
      setFile(null);
    } catch {
      setError("Unable to submit. Please try again.");
    }
  }

  async function onLogout() {
    try {
      await fetch("/api/logout", { method: "POST" });
      router.push("/");
    } catch {
      router.push("/");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-2 text-sm text-black/60">
              {user ? (
                <>
                  Welcome, <span className="font-medium">{user.name}</span>. Bike:
                  <span className="ml-1 font-mono">{user.bikeNumber}</span>
                </>
              ) : (
                "Loading..."
              )}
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

        <div className="mt-8">
          <h2 className="text-lg font-semibold">Insurance verification</h2>
          <p className="mt-2 text-sm text-black/60">
            Upload your insurance document and provide expiry date.
          </p>

          <form onSubmit={onUpload} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Insurance expiry date</span>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="h-11 rounded-xl border border-black/10 px-3 outline-none focus:border-black/30"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">Insurance document</span>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full rounded-xl border border-black/10 p-3 text-sm"
                accept="image/*,application/pdf"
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
              Upload
            </button>
          </form>

          {submission ? (
            <div className="mt-6 rounded-2xl border border-black/10 bg-zinc-50 p-4">
              <div className="text-sm">
                <div className="font-medium">we are reviewing for eligility</div>
                <div className="mt-2 text-black/60">
                  <div>
                    <span className="font-medium">Document:</span> {submission.fileName}
                  </div>
                  <div>
                    <span className="font-medium">Expiry:</span> {submission.expiryDate}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
