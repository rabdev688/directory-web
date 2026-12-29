"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useCanRender3D, useStillMode } from "@/lib/useMediaFlags";
import { SectionHeading } from "./SectionHeading";

const SessionScene = dynamic(() => import("@/components/three/SessionScene"), { ssr: false });

const PHASES = [
  {
    name: "Warm up",
    time: "60:00–48:00",
    body: "Empty bar, open hips. A good coach spots what's tight today before anything gets heavy.",
    specialty: "Mobility & Recovery",
    work: [["Hip airplanes", "2 × 6 / side"], ["Empty-bar pulls", "3 × 8"]],
  },
  {
    name: "Load the bar",
    time: "48:00–36:00",
    body: "Plates go on in steps. Your numbers come from last week's log, not from a guess on the day.",
    specialty: "Strength Training",
    work: [["Ramp sets", "70, 110, 140 kg"], ["Rest", "2 min"]],
  },
  {
    name: "Pull",
    time: "36:00–24:00",
    body: "One heavy set with someone watching. Brace, push the floor away, and stand up with it.",
    specialty: "Powerlifting",
    work: [["Deadlift", "1 × 3 at 140 kg"], ["Back-off", "3 × 5 at 110 kg"]],
  },
  {
    name: "Fix the line",
    time: "24:00–12:00",
    body: "A straight bar path is a strong bar path. Your coach reads it from the side and gives you one cue.",
    specialty: "Bodybuilding",
    work: [["Paused deadlift", "3 × 3"], ["Romanian deadlift", "3 × 8"]],
  },
  {
    name: "Rack it",
    time: "12:00–0:00",
    body: "Strip the bar, bring the heart rate down, and leave knowing exactly what next week looks like.",
    specialty: "Nutrition Coaching",
    work: [["Easy bike", "6 min"], ["Next session", "Booked"]],
  },
];

const directoryLink = (specialty: string) => `/directory?specialty=${encodeURIComponent(specialty)}`;

function clockAt(p: number) {
  const seconds = Math.round((1 - p) * 3600);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// Whole plates only: 20 kg bar, then 25, 20 and 15 kg pairs, matching the 3D scene.
const TOTALS = [20, 70, 110, 140];
function kilosAt(p: number) {
  const on = Math.min(1, Math.max(0, (p - 0.2) / 0.17));
  const off = Math.min(1, Math.max(0, (p - 0.84) / 0.12));
  return TOTALS[Math.floor((on - off) * 3 + 0.001)];
}

function PhaseCopy({ index }: { index: number }) {
  const phase = PHASES[index];
  return (
    <>
      <div className="flex items-baseline justify-between font-display text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
        <span className="text-neon-lime">0{index + 1}</span>
        <span className="tabular-nums">{phase.time}</span>
      </div>
      <h3 className="font-condensed mt-1 text-4xl font-bold uppercase leading-none tracking-tight sm:text-6xl">
        {phase.name}.
      </h3>
      <p className="mt-3 text-base text-text-primary/80">{phase.body}</p>
      <dl className="mt-4 hidden sm:block">
        {phase.work.map(([label, amount]) => (
          <div key={label} className="flex justify-between border-t border-white/10 py-2 text-sm">
            <dt className="font-semibold">{label}</dt>
            <dd className="text-text-muted">{amount}</dd>
          </div>
        ))}
      </dl>
      <Link
        href={directoryLink(phase.specialty)}
        className="group mt-3 inline-flex items-center gap-2 font-display text-sm font-semibold text-neon-lime"
      >
        {phase.specialty} coaches
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </>
  );
}

function StaticJourney() {
  return (
    <div className="mx-auto grid max-w-[1440px] gap-5 px-5 pb-20 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
      {PHASES.map((phase, i) => (
        <div key={phase.name} className="rounded-[16px] border border-white/[0.08] bg-bg-surface p-6">
          <PhaseCopy index={i} />
        </div>
      ))}
    </div>
  );
}

function PinnedJourney() {
  const track = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const kilos = useRef<HTMLSpanElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const inView = useInView(track);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (clock.current) clock.current.textContent = clockAt(p);
    if (kilos.current) kilos.current.textContent = String(kilosAt(p));
    bars.current.forEach((bar, i) => {
      if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p * PHASES.length - i))})`;
    });
    setIndex(Math.min(PHASES.length - 1, Math.floor(p * PHASES.length)));
  });

  function jumpTo(i: number) {
    if (!track.current) return;
    const top = track.current.getBoundingClientRect().top + window.scrollY;
    const range = track.current.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / PHASES.length) * range, behavior: "smooth" });
  }

  return (
    <div ref={track} className="relative h-[520vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          <SessionScene active={inView} progress={scrollYProgress} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--color-bg-base)_4%,transparent_60%)] lg:bg-[linear-gradient(to_right,var(--color-bg-base)_2%,transparent_55%)]" />

        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 pb-24 pt-20 sm:px-8 sm:pt-24">
          <div className="flex items-start justify-between">
            <div className="flex gap-8">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Session clock</p>
                <span ref={clock} className="font-condensed block text-5xl font-bold tabular-nums sm:text-7xl">60:00</span>
              </div>
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">On the bar</p>
                <p className="font-condensed text-5xl font-bold tabular-nums sm:text-7xl">
                  <span ref={kilos}>20</span>
                  <span className="ml-1 text-2xl text-neon-lime sm:text-3xl">kg</span>
                </p>
              </div>
            </div>

            <ol className="hidden w-52 rounded-[14px] border border-white/10 bg-bg-surface/80 p-3 backdrop-blur-sm md:block">
              {PHASES.map((phase, i) => (
                <li key={phase.name}>
                  <button
                    onClick={() => jumpTo(i)}
                    aria-current={i === index ? "step" : undefined}
                    className={cn(
                      "w-full cursor-pointer rounded-[6px] px-2 py-1.5 text-left text-sm transition-colors hover:text-text-primary",
                      i === index ? "font-semibold text-text-primary" : "text-text-muted"
                    )}
                  >
                    <span className="mr-2 text-xs tabular-nums text-text-muted">0{i + 1}</span>
                    {phase.name}
                    <span className="mt-1.5 block h-0.5 overflow-hidden rounded-full bg-white/10">
                      <span
                        ref={(el) => {
                          bars.current[i] = el;
                        }}
                        className="block h-full origin-left bg-neon-lime"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="max-w-md">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
              >
                <PhaseCopy index={index} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SessionJourney() {
  const still = useStillMode();
  const can3D = useCanRender3D();

  return (
    <section id="session" className="border-t border-border-subtle">
      <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-20 sm:px-8 sm:pt-28">
        <SectionHeading
          eyebrow="Inside a session"
          lead="One hour."
          rest="The right person in the room."
          aside="Scroll to run a coached session from first rep to last."
        />
      </div>
      {can3D && !still ? <PinnedJourney /> : <StaticJourney />}
    </section>
  );
}
