"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";
import type { PlatformStats, Profile } from "@/lib/types";
import { PlatformBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { BorderBeam } from "@/components/magicui/border-beam";
import { cn, formatFollowers, formatPercent, parseMinRate } from "@/lib/utils";

const ROWS = 4;
const CYCLE_MS = 4500;

const QUERIES: { label: string; query: string; match: (p: Profile, s: PlatformStats) => boolean }[] = [
  {
    label: "High engagement",
    query: "Engagement rate above 6% on any platform",
    match: (_, s) => s.engagementRate > 6,
  },
  {
    label: "YouTube reviewers",
    query: "Tech reviewers on YouTube",
    match: (p, s) => p.niche.includes("Tech Reviews") && s.platform === "YouTube",
  },
  {
    label: "UK audience",
    query: "Beauty and lifestyle creators with a UK audience",
    match: (p) =>
      p.niche.some((n) => n === "Beauty" || n === "Lifestyle") &&
      p.audienceDemographics.topLocations.some((l) => l.location === "United Kingdom"),
  },
  {
    label: "Under $500",
    query: "Rates starting under $500",
    match: (p) => parseMinRate(p.rateCard) < 500,
  },
];

export function LiveSearch({ profiles }: { profiles: Profile[] | null }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (paused || reduced) return;
    const t = setInterval(() => setActive((i) => (i + 1) % QUERIES.length), CYCLE_MS);
    return () => clearInterval(t);
  }, [paused, reduced]);

  const results = useMemo(() => {
    if (!profiles) return null;
    return profiles
      .flatMap((p) => {
        const stats = p.platforms.filter((s) => QUERIES[active].match(p, s));
        if (!stats.length) return [];
        return [{ profile: p, stats: stats.reduce((a, b) => (b.engagementRate > a.engagementRate ? b : a)) }];
      })
      .sort((a, b) => b.stats.engagementRate - a.stats.engagementRate);
  }, [profiles, active]);

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onFocus={() => setPaused(true)}
      className="relative mx-auto max-w-5xl rounded-2xl border border-border-subtle bg-bg-surface p-3 shadow-[0_40px_90px_-40px_rgba(15,18,34,0.35)] sm:p-5"
    >
      <BorderBeam
        size={180}
        duration={9}
        borderWidth={2}
        colorFrom="var(--color-signal-teal)"
        colorTo="var(--color-signal-violet)"
      />

      <div className="flex h-12 items-center gap-3 rounded-lg bg-bg-base px-4">
        <Search className="h-4 w-4 shrink-0 text-signal-violet" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={active}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.6, ease: "linear" }}
            className="min-w-0 flex-1 truncate text-left text-sm font-medium"
          >
            {QUERIES[active].query}
          </motion.p>
        </AnimatePresence>
        <span className="font-tabular shrink-0 text-xs text-ink-secondary">
          {results ? `${results.length} matches` : "Loading"}
        </span>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {QUERIES.map((q, i) => (
          <button
            key={q.label}
            onClick={() => {
              setActive(i);
              setPaused(true);
            }}
            aria-pressed={i === active}
            className={cn(
              "relative shrink-0 rounded-full px-3 py-2 text-xs font-medium transition-colors",
              i === active ? "text-white" : "text-ink-secondary hover:text-ink-primary",
            )}
          >
            {i === active && (
              <motion.span
                layoutId="live-search-pill"
                className="absolute inset-0 rounded-full bg-ink-primary"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{q.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-2 h-[272px] overflow-hidden">
        {!results &&
          Array.from({ length: ROWS }).map((_, i) => (
            <div key={i} className="flex h-[68px] items-center gap-4 border-t border-border-subtle px-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        <AnimatePresence mode="popLayout" initial={false}>
          {results?.slice(0, ROWS).map(({ profile: p, stats }, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0, transition: { delay: i * 0.05, duration: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ layout: { duration: 0.3, ease: "easeOut" } }}
            >
              <Link
                href={`/profile/${p.slug}`}
                className="group grid h-[68px] grid-cols-[1fr_auto] items-center gap-4 border-t border-border-subtle px-2 text-left transition-colors hover:bg-bg-base sm:grid-cols-[1.6fr_110px_90px_1.2fr_20px]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Image
                    src={p.avatarUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{p.name}</span>
                    <span className="block truncate text-xs text-ink-secondary">
                      {stats.handle} · {p.location}
                    </span>
                  </span>
                </span>
                <span className="hidden sm:block">
                  <PlatformBadge platform={stats.platform} />
                </span>
                <span className="font-tabular hidden text-right text-sm sm:block">
                  {formatFollowers(stats.followers)}
                </span>
                <span className="flex items-center gap-3">
                  <span className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-border-subtle sm:block">
                    <motion.span
                      className="block h-full origin-left rounded-full bg-linear-to-r from-signal-violet to-signal-teal"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.min(stats.engagementRate / 12, 1) }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.05, ease: "easeOut" }}
                    />
                  </span>
                  <span className="font-tabular w-14 text-right text-sm font-semibold">
                    {formatPercent(stats.engagementRate)}
                  </span>
                </span>
                <ArrowUpRight className="hidden h-4 w-4 text-ink-secondary transition-colors group-hover:text-signal-violet sm:block" />
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
