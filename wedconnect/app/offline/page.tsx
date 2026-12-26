"use client";

import Link from "next/link";
import { Heart, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-6 text-center">
      <Heart className="h-10 w-10 text-champagne-accent" />
      <h1 className="mt-6 font-display text-3xl font-medium text-ink-primary sm:text-4xl">You&apos;re offline.</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
        This page hasn&apos;t been saved for offline use. Check your connection and try again — pages you&apos;ve
        already visited, and your planner, still work offline.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-full bg-champagne-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-champagne-accent-hover"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/planner"
          className="rounded-full border border-border-input bg-bg-surface px-5 py-2.5 text-sm text-ink-primary transition-colors hover:border-champagne-accent hover:text-champagne-accent"
        >
          Go to your planner
        </Link>
      </div>
    </div>
  );
}
