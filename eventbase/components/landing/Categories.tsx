"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_OPTIONS, type Profile } from "@/lib/types";
import { getPublishedProfiles } from "@/lib/storage";
import { CATEGORY_META } from "@/components/directory/categoryMeta";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/**
 * Disciplines — adapted from the accordion gallery block:
 * one tall panel opens at a time while the others wait as quiet spines.
 */
export function Categories() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    getPublishedProfiles()
      .then((p) => {
        if (!cancelled) setProfiles(p);
      })
      .catch(() => {
        if (!cancelled) setProfiles([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const countOf = (category: string) =>
    profiles ? profiles.filter((p) => p.category === category).length : null;

  return (
    <section id="categories" className="section scroll-mt-24">
      <div className="wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">03 · Disciplines</p>
            <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.4rem,4.8vw,4.2rem)] leading-[0.94] tracking-[-0.04em] text-ink">
              Six crews. One event.
            </h2>
          </div>
          <p className="max-w-[31ch] text-[13.5px] leading-relaxed text-ink-dim sm:pb-1 sm:text-right">
            Every department, indexed. Open a panel to see the room and who fills it.
          </p>
        </div>

        {/* Desktop accordion gallery */}
        <div className="mt-10 hidden h-[540px] gap-2.5 lg:flex xl:mt-12">
          {CATEGORY_OPTIONS.map((c, i) => {
            const meta = CATEGORY_META[c];
            const Icon = meta.icon;
            const isActive = i === active;
            const count = countOf(c);
            return (
              <div
                key={c}
                className="group relative min-w-0 overflow-hidden rounded-[26px] bg-ink"
                style={{
                  flexGrow: isActive ? 3.5 : 1,
                  flexBasis: 0,
                  transition: reduce ? "none" : "flex-grow 750ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <Image
                  src={meta.image}
                  alt=""
                  fill
                  sizes={isActive ? "60vw" : "10vw"}
                  className={cn(
                    "object-cover transition-[transform,filter] duration-[1.4s] ease-stage",
                    isActive ? "scale-100" : "scale-105 brightness-[0.72] group-hover:brightness-90"
                  )}
                />
                <div
                  className={cn(
                    "pointer-events-none absolute inset-0 transition-colors duration-700",
                    isActive
                      ? "bg-gradient-to-t from-ink/90 via-ink/25 to-ink/10"
                      : "bg-ink/35 hover:bg-ink/25"
                  )}
                  aria-hidden="true"
                />

                {/* Index + icon */}
                <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2.5">
                  <span className="tabular font-mono text-[10.5px] tracking-[0.12em] text-signal-ink/75">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-ink/25 text-signal-ink backdrop-blur-md">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                </div>

                {!isActive && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Open ${c}`}
                      className="absolute inset-0 z-20 cursor-pointer"
                    />
                    <span
                      className="pointer-events-none absolute bottom-7 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap font-display text-[1.45rem] leading-none tracking-[-0.02em] text-signal-ink [writing-mode:vertical-rl] rotate-180"
                      aria-hidden="true"
                    >
                      {c}
                    </span>
                    <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-ink/20 text-signal-ink backdrop-blur-sm">
                        <ArrowUpRight className="h-4 w-4 rotate-45" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                    </span>
                  </>
                )}

                {isActive && (
                  <div className="absolute inset-x-0 bottom-0 z-20 p-7 xl:p-8">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={c}
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                        transition={{ duration: reduce ? 0.01 : 0.4, ease: EASE }}
                      >
                        <h3 className="font-display text-[clamp(2.3rem,3.4vw,3.2rem)] leading-[0.94] tracking-[-0.035em] text-signal-ink">
                          {c}
                        </h3>
                        <p className="mt-2.5 max-w-[34ch] text-[13.5px] leading-relaxed text-signal-ink/75">
                          {meta.blurb}. {count === null ? "" : `${String(count).padStart(2, "0")} reviewed suppliers.`}
                        </p>
                        <Link
                          href={`/directory?category=${encodeURIComponent(c)}`}
                          className="group/link mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-signal-ink px-4 text-[12.5px] font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-white active:scale-[0.98]"
                        >
                          Explore {c}
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </Link>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile list */}
        <div className="mt-9 border-t border-ink/12 lg:hidden">
          {CATEGORY_OPTIONS.map((c, i) => {
            const meta = CATEGORY_META[c];
            const Icon = meta.icon;
            const count = countOf(c);
            return (
              <Link
                key={c}
                href={`/directory?category=${encodeURIComponent(c)}`}
                className="group flex items-center gap-4 border-b border-ink/12 py-4"
              >
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[16px] bg-surface-2">
                  <Image src={meta.image} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-bronze" strokeWidth={1.7} aria-hidden="true" />
                    <span className="tabular font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="mt-1 block font-display text-[1.5rem] leading-none tracking-[-0.03em] text-ink">
                    {c}
                  </span>
                  <span className="mt-1 block truncate text-[12px] text-ink-dim">{meta.blurb}</span>
                </span>
                <span className="flex flex-col items-end gap-2">
                  <span className="tabular font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
                    {count === null ? "…" : `${String(count).padStart(2, "0")} listed`}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-dim transition-colors group-hover:border-signal group-hover:bg-signal group-hover:text-signal-ink">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
