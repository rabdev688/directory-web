"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useRef } from "react";
import { useCanRender3D, useStillMode } from "@/lib/useMediaFlags";
import { CountUp } from "./CountUp";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const LINES = ["Your next", "PR starts"];

const STATS = [
  { value: 1240, suffix: "+", label: "Certified pros", note: "Trainers, coaches and studios" },
  { value: 98, suffix: "%", label: "Response rate", note: "Enquiries that get an answer" },
  { value: 24, label: "Listings live", note: "Reviewed before they go public" },
  { value: 4.8, decimals: 1, suffix: "★", label: "Average rating", note: "Across every published profile" },
];

const rise = {
  hidden: { y: "105%" },
  show: (i: number) => ({
    y: 0,
    transition: { duration: 0.8, delay: 0.1 + i * 0.1, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const still = useStillMode();
  const can3D = useCanRender3D();

  return (
    <section ref={ref} className="relative overflow-hidden border-b border-border-subtle">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(127,227,255,0.13),transparent_55%)]" />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="relative lg:min-h-[620px]">
          <div className="relative z-10 pt-14 sm:pt-20 lg:max-w-[56%] lg:pb-16 lg:pt-24">
            <p className="flex items-center gap-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
              <span className="h-2 w-2 rounded-full bg-neon-magenta ring-4 ring-neon-magenta/20" />
              Trainers · Coaches · Studios
            </p>
            <h1 className="font-condensed mt-5 text-[clamp(3.6rem,8.2vw,7.5rem)] font-bold uppercase leading-[0.92] tracking-tight">
              {[...LINES, "here."].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.04em]">
                  <motion.span
                    custom={i}
                    variants={rise}
                    initial="hidden"
                    animate="show"
                    className={i === 2 ? "block text-neon-lime" : "block"}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-lg text-lg text-text-muted">
              Find certified personal trainers, coaches, and studios by specialty, delivery mode, and price. No
              excuses, just results.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/directory"
                className="group inline-flex items-center gap-2 rounded-[10px] bg-neon-lime px-6 py-3.5 font-display text-sm font-semibold text-bg-base shadow-[0_8px_32px_rgba(127,227,255,0.25)] hover:brightness-110"
              >
                Find your trainer
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#session"
                className="inline-flex items-center rounded-[10px] border border-white/[0.14] bg-white/[0.02] px-6 py-3.5 font-display text-sm font-semibold hover:bg-white/[0.06]"
              >
                See a session
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-muted">
              {["Prices shown up front", "In person or online", "Free to enquire"].map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-neon-lime" /> {point}
                </li>
              ))}
            </ul>
          </div>

          <div
            aria-hidden
            className="pointer-events-none relative -mx-5 h-[300px] sm:-mx-8 sm:h-[400px] lg:absolute lg:inset-y-0 lg:-right-24 lg:left-[40%] lg:mx-0 lg:h-auto lg:[mask-image:linear-gradient(to_right,transparent,black_18%)]"
          >
            {can3D && <HeroScene active={inView} still={still} />}
          </div>
        </div>

        <dl className="relative grid grid-cols-2 border-t border-border-subtle lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="border-border-subtle py-7 pr-4 lg:border-l lg:pl-7 lg:first:border-l-0 lg:first:pl-0">
              <dt className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">{s.label}</dt>
              <dd>
                <span className="font-condensed mt-1 block text-4xl font-bold tabular-nums sm:text-5xl">
                  <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
                </span>
                <span className="mt-1 block text-sm text-text-muted">{s.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
