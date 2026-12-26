"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const HANDLED = [
  "Vets every vendor before they can list",
  "Routes your enquiry straight to the vendor",
  "Keeps every reply in one dashboard",
  "Shows real reviews, not just star ratings",
  "Never charges couples to browse or enquire",
];

const YOURS = ["Your guest list", "Your final choice", "Your big day"];

const SCATTER = [
  { x: -18, y: -10, r: -6 },
  { x: 14, y: 8, r: 4 },
  { x: -10, y: 14, r: -3 },
  { x: 20, y: -6, r: 5 },
  { x: -6, y: -16, r: -4 },
];

export function WhatsIncluded() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-20">
      <div className="mb-12">
        <p className="eyebrow mb-3 text-champagne-accent">What&apos;s included</p>
        <h2 className="font-display text-3xl font-normal sm:text-4xl">Hand the busywork over.</h2>
      </div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow mb-5 text-ink-secondary/70">What WedConnect handles</p>
          <ol className="flex flex-col gap-3">
            {HANDLED.map((item, i) => (
              <motion.li
                key={item}
                initial={reduceMotion ? false : { opacity: 0, x: SCATTER[i].x * 4, y: SCATTER[i].y * 2, rotate: SCATTER[i].r }}
                whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: i * 0.09 }}
                className="card-elegant flex items-center gap-4 px-5 py-4"
              >
                <span className="font-display text-sm text-champagne-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-sm text-ink-primary">{item}</span>
              </motion.li>
            ))}
          </ol>
        </div>
        <div className="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-[20px] p-8">
          <Image
            src="https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=900"
            alt="A couple's hands resting together on a bouquet of roses"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/80 via-ink-primary/35 to-ink-primary/5" />
          <div className="relative">
            <p className="eyebrow mb-5 text-white/70">What&apos;s yours to decide</p>
            <ul className="flex flex-col gap-3">
              {YOURS.map((item) => (
                <li key={item} className="font-display text-xl font-medium text-white sm:text-2xl">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
