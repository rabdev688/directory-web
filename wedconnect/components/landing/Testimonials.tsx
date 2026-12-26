"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Profile, Testimonial } from "@/lib/types";
import { formatWeddingDate } from "@/lib/utils";

type Item = Testimonial & { vendorName: string };

const TINTS = ["bg-blush-tint", "bg-champagne-tint", "bg-sage-tint", "bg-bg-surface"];

export function Testimonials({ profiles }: { profiles: Profile[] }) {
  const reduceMotion = useReducedMotion();
  const items: Item[] = profiles
    .filter((p) => p.testimonials.length > 0)
    .slice(0, 6)
    .map((p) => ({ ...p.testimonials[0], vendorName: p.name }));

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-24">
      <div className="mb-14 text-center">
        <p className="eyebrow mb-3 text-champagne-accent">From real weddings</p>
        <h2 className="font-display text-3xl font-normal sm:text-4xl">Couples say it best.</h2>
      </div>
      <div
        className={
          items.length <= 2
            ? "mx-auto grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2"
            : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {items.map((item, i) => (
          <motion.figure
            key={item.coupleNames + i}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 }}
            className={`card-elegant card-elegant-hover flex h-full flex-col justify-between p-8 ${TINTS[i % TINTS.length]}`}
          >
            <p className="font-display text-xl italic leading-snug text-ink-primary">&ldquo;{item.quote}&rdquo;</p>
            <figcaption className="mt-6 text-sm text-ink-secondary">
              <span className="font-medium text-ink-primary">{item.coupleNames}</span>, married{" "}
              {formatWeddingDate(item.weddingDate)} · {item.vendorName}
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
