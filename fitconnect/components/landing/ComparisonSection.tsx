"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./SectionHeading";

const COLUMNS = [
  {
    title: "Finding a coach on your own",
    good: false,
    paths: ["M5 5 L15 15", "M15 5 L5 15"],
    items: [
      "Guessing who's legit from a profile photo",
      "Messaging five people, hearing back from two",
      "No idea what a session costs until you ask",
      "Booking blind and hoping they show up prepared",
    ],
  },
  {
    title: "With FitConnect",
    good: true,
    paths: ["M4 10.5 L8.5 15 L16 5.5"],
    items: [
      "Certifications and specialties listed on every profile",
      "Typical reply time shown before you write",
      "Per-session, monthly, or package pricing up front",
      "Every profile reviewed before it goes public",
    ],
  },
];

const item = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45 } },
};

const stroke = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 0.4, delay: 0.15 } },
};

export function ComparisonSection() {
  return (
    <section className="border-t border-border-subtle px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading eyebrow="The difference" lead="Training solo." rest="Versus training smart." />

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {COLUMNS.map((col) => (
            <motion.div
              key={col.title}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.35 }}
              variants={{ show: { transition: { staggerChildren: 0.14, delayChildren: col.good ? 0.6 : 0.1 } } }}
              className="relative rounded-[20px] border border-white/[0.08] bg-bg-surface p-6 sm:p-9"
            >
              {col.good && (
                <motion.div
                  aria-hidden
                  variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 1 } } }}
                  className="pointer-events-none absolute -inset-px rounded-[20px] border border-neon-lime/50 shadow-[0_0_60px_-10px_rgba(127,227,255,0.35)]"
                />
              )}
              <h3 className={cn("font-display text-2xl font-semibold", !col.good && "text-text-muted")}>{col.title}</h3>
              <ul className="mt-6">
                {col.items.map((text) => (
                  <motion.li
                    key={text}
                    variants={item}
                    className={cn("flex items-center gap-4 border-t border-white/[0.08] py-4", !col.good && "text-text-muted")}
                  >
                    <svg viewBox="0 0 20 20" className={cn("h-5 w-5 shrink-0", col.good ? "text-neon-lime" : "text-danger")} aria-hidden>
                      {col.paths.map((d) => (
                        <motion.path key={d} d={d} variants={stroke} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                      ))}
                    </svg>
                    {text}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
