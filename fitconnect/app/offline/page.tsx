"use client";

import Link from "next/link";
import { Dumbbell, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-6 text-center">
      <span className="rounded-full border border-neon-lime/30 bg-bg-surface-raised p-4">
        <Dumbbell className="h-7 w-7 text-neon-lime" />
      </span>
      <h1 className="font-display mt-6 text-3xl font-bold sm:text-4xl">No signal. Keep moving.</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
        This page hasn&apos;t been saved for offline use. Check your connection and try again — pages you&apos;ve
        already visited still work offline.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-[10px] bg-neon-lime px-5 py-2.5 font-display text-sm font-semibold text-bg-base hover:brightness-110"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/directory"
          className="rounded-[10px] border border-white/[0.14] bg-white/[0.02] px-5 py-2.5 text-sm font-semibold text-text-primary hover:bg-white/[0.06]"
        >
          Go to the directory
        </Link>
      </div>
    </div>
  );
}
