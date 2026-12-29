"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { KeyboardEvent, useRef, useState } from "react";
import type { Profile } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { SectionHeading } from "./SectionHeading";

const GOALS = ["Strength Training", "Weight Loss", "Yoga", "Marathon Prep", "Prenatal Fitness"];

const TABS = [
  { tag: "Match", title: "Pick a goal", body: "Choose what you're training for and see who coaches it, best rated first." },
  { tag: "Price", title: "Compare session prices", body: "Single-session rates side by side, so you know the cost before you say hello." },
  { tag: "Speed", title: "See who replies fast", body: "Typical reply time is on every profile. These are the quickest right now." },
];

const enter = { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const };

const sessionPrice = (p: Profile) => {
  const prices = p.pricing.filter((o) => o.unit === "session").map((o) => o.price);
  return prices.length ? Math.min(...prices) : null;
};

function GoalMatch({ profiles }: { profiles: Profile[] }) {
  const [goal, setGoal] = useState(GOALS[0]);
  const matches = profiles.filter((p) => p.specialties.includes(goal));

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {GOALS.map((g) => (
          <button
            key={g}
            onClick={() => setGoal(g)}
            aria-pressed={g === goal}
            className="relative cursor-pointer rounded-full border border-bg-base/15 px-3.5 py-1.5 text-sm font-semibold"
          >
            {g === goal && (
              <motion.span layoutId="goal-pill" className="absolute inset-0 rounded-full bg-bg-base" transition={enter} />
            )}
            <span className={cn("relative transition-colors", g === goal && "text-text-primary")}>{g}</span>
          </button>
        ))}
      </div>
      <ul className="mt-5 min-h-[228px] space-y-2.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {matches.slice(0, 3).map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0, transition: { ...enter, delay: i * 0.06 } }}
              exit={{ opacity: 0, x: -24, transition: { duration: 0.15 } }}
            >
              <Link
                href={`/profile/${p.slug}`}
                className="flex items-center gap-3 rounded-[12px] border border-bg-base/10 bg-white p-3 transition-shadow hover:shadow-lg"
              >
                <Image src={p.avatarUrl} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display font-semibold">{p.name}</span>
                  <span className="block truncate text-sm text-bg-base/65">
                    {p.location ? p.location.city : "Online"} · {p.yearsExperience} yrs
                  </span>
                </span>
                <span className="font-display text-sm font-semibold tabular-nums">★ {p.rating.toFixed(1)}</span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <Link
        href={`/directory?specialty=${encodeURIComponent(goal)}`}
        className="group mt-4 inline-flex items-center gap-2 font-display text-sm font-semibold"
      >
        See all {matches.length} for {goal}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

function BarList({ rows }: { rows: { id: string; slug: string; name: string; value: number; label: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ul className="space-y-3.5">
      {rows.map((r, i) => (
        <li key={r.id}>
          <Link href={`/profile/${r.slug}`} className="group block">
            <span className="flex justify-between text-sm font-semibold">
              <span className="truncate group-hover:underline">{r.name}</span>
              <span className="tabular-nums">{r.label}</span>
            </span>
            <span className="mt-1.5 block h-3 overflow-hidden rounded-full bg-bg-base/10">
              <motion.span
                className={cn("block h-full origin-left rounded-full", i === 0 ? "bg-neon-lime" : "bg-bg-base")}
                style={{ width: `${(r.value / max) * 100}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ ...enter, duration: 0.9, delay: i * 0.07 }}
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PricePanel({ profiles }: { profiles: Profile[] }) {
  const rows = profiles
    .flatMap((p) => {
      const value = sessionPrice(p);
      return value === null ? [] : [{ id: p.id, slug: p.slug, name: p.name, value, label: formatCurrency(value) }];
    })
    .sort((a, b) => a.value - b.value)
    .slice(0, 6);
  return <BarList rows={rows} />;
}

function SpeedPanel({ profiles }: { profiles: Profile[] }) {
  const rows = [...profiles]
    .sort((a, b) => a.responseTimeHours - b.responseTimeHours)
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      value: p.responseTimeHours,
      label: `${p.responseTimeHours} hr${p.responseTimeHours === 1 ? "" : "s"}`,
    }));
  return <BarList rows={rows} />;
}

const PANELS = [GoalMatch, PricePanel, SpeedPanel];

export function CoachExplorer({ profiles }: { profiles: Profile[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const Panel = PANELS[active];

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + TABS.length) % TABS.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="border-t border-border-subtle px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          eyebrow="The shortlist"
          lead="Stop scrolling."
          rest="Start comparing."
          aside="Goal, price and reply time, taken straight from live profiles."
        />

        <div className="mt-12 grid overflow-hidden rounded-[20px] border border-white/[0.08] bg-bg-surface grid-cols-1 lg:grid-cols-[320px_1fr]">
          <div
            role="tablist"
            aria-label="Ways to compare coaches"
            onKeyDown={onKeyDown}
            className="flex min-w-0 gap-1 border-b border-white/[0.08] p-2 lg:flex-col lg:border-b-0 lg:border-r"
          >
            {TABS.map((tab, i) => (
              <button
                key={tab.tag}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`explore-tab-${i}`}
                aria-selected={i === active}
                aria-controls="explore-panel"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className="relative flex flex-1 cursor-pointer items-center gap-5 rounded-[14px] px-4 py-3 text-left lg:flex-none lg:py-5"
              >
                {i === active && (
                  <motion.span layoutId="explore-tab" className="absolute inset-0 rounded-[14px] bg-white/[0.06]" transition={enter} />
                )}
                <span className={cn("relative hidden text-sm font-semibold tabular-nums lg:block", i === active ? "text-neon-lime" : "text-text-muted")}>
                  0{i + 1}
                </span>
                <span className="relative">
                  <span className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">{tab.tag}</span>
                  <span className="mt-1 hidden font-display font-semibold lg:block">{tab.title}</span>
                </span>
              </button>
            ))}
          </div>

          <div id="explore-panel" role="tabpanel" aria-labelledby={`explore-tab-${active}`} className="min-w-0 p-5 sm:p-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="font-display text-2xl font-semibold sm:text-3xl">{TABS[active].title}</h3>
                <p className="mt-2 max-w-lg text-text-muted">{TABS[active].body}</p>
                <div className="mt-7 min-h-[380px] rounded-[16px] bg-text-primary p-5 text-bg-base sm:p-7">
                  <Panel profiles={profiles} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
