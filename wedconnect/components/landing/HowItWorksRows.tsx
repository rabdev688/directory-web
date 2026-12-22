"use client";

import { motion } from "framer-motion";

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
  return (
    <section className="mx-auto max-w-[1400px] px-6 py-20">
      <div className="mb-12">
        <p className="eyebrow mb-3">How it works</p>
        <h2 className="font-display text-3xl font-medium sm:text-4xl">Three ways to find your people.</h2>
      </div>
      <div>
        {STEPS.map((step, i) => (
          <div key={step.n}>
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.08 }}
              className="h-px origin-left bg-champagne-accent/50"
            />
            <div className="grid grid-cols-1 items-baseline gap-2 py-7 sm:grid-cols-[80px_1fr_2fr] sm:gap-8">
              <span className="font-display text-sm text-champagne-accent">{step.n}</span>
              <h3 className="font-display text-2xl font-medium text-ink-primary sm:text-3xl">{step.title}</h3>
              <p className="max-w-md text-sm leading-relaxed text-ink-secondary">{step.copy}</p>
            </div>
          </div>
        ))}
        <div className="h-px bg-champagne-accent/50" />
      </div>
    </section>
  );
}
