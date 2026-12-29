"use client";

import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useRef } from "react";
import { SPECIALTY_OPTIONS } from "@/lib/types";
import { useStillMode } from "@/lib/useMediaFlags";

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {SPECIALTY_OPTIONS.map((name, i) => (
        <li key={name} className="flex items-center whitespace-nowrap">
          <span
            className={`font-condensed text-4xl font-bold uppercase tracking-tight sm:text-6xl ${
              i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--color-text-muted)]" : ""
            }`}
          >
            {name}
          </span>
          <span className="mx-6 h-2 w-2 rounded-full bg-neon-magenta sm:mx-9" />
        </li>
      ))}
    </ul>
  );
}

/** Drifts on its own and speeds up with the page scroll. */
export function SpecialtyMarquee() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const still = useStillMode();
  const offset = useMotionValue(0);
  const x = useTransform(offset, (v) => `${v}%`);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 50 });
  const skewX = useTransform(velocity, [-2500, 0, 2500], [7, 0, -7], { clamp: true });

  useAnimationFrame((_, delta) => {
    if (still || !inView) return;
    const boost = 1 + Math.min(6, Math.abs(velocity.get()) / 350);
    const next = offset.get() - (Math.min(delta, 50) / 1000) * 1.1 * boost;
    offset.set(next <= -50 ? next + 50 : next);
  });

  return (
    <div ref={ref} className="overflow-hidden border-b border-border-subtle py-7 sm:py-9">
      <motion.div style={still ? undefined : { x, skewX }} className="flex w-max">
        <Row />
        <Row hidden />
      </motion.div>
    </div>
  );
}
