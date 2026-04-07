import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16">
      <main className="w-full max-w-3xl rounded-2xl border border-black/10 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Image src="/next.svg" alt="Logo" width={90} height={20} priority />
            <span className="text-sm font-medium text-black/60">Insurance help</span>
          </div>
        </div>

        <div className="mt-10">
          <h1 className="text-3xl font-semibold tracking-tight">
            Get help with your bike insurance
          </h1>
          <p className="mt-3 max-w-xl text-base text-black/60">
            Sign up in minutes. Upload your insurance document and we will review
            your eligibility.
          </p>

          <div className="mt-8">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-black px-5 text-sm font-medium text-white"
            >
              Get Free Help
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
