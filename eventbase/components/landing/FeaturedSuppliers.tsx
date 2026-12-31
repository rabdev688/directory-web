"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_OPTIONS, type Profile } from "@/lib/types";
import { ErrorState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/** One strong supplier per discipline, chosen by rating and review volume. */
function pickFeatured(profiles: Profile[]): Profile[] {
  const ranked = [...profiles].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  const chosen: Profile[] = [];
  for (const category of CATEGORY_OPTIONS) {
    const pick = ranked.find((p) => p.category === category && !chosen.includes(p));
    if (pick) chosen.push(pick);
  }
  return chosen.slice(0, 6);
}

/**
 * Featured index — adapted from useLayouts' stacked list:
 * a quiet editorial index on the left, a live photograph on the right.
 */
export function FeaturedSuppliers() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    getPublishedProfiles()
      .then(setProfiles)
      .catch(() => setError(true));
  }, [reloadKey]);

  const featured = useMemo(() => (profiles ? pickFeatured(profiles) : []), [profiles]);
  const safeActive = featured.length > 0 ? Math.min(active, featured.length - 1) : 0;
  const current = featured.length > 0 ? featured[safeActive] : null;

  return (
    <section id="featured" className="section scroll-mt-24">
      <div className="wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">02 · Featured</p>
            <h2 className="mt-4 max-w-[15ch] font-display text-[clamp(2.4rem,4.8vw,4.2rem)] leading-[0.94] tracking-[-0.04em] text-ink">
              Six crews we&apos;d call first.
            </h2>
          </div>
          <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:gap-4">
            <p className="max-w-[30ch] text-[13.5px] leading-relaxed text-ink-dim sm:text-right">
              One standout per discipline — the names planners reach for when the room has to be right.
            </p>
            <Link
              href="/directory"
              className="group inline-flex shrink-0 items-center gap-2 text-[12.5px] font-semibold text-ink transition-colors hover:text-signal-deep"
            >
              <span className="link-underline">All {profiles ? profiles.length : 24} suppliers</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-10">
            <ErrorState
              onRetry={() => {
                setError(false);
                setReloadKey((k) => k + 1);
              }}
            />
          </div>
        )}

        {!error && profiles === null && (
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(300px,390px)] lg:gap-16" aria-hidden="true">
            <div className="border-t border-ink/10">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between border-b border-ink/10 py-6">
                  <div className="h-8 w-2/3 animate-pulse rounded-full bg-ink/[0.07]" />
                  <div className="h-9 w-9 animate-pulse rounded-full bg-ink/[0.07]" />
                </div>
              ))}
            </div>
            <div className="hidden aspect-[4/5] animate-pulse rounded-[28px] bg-ink/[0.07] lg:block" />
          </div>
        )}

        {!error && profiles !== null && current && (
          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(300px,390px)] lg:items-start lg:gap-16">
            <ol className="border-t border-ink/12" aria-label="Featured suppliers">
              {featured.map((p, i) => {
                const selected = i === safeActive;
                return (
                  <li key={p.id} className="border-b border-ink/12">
                    <Link
                      href={`/profile/${p.slug}`}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-current={selected ? "true" : undefined}
                      className="group flex items-center gap-4 py-5 sm:gap-6 sm:py-6"
                    >
                      <span
                        className={cn(
                          "tabular hidden w-6 shrink-0 font-mono text-[10.5px] transition-colors duration-300 sm:block",
                          selected ? "text-signal-deep" : "text-ink-mute"
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[14px] bg-surface-2 lg:hidden">
                        <Image
                          src={p.heroImageUrl}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block font-display text-[clamp(1.55rem,2.9vw,2.5rem)] leading-[1.02] tracking-[-0.03em] transition-[color,transform] duration-400 ease-stage",
                            selected
                              ? "translate-x-1 text-ink sm:translate-x-2"
                              : "text-ink/55 group-hover:text-ink"
                          )}
                        >
                          {p.name}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute sm:pl-0">
                          <span>{p.category}</span>
                          <span className="h-1 w-1 rounded-full bg-ink/20" aria-hidden="true" />
                          <span>{p.region}</span>
                          <span className="hidden h-1 w-1 rounded-full bg-ink/20 md:inline-block" aria-hidden="true" />
                          <span className="tabular hidden md:inline">
                            {p.rating > 0 ? `${p.rating.toFixed(1)} / 5 · ${p.reviewCount} reviews` : "New listing"}
                          </span>
                        </span>
                      </span>

                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,transform] duration-300",
                          selected
                            ? "border-signal bg-signal text-signal-ink"
                            : "border-ink/15 text-ink-dim group-hover:border-ink/40 group-hover:text-ink"
                        )}
                        aria-hidden="true"
                      >
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            {/* Live preview */}
            <div className="hidden lg:sticky lg:top-28 lg:block">
              <Link
                href={`/profile/${current.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-ink shadow-[0_36px_70px_-40px_rgba(24,16,8,0.6)]"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={current.id}
                    className="absolute inset-0"
                    initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                    transition={{ duration: reduce ? 0.01 : 0.6, ease: EASE }}
                  >
                    <Image
                      src={current.heroImageUrl}
                      alt={`${current.name} — ${current.tagline}`}
                      fill
                      sizes="390px"
                      className="object-cover transition-transform duration-[1.6s] ease-stage group-hover:scale-[1.04]"
                    />
                  </motion.span>
                </AnimatePresence>
                <span
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/10"
                  aria-hidden="true"
                />
                <span className="absolute left-5 top-5 inline-flex h-8 items-center rounded-full border border-white/20 bg-ink/30 px-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-signal-ink backdrop-blur-md">
                  {current.category}
                </span>
                <span className="absolute inset-x-0 bottom-0 block p-6">
                  <span className="tabular block font-mono text-[10px] uppercase tracking-[0.12em] text-signal-ink/70">
                    {String(safeActive + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")} ·{" "}
                    {current.region}
                  </span>
                  <span className="mt-2 block font-display text-[clamp(1.8rem,2.2vw,2.15rem)] leading-[0.98] tracking-[-0.03em] text-signal-ink">
                    {current.name}
                  </span>
                  <span className="mt-2 block text-[12.5px] leading-relaxed text-signal-ink/70">
                    {current.tagline}
                  </span>
                  <span className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-signal-ink px-4 text-[12.5px] font-semibold text-ink transition-[background-color,transform] duration-200 group-hover:bg-white">
                    Explore More
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </Link>
              <p className="mt-4 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
                Reviewed by the EventBase team
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
