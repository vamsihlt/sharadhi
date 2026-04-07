"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type SignupDraft = {
  name: string;
  mobile: string;
  bikeNumber: string;
};

export default function OtpPage() {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<SignupDraft | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("signup:draft");
      if (!raw) {
        router.replace("/signup");
        return;
      }
      setDraft(JSON.parse(raw) as SignupDraft);
    } catch {
      router.replace("/signup");
    }
  }, [router]);

  const canSubmit = useMemo(() => /^\d{6}$/.test(otp), [otp]);

  function onVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const expected = localStorage.getItem("signup:otp") ?? "";
      if (otp !== expected) {
        setError("Invalid OTP. Please try again.");
        return;
      }

      const raw = localStorage.getItem("signup:draft");
      if (!raw) {
        router.replace("/signup");
        return;
      }

      localStorage.setItem("auth:user", raw);
      localStorage.removeItem("signup:otp");
      router.push("/dashboard");
    } catch {
      setError("Unable to verify OTP. Please try again.");
    }
  }

  function onResend() {
    try {
      localStorage.setItem("signup:otp", "123456");
      setError("OTP resent. Use 123456.");
    } catch {
      setError("Unable to resend OTP.");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Enter OTP</h1>
        <p className="mt-2 text-sm text-black/60">
          {draft ? (
            <>
              We sent an OTP to <span className="font-medium">{draft.mobile}</span>
            </>
          ) : (
            "Loading..."
          )}
        </p>

        <form onSubmit={onVerify} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">OTP</span>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="h-11 rounded-xl border border-black/10 px-3 outline-none focus:border-black/30"
              placeholder="6-digit OTP"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
            />
          </label>

          {error ? (
            <div className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-2 h-11 rounded-xl bg-black px-4 text-white disabled:opacity-40"
          >
            Verify
          </button>

          <button
            type="button"
            onClick={onResend}
            className="h-11 rounded-xl border border-black/10 px-4"
          >
            Resend OTP
          </button>

          <button
            type="button"
            onClick={() => router.push("/signup")}
            className="h-11 rounded-xl border border-black/10 px-4"
          >
            Back
          </button>
        </form>
      </div>
    </div>
  );
}
