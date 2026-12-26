"use client";

import { motion, useReducedMotion } from "framer-motion";

const STEPS = [
  {
    n: "01",
    title: "Browse",
    copy: "Search by category, location and budget across every vetted vendor on WedConnect.",
  },
  {
    n: "02",
    title: "Compare",
    copy: "Shortlist a few and compare pricing, packages and real reviews side by side.",
  },
  {
    n: "03",
    title: "Enquire",
    copy: "Send a free enquiry straight to the vendor — no forms to fill twice, no phone tag.",
  },
];

export function HowItWorksRows() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="mx-auto max-w-[1400px] px-6 py-20">
      <div className="mb-12">
        <p className="eyebrow mb-3 text-champagne-accent">How it works</p>
        <h2 className="font-display text-3xl font-normal sm:text-4xl">Three ways to find your people.</h2>
      </div>
      <div>
        {STEPS.map((step, i) => (
          <motion.div
            key={step.n}
            initial={reduceMotion ? "shown" : "hidden"}
            whileInView="shown"
            viewport={{ once: true, amount: 0.6 }}
            transition={{ delayChildren: reduceMotion ? 0 : i * 0.18, staggerChildren: reduceMotion ? 0 : 0.1 }}
          >
            <motion.div
              variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-px origin-left bg-champagne-accent/50"
            />
            <div className="grid grid-cols-1 items-baseline gap-2 py-7 sm:grid-cols-[80px_1fr_2fr] sm:gap-8">
              <motion.span
                variants={{ hidden: { opacity: 0, scale: 0.6 }, shown: { opacity: 1, scale: 1 } }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="font-display text-sm text-champagne-accent"
              >
                {step.n}
              </motion.span>
              <motion.h3
                variants={{ hidden: { opacity: 0, x: -16 }, shown: { opacity: 1, x: 0 } }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="font-display text-2xl font-medium text-ink-primary sm:text-3xl"
              >
                {step.title}
              </motion.h3>
              <motion.p
                variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="max-w-md text-sm leading-relaxed text-ink-secondary"
              >
                {step.copy}
              </motion.p>
            </div>
          </motion.div>
        ))}
        <div className="h-px bg-champagne-accent/50" />
      </div>
    </section>
  );
}
