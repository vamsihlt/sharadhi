"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type SignupDraft = {
  name: string;
  mobile: string;
  bikeNumber: string;
};

function isValidMobile(value: string) {
  return /^\d{10}$/.test(value);
}

function isValidBikeNumber(value: string) {
  return value.trim().length >= 4;
}

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [bikeNumber, setBikeNumber] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return (
      name.trim().length > 1 &&
      isValidMobile(mobile.trim()) &&
      isValidBikeNumber(bikeNumber)
    );
  }, [name, mobile, bikeNumber]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const draft: SignupDraft = {
      name: name.trim(),
      mobile: mobile.trim(),
      bikeNumber: bikeNumber.trim().toUpperCase(),
    };

    if (draft.name.length <= 1) {
      setError("Please enter your name.");
      return;
    }
    if (!isValidMobile(draft.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!isValidBikeNumber(draft.bikeNumber)) {
      setError("Please enter a valid bike number.");
      return;
    }

    try {
      localStorage.setItem("signup:draft", JSON.stringify(draft));
      localStorage.setItem("signup:otp", "123456");
      router.push("/otp");
    } catch {
      setError("Unable to continue. Please try again.");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Sign up</h1>
        <p className="mt-2 text-sm text-black/60">
          Enter your details to get free help.
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 rounded-xl border border-black/10 px-3 outline-none focus:border-black/30"
              placeholder="Your name"
              autoComplete="name"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Mobile number</span>
            <input
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              className="h-11 rounded-xl border border-black/10 px-3 outline-none focus:border-black/30"
              placeholder="10-digit mobile"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={10}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Bike number</span>
            <input
              value={bikeNumber}
              onChange={(e) => setBikeNumber(e.target.value)}
              className="h-11 rounded-xl border border-black/10 px-3 uppercase outline-none focus:border-black/30"
              placeholder="e.g. TS09AB1234"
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
            Sign up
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
          OTP is mocked for now: use <span className="font-mono">123456</span>
        </p>
      </div>
    </div>
  );
}
