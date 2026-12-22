"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CATEGORY_OPTIONS } from "@/lib/types";

const CATEGORY_IMAGES: Record<string, string> = {
  Venue: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=75&w=1600",
  Photography: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=75&w=1600",
  Planning: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=75&w=1600",
  "Beauty & Makeup": "https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&q=75&w=1600",
  Florals: "https://images.unsplash.com/photo-1550005809-91ad75fb315f?auto=format&fit=crop&q=75&w=1600",
  Entertainment: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&q=75&w=1600",
};

function Panel({ category, progress, index }: { category: string; progress: ReturnType<typeof useTransform<number, number>>; index: number }) {
  const start = index / CATEGORY_OPTIONS.length;
  const end = (index + 0.7) / CATEGORY_OPTIONS.length;
  const openProgress = useTransform(progress, [start, end], [0, 1], { clamp: true });
  const inset = useTransform(openProgress, [0, 1], [39, 0]);
  const clipPath = useTransform(inset, (v) => `inset(0 ${v}% 0 ${v}%)`);
  const fontSize = Math.max(3.2, Math.min(8.5, 58 / category.length));

  return (
    <Link
      href={`/directory?category=${encodeURIComponent(category)}`}
      className="group relative flex h-full w-screen flex-none flex-col items-center justify-center overflow-hidden bg-blush-tint/40 px-6"
    >
      <span
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display font-medium text-ink-primary/10"
        style={{ fontSize: `${fontSize}vw` }}
      >
        {category}
      </span>
      <div className="relative z-10 h-[46vh] w-[62vw] max-w-[760px] overflow-hidden rounded-3xl shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]">
        <motion.div style={{ clipPath }} className="absolute inset-0">
          <Image src={CATEGORY_IMAGES[category]} alt={category} fill className="object-cover" sizes="62vw" />
          <div className="absolute inset-0 bg-ink-primary/20" />
        </motion.div>
      </div>
      <p className="eyebrow relative z-10 mt-6">Browse {category}</p>
      <h3 className="relative z-10 mt-2 font-display text-4xl font-medium text-ink-primary sm:text-5xl">{category}</h3>
    </Link>
  );
}

export function CategoryTrack() {
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const n = CATEGORY_OPTIONS.length;
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${(n - 1) * 100}vw`]);

  if (reduceMotion) {
    return (
      <section className="mx-auto max-w-[1400px] px-6 py-20">
        <div className="mb-10 text-center">
          <p className="eyebrow mb-3">Browse by category</p>
          <h2 className="font-display text-3xl font-medium sm:text-4xl">Every detail, one directory.</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_OPTIONS.map((c) => (
            <Link key={c} href={`/directory?category=${encodeURIComponent(c)}`} className="group relative block h-56 overflow-hidden rounded-2xl">
              <Image src={CATEGORY_IMAGES[c]} alt={c} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-ink-primary/25" />
              <span className="absolute bottom-4 left-4 font-display text-xl font-medium text-white">{c}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative" style={{ height: `${n * 100}vh` }}>
      <div className="sticky top-0 h-screen w-screen overflow-hidden">
        <div className="absolute left-6 top-10 z-20 sm:left-10 sm:top-12">
          <p className="eyebrow">Browse by category</p>
          <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">Every detail, one directory.</h2>
        </div>
        <motion.div style={{ x }} className="flex h-full w-full">
          {CATEGORY_OPTIONS.map((c, i) => (
            <Panel key={c} category={c} progress={scrollYProgress} index={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
