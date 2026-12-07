"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { reportClientError } from "@/lib/errors/client";

/** One error page for the website and HQ, in the same frame as the 404. The error is reported (src/lib/errors). */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => reportClientError(error), [error]);
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#171716] px-6 text-center text-[#eceae4]">
      <title>Something went wrong | FrameMind AI Studio</title>
      <Logo variant="mark" tone="white" className="w-20" />
      <p className="annot mt-8 text-lime">Error 500</p>
      <h1 className="mt-3 text-4xl font-normal tracking-[-0.045em] sm:text-6xl">Something broke on our side.</h1>
      <p className="mt-4 max-w-md text-[15px] text-[#9a9890]">It isn&apos;t anything you did, and we&apos;ve been told about it. Try again, or reach us on WhatsApp if it keeps happening.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className={buttonClass("lime", "md", "rounded-full")}>
          Try again
        </button>
        <Link href="/" className="inline-flex items-center rounded-full border border-white/20 px-5 text-sm font-medium transition-colors hover:border-white/50">
          Go to the homepage
        </Link>
        <a href="https://wa.me/918073087576" target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-white/20 px-5 text-sm font-medium transition-colors hover:border-white/50">
          WhatsApp us
        </a>
      </div>
      {error.digest && <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8f8d86]">Error id {error.digest}</p>}
    </div>
  );
}
