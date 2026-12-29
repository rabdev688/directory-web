"use client";

import Image from "next/image";
import { motion, MotionValue, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useStillMode } from "@/lib/useMediaFlags";

const WORDS = "Showing up is the hard part. We find who helps you do it.".split(" ");

function Word({ word, index, progress }: { word: string; index: number; progress: MotionValue<number> }) {
  const start = 0.25 + (index / WORDS.length) * 0.32;
  const opacity = useTransform(progress, [start, start + 0.06], [0.18, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export function ActionBanner() {
  const ref = useRef<HTMLElement>(null);
  const still = useStillMode();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.3, 1.12]);

  return (
    <section ref={ref} className="relative flex h-[80vh] min-h-[480px] items-end overflow-hidden border-y border-border-subtle">
      <motion.div style={still ? undefined : { y, scale }} className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1920&q=75"
          alt="Woman doing sit-ups on a mat beside a bright window"
          fill
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>
      <div className="absolute inset-0 bg-bg-base/50" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg-base via-bg-base/50 to-transparent" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-20 sm:px-8 sm:pb-24">
        <h2 className="font-condensed max-w-4xl text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          {still
            ? WORDS.join(" ")
            : WORDS.map((word, i) => <Word key={i} word={word} index={i} progress={scrollYProgress} />)}
        </h2>
      </div>
    </section>
  );
}
