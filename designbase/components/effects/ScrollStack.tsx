"use client";

import { Children, useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScrollStackProps {
  children: ReactNode;
  className?: string;
  /** Distance from the top of the viewport where the first card pins, in px. */
  topOffset?: number;
  /** Extra px offset for each following card, in px. */
  cardGap?: number;
  /** Scroll travel between cards, as a CSS length. */
  spacer?: string;
}

/** Cards pin one after another as the page scrolls, and each one shrinks under the next. */
export function ScrollStack({
  children,
  className,
  topOffset = 92,
  cardGap = 24,
  spacer = "13vh",
}: ScrollStackProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const items = Children.toArray(children);

  if (reduce) {
    return <div className={cn("space-y-4", className)}>{items}</div>;
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      {items.map((child, i) => (
        <div key={i}>
          <div className="sticky" style={{ top: topOffset + i * cardGap, zIndex: i + 1 }}>
            <StackCard index={i} total={items.length} progress={scrollYProgress}>
              {child}
            </StackCard>
          </div>
          {i < items.length - 1 && <div aria-hidden="true" style={{ height: spacer }} />}
        </div>
      ))}
    </div>
  );
}

function StackCard({
  index,
  total,
  progress,
  children,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  children: ReactNode;
}) {
  const start = index / total;
  const end = Math.min(1, (index + 1) / total + 0.12);
  const scale = useTransform(progress, [start, end], [1, 0.9]);
  const opacity = useTransform(progress, [start, end], [1, 0.6]);
  const y = useTransform(progress, [start, end], [0, -12]);

  return (
    <motion.div style={{ scale, opacity, y }} className="origin-top">
      {children}
    </motion.div>
  );
}
