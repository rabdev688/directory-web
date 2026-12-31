"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/effects/Reveal";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const CREDITS = [
  { role: "Venue", name: "Harbor Pavilion Conference Center", slug: "harbor-pavilion-conference-center-p01" },
  { role: "AV & production", name: "Meridian AV Production", slug: "meridian-av-production-p07" },
  { role: "Catering", name: "Brightline Catering Co.", slug: "brightline-catering-co-p04" },
  { role: "Entertainment", name: "DJ Collective Sonora", slug: "dj-collective-sonora-p23" },
  { role: "Staffing", name: "Vanguard Event Staffing", slug: "vanguard-event-staffing-p17" },
];

const TESTIMONIALS = [
  {
    quote:
      "Three hundred and fifty plated dinners went out hot and on time. The dietary tracking sheet was the most organised we have seen.",
    author: "Nadia Rahimi",
    role: "Senior Event Producer",
    company: "Acme Corp",
    supplier: "Brightline Catering Co.",
    slug: "brightline-catering-co-p04",
  },
  {
    quote:
      "Our leadership team has not stopped talking about the garden dinner. Every supplier arrival was coordinated by the estate without us chasing a thing.",
    author: "Sofia Almeida",
    role: "Chief of Staff",
    company: "Vallejo Capital",
    supplier: "The Wren Estate",
    slug: "the-wren-estate-p03",
  },
  {
    quote:
      "The LED wall was flawless and the remote feed looked like a broadcast. Meridian's technical director kept the whole show on the clock.",
    author: "Priya Raman",
    role: "VP Corporate Communications",
    company: "Northwind Energy",
    supplier: "Meridian AV Production",
    slug: "meridian-av-production-p07",
  },
];

export function Story() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const t = TESTIMONIALS[index];

  function step(dir: 1 | -1) {
    setIndex((i) => (i + dir + TESTIMONIALS.length) % TESTIMONIALS.length);
  }

  return (
    <section id="story" className="section scroll-mt-24">
      <div className="wrap">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <div className="media-frame group relative aspect-[4/3] overflow-hidden rounded-[28px] bg-ink shadow-[0_36px_70px_-42px_rgba(24,16,8,0.6)]">
              <Image
                src="/images/meridian-av-hero.jpg"
                alt="Production crew building an LED wall on a product launch stage"
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-ink/10"
                aria-hidden="true"
              />
              <span className="absolute left-6 top-6 inline-flex h-8 items-center rounded-full border border-white/20 bg-ink/30 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-signal-ink backdrop-blur-md">
                Project file / 05
              </span>
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-8">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal-ink/65">
                    Anatomy of an event
                  </p>
                  <p className="mt-2 max-w-[16ch] font-display text-[clamp(1.8rem,2.8vw,2.5rem)] leading-[0.98] tracking-[-0.03em] text-signal-ink">
                    Aurora Systems Global Launch
                  </p>
                </div>
                <p className="tabular font-mono text-[10px] uppercase tracking-[0.12em] text-signal-ink/70">
                  Austin, TX / 850 guests
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div>
              <p className="eyebrow">05 · Story</p>
              <h2 className="mt-4 max-w-[12ch] font-display text-[clamp(2.3rem,4.2vw,3.5rem)] leading-[0.94] tracking-[-0.04em] text-ink">
                One night. Five suppliers.
              </h2>
              <p className="mt-4 max-w-[38ch] text-[14px] leading-relaxed text-ink-dim">
                One empty shell, 850 guests, one day. Five EventBase suppliers carried the evening — each booked on
                the strength of the same facts.
              </p>

              <ul className="mt-8 border-t border-ink/12">
                {CREDITS.map((c, i) => (
                  <li key={c.slug} className="border-b border-ink/12">
                    <Link href={`/profile/${c.slug}`} className="group flex items-center gap-4 py-3.5 sm:gap-5">
                      <span className="tabular w-5 shrink-0 font-mono text-[10px] text-ink-mute">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
                          {c.role}
                        </span>
                        <span className="mt-1 block font-display text-[clamp(1.3rem,1.7vw,1.6rem)] leading-none tracking-[-0.025em] text-ink transition-colors duration-200 group-hover:text-signal-deep">
                          {c.name}
                        </span>
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/12 text-ink-dim transition-[background-color,border-color,color,transform] duration-300 group-hover:border-signal group-hover:bg-signal group-hover:text-signal-ink">
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Testimonial switcher */}
        <div className="mt-16 grid gap-8 border-t border-ink/12 pt-12 sm:mt-20 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16 lg:pt-14">
          <div>
            <p className="eyebrow">In their words</p>
            <h3 className="mt-4 max-w-[13ch] font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-[0.98] tracking-[-0.035em] text-ink">
              Planners who have stood in the room.
            </h3>
            <div className="mt-7 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous testimonial"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink/15 text-ink transition-[background-color,border-color,color,transform] duration-200 hover:border-ink hover:bg-ink hover:text-signal-ink active:scale-95"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next testimonial"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink/15 text-ink transition-[background-color,border-color,color,transform] duration-200 hover:border-ink hover:bg-ink hover:text-signal-ink active:scale-95"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
              <span className="tabular font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">
                {String(index + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
              </span>
              <div className="ml-1 flex items-center gap-1.5" aria-hidden="true">
                {TESTIMONIALS.map((item, i) => (
                  <span
                    key={item.author}
                    className={cn(
                      "h-1.5 rounded-full transition-[width,background-color] duration-400 ease-stage",
                      i === index ? "w-6 bg-ink" : "w-1.5 bg-ink/20"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="relative min-h-[220px] sm:min-h-[200px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={t.author}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: reduce ? 0.01 : 0.45, ease: EASE }}
              >
                <span className="block font-display text-[3.5rem] leading-[0.6] text-bronze/50" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote className="mt-3 max-w-[34ch] font-display text-[clamp(1.55rem,2.7vw,2.3rem)] leading-[1.16] tracking-[-0.025em] text-ink">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-ink/12 pt-5">
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink">{t.author}</p>
                    <p className="mt-0.5 text-[12.5px] text-ink-dim">
                      {t.role}, {t.company}
                    </p>
                  </div>
                  <Link
                    href={`/profile/${t.slug}`}
                    className="group inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-dim transition-colors hover:text-ink"
                  >
                    <span className="link-underline">{t.supplier}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </Link>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
