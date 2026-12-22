"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Profile, Testimonial } from "@/lib/types";
import { formatWeddingDate } from "@/lib/utils";

type Item = Testimonial & { vendorName: string };

const TINTS = ["bg-blush-tint", "bg-champagne-tint", "bg-sage-tint", "bg-bg-surface"];

function Card({ item, index, total }: { item: Item; index: number; total: number }) {
  const spacerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: spacerRef, offset: ["start start", "end start"] });
  const isLast = index === total - 1;
  const scale = useTransform(scrollYProgress, [0, 1], [1, isLast ? 1 : 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, isLast ? 1 : 0.55]);

  return (
    <div ref={spacerRef} className="h-[70vh] sm:h-[80vh]">
      <div className="sticky" style={{ top: `${96 + index * 20}px` }}>
        <motion.div
          style={{ scale, opacity }}
          className={`mx-auto max-w-3xl rounded-[28px] p-10 shadow-[0_24px_60px_rgba(46,37,33,0.12)] sm:p-14 ${TINTS[index % TINTS.length]}`}
        >
          <p className="font-display text-2xl italic leading-snug text-ink-primary sm:text-3xl">&ldquo;{item.quote}&rdquo;</p>
          <footer className="mt-6 text-sm text-ink-secondary">
            <span className="font-medium text-ink-primary">{item.coupleNames}</span>, married {formatWeddingDate(item.weddingDate)} · {item.vendorName}
          </footer>
        </motion.div>
      </div>
    </div>
  );
}

export function StackingTestimonials({ profiles }: { profiles: Profile[] }) {
  const items: Item[] = profiles
    .filter((p) => p.testimonials.length > 0)
    .slice(0, 4)
    .map((p) => ({ ...p.testimonials[0], vendorName: p.name }));

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-24">
      <div className="mb-16 text-center">
        <p className="eyebrow mb-3">From real weddings</p>
        <h2 className="font-display text-3xl font-medium sm:text-4xl">Couples say it best.</h2>
      </div>
      <div className="flex flex-col">
        {items.map((item, i) => (
          <Card key={item.coupleNames + i} item={item} index={i} total={items.length} />
        ))}
      </div>
    </section>
  );
}
