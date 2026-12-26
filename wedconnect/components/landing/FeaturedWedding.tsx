"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { cn } from "@/lib/utils";

const MOMENTS = [
  {
    time: "9:00 AM",
    title: "Getting ready",
    text: "Quiet hours before the day begins — the dress, the rings, the last-minute nerves.",
    image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&q=75&w=1400",
  },
  {
    time: "3:30 PM",
    title: "The ceremony",
    text: "Vows exchanged beneath the barn's old timber beams, string lights just catching the light.",
    image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=75&w=1400",
  },
  {
    time: "7:00 PM",
    title: "First dance",
    text: "Golden hour over the pasture, and the first dance as husband and wife.",
    image: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&q=75&w=1400",
  },
  {
    time: "11:00 PM",
    title: "The send-off",
    text: "Confetti in the dark, and one last kiss before the night ends.",
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=75&w=1400",
  },
];

export function FeaturedWedding() {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const idx = Math.min(MOMENTS.length - 1, Math.max(0, Math.floor(p * MOMENTS.length)));
    setActive(idx);
  });

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-24">
      <div className="mb-14 text-center">
        <p className="eyebrow mb-3 text-champagne-accent">A real wedding</p>
        <h2 className="font-display text-3xl font-normal sm:text-4xl">The Wildflower Barn, hour by hour.</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-secondary">
          One real WedConnect wedding, from the first morning nerves to the last song.{" "}
          <Link href="/profile/the-wildflower-barn-p01" className="text-champagne-accent underline-offset-2 hover:underline">
            See the full profile →
          </Link>
        </p>
      </div>

      {reduceMotion ? (
        <div className="flex flex-col gap-10">
          {MOMENTS.map((m) => (
            <div key={m.time} className="grid grid-cols-1 gap-5 sm:grid-cols-[120px_1fr]">
              <p className="font-mono text-sm text-champagne-accent">{m.time}</p>
              <div>
                <div className="relative mb-4 h-56 w-full overflow-hidden rounded-2xl">
                  <Image src={m.image} alt={m.title} fill className="object-cover" />
                </div>
                <h3 className="font-display text-xl font-medium">{m.title}</h3>
                <p className="mt-1 text-sm text-ink-secondary">{m.text}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div ref={containerRef} className="relative hidden lg:block" style={{ height: `${MOMENTS.length * 90}vh` }}>
          <div className="sticky top-24 grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-16">
            <div className="flex h-[520px] flex-col justify-between py-1">
              {MOMENTS.map((m, i) => (
                <div key={m.time} className="flex items-stretch gap-5">
                  <div className="flex flex-col items-center">
                    <motion.span
                      animate={{ scale: i === active ? 1.3 : 1, opacity: i <= active ? 1 : 0.25 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-champagne-accent"
                    />
                    {i < MOMENTS.length - 1 && (
                      <span className="relative mt-1 w-px flex-1 bg-champagne-accent/15">
                        <motion.span
                          className="absolute inset-x-0 top-0 w-px bg-champagne-accent"
                          animate={{ height: i < active ? "100%" : "0%" }}
                          transition={{ duration: 0.4, ease: "easeOut" }}
                        />
                      </span>
                    )}
                  </div>
                  <div className="pb-2">
                    <motion.p
                      animate={{ opacity: i === active ? 1 : 0.4 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className={cn(
                        "font-display font-medium text-champagne-accent transition-[font-size] duration-400",
                        i === active ? "text-2xl" : "text-base",
                      )}
                    >
                      {m.time}
                    </motion.p>
                    <h3
                      className={cn(
                        "font-display text-xl font-medium transition-colors duration-400",
                        i === active ? "text-ink-primary" : "text-ink-secondary/50",
                      )}
                    >
                      {m.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-1 max-w-[34ch] text-sm leading-relaxed text-ink-secondary transition-opacity duration-400",
                        i === active ? "opacity-100" : "opacity-0",
                      )}
                    >
                      {m.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="relative h-[520px] overflow-hidden rounded-3xl shadow-[0_40px_90px_-30px_rgba(46,37,33,0.35)] ring-1 ring-champagne-accent/25 ring-offset-8 ring-offset-bg-base">
              {MOMENTS.map((m, i) => (
                <motion.div
                  key={m.time}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : i < active ? "-6%" : "6%" }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Image src={m.image} alt={m.title} fill className="object-cover" />
                </motion.div>
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/30 via-transparent to-transparent" />
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-1.5 text-xs font-medium text-ink-primary shadow-sm backdrop-blur-sm"
                >
                  {MOMENTS[active].time}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* Mobile fallback for the sticky timeline */}
      {!reduceMotion && (
        <div className="flex flex-col gap-10 lg:hidden">
          {MOMENTS.map((m) => (
            <motion.div key={m.time} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5 }}>
              <div className="relative mb-4 h-56 w-full overflow-hidden rounded-2xl">
                <Image src={m.image} alt={m.title} fill className="object-cover" />
              </div>
              <p className="font-mono text-xs text-champagne-accent">{m.time}</p>
              <h3 className="mt-1 font-display text-xl font-medium">{m.title}</h3>
              <p className="mt-1 text-sm text-ink-secondary">{m.text}</p>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
