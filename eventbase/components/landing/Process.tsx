"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";

const STEPS = [
  {
    n: "01",
    kicker: "Planner move",
    title: "Set the scene",
    copy: "Pick the occasion, date, headcount and region. The list narrows to crews who can carry it.",
    image: "/images/frame-av-rig.jpg",
    alt: "Lighting truss rigged above an event floor",
  },
  {
    n: "02",
    kicker: "Compare on facts",
    title: "Read the room",
    copy: "Equipment, crew size, quote basis and insurance — line by line, not by badge.",
    image: "/images/frame-catering-plated.jpg",
    alt: "A plated dinner course prepared by a catering team",
  },
  {
    n: "03",
    kicker: "Brief sent",
    title: "Send one brief",
    copy: "Suppliers reply directly, usually within two business days. No bidding war, no noise.",
    image: "/images/frame-install.jpg",
    alt: "Crew installing an event installation on site",
  },
];

const SUPPLIER_STEPS = [
  { label: "Company info", note: "Who you are and where you load in" },
  { label: "Capabilities and crew", note: "What you own, deploy and can scale" },
  { label: "Quote basis", note: "How you price and what is included" },
  { label: "Case studies", note: "Proof from rooms you have already run" },
  { label: "Submit for review", note: "Checked by a human before it goes live" },
];

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/** Process — adapted from useLayouts' stack-scroll-reveal: cards pin and stack as you scroll. */
export function Process() {
  const reduce = useReducedMotion();

  return (
    <section id="process" className="section scroll-mt-24">
      <div className="wrap">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">04 · How it works</p>
            <h2 className="mt-4 max-w-[15ch] font-display text-[clamp(2.4rem,4.8vw,4.2rem)] leading-[0.94] tracking-[-0.04em] text-ink">
              From brief to booked, quietly.
            </h2>
          </div>
          <p className="max-w-[31ch] text-[13.5px] leading-relaxed text-ink-dim sm:pb-1 sm:text-right">
            Built for producers who would rather run the show than chase five inboxes.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:h-fit">
            <p className="eyebrow">The planner&apos;s path</p>
            <h3 className="mt-4 max-w-[15ch] font-display text-[clamp(2.1rem,3.4vw,3rem)] leading-[0.98] tracking-[-0.035em] text-ink">
              Three steps. No noise in between.
            </h3>
            <p className="mt-4 max-w-[36ch] text-[14px] leading-relaxed text-ink-dim">
              Every listing carries the same facts, so comparing a venue with a caterer or a lighting crew feels like
              reading one calm brief — not five sales decks.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/directory" className="pill-primary group h-11 px-5 text-[13px] font-semibold">
                Open the directory
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </Link>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
                Typical reply / 2 business days
              </span>
            </div>
          </div>

          <ol className="flex flex-col gap-5">
            {STEPS.map((step, i) => (
              <motion.li
                key={step.n}
                initial={reduce ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, ease: EASE }}
                className="sticky"
                style={{ top: `${104 + i * 22}px` }}
              >
                <article className="grid overflow-hidden rounded-[26px] border border-ink/10 bg-surface shadow-[0_28px_60px_-42px_rgba(48,34,18,0.5)] sm:grid-cols-[minmax(0,1fr)_190px]">
                  <div className="flex flex-col justify-between p-6 sm:p-8">
                    <div className="flex items-center gap-3">
                      <span className="tabular inline-flex h-7 items-center rounded-full border border-bronze/35 bg-bronze/[0.08] px-3 font-mono text-[10px] font-semibold text-signal-deep">
                        {step.n}
                      </span>
                      <span className="h-px flex-1 bg-ink/10" aria-hidden="true" />
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
                        {step.kicker}
                      </span>
                    </div>
                    <div className="mt-8">
                      <h3 className="font-display text-[clamp(1.9rem,2.8vw,2.5rem)] leading-[0.98] tracking-[-0.03em] text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-ink-dim">{step.copy}</p>
                    </div>
                  </div>
                  <div className="media-frame relative hidden sm:block">
                    <Image src={step.image} alt={step.alt} fill sizes="190px" className="object-cover" />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-surface via-transparent to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                </article>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Supplier invitation — deep espresso band */}
        <div className="espresso-surface relative isolate mt-16 overflow-hidden rounded-[30px] text-signal-ink shadow-[0_40px_80px_-46px_rgba(20,12,5,0.8)] sm:mt-20">
          <div className="relative grid gap-10 p-7 sm:p-11 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:p-14">
            <div className="flex flex-col justify-between">
              <div>
                <p className="eyebrow text-bronze-soft">For suppliers</p>
                <h3 className="mt-5 max-w-[13ch] font-display text-[clamp(2.4rem,4.2vw,3.7rem)] leading-[0.94] tracking-[-0.04em] text-signal-ink">
                  Your next client is already planning.
                </h3>
                <p className="mt-4 max-w-[40ch] text-[13.5px] leading-relaxed text-signal-ink/65">
                  Five steps. Every listing is read by the EventBase team before it joins the directory — so planners
                  know the list is clean.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/onboarding/1"
                  className="group inline-flex h-11 items-center gap-2 rounded-full bg-signal-ink px-5 text-[13px] font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-white active:scale-[0.98]"
                >
                  Build your profile
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-[13px] font-medium text-signal-ink/90 transition-[border-color,background-color] duration-200 hover:border-white/45 hover:bg-white/[0.06]"
                >
                  Supplier dashboard
                </Link>
              </div>
            </div>

            <ol className="flex flex-col justify-center">
              {SUPPLIER_STEPS.map((s, i) => (
                <li key={s.label} className="border-b border-white/10 last:border-b-0">
                  <div className="flex items-center gap-4 py-3.5 sm:py-4">
                    <span className="tabular w-6 shrink-0 font-mono text-[10.5px] font-semibold text-bronze-soft">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-medium leading-snug text-signal-ink">{s.label}</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-signal-ink/55">{s.note}</span>
                    </span>
                    {i === SUPPLIER_STEPS.length - 1 && (
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal-ink text-ink"
                        aria-hidden="true"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.3} />
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
