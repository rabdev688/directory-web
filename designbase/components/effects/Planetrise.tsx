"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

const STARS: [number, number, number, number][] = [
  [8, 22, 2, 0.8],
  [18, 58, 1, 0.5],
  [27, 14, 2, 0.9],
  [36, 38, 1, 0.55],
  [44, 9, 2, 0.7],
  [57, 26, 1, 0.5],
  [66, 12, 2, 0.85],
  [74, 44, 1, 0.55],
  [83, 18, 2, 0.75],
  [92, 34, 1, 0.5],
  [12, 44, 1, 0.45],
  [50, 50, 1, 0.5],
  [89, 55, 1, 0.6],
  [5, 66, 1, 0.4],
  [95, 8, 1, 0.6],
  [32, 60, 1, 0.45],
  [61, 62, 1, 0.4],
];

interface PlanetriseProps {
  children: ReactNode;
  className?: string;
  /** Skip the default padding and min-height so the parent content controls the layout. */
  bare?: boolean;
}

/** A dark panel where a glowing planet rises over the horizon as you scroll. */
export function Planetrise({ children, className, bare = false }: PlanetriseProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0px", "0px"] : ["160px", "-80px"]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.86, 1.05]);

  return (
    <section
      ref={ref}
      className={cn(
        "relative isolate overflow-hidden rounded-panel bg-[#0b1023] text-white shadow-glass-dark",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_100%,rgba(37,55,216,0.5),transparent_62%)]"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map(([left, top, size, opacity], i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, opacity }}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[6%] left-1/2 h-36 w-[130%] max-w-none -translate-x-1/2 rounded-[100%] bg-[#9fb0ff] opacity-25 blur-3xl"
      />

      {/* Planet: outer element moves and scales; inner element centres itself. */}
      <motion.div
        aria-hidden="true"
        style={{ y, scale }}
        className="pointer-events-none absolute left-1/2 top-[60%] h-0 w-0"
      >
        <div className="absolute left-0 top-0 h-[min(122vw,640px)] w-[min(122vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_34%_26%,#e6ebff_0%,#8e9bff_15%,#3a4ae0_42%,#18216e_70%,#0a0e2c_100%)] shadow-[0_0_110px_36px_rgba(88,106,255,0.36)]">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_76%_82%,rgba(255,190,130,0.3),transparent_55%)]" />
        </div>
      </motion.div>

      {bare ? (
        <div className="relative z-10 flex min-h-[480px] flex-col justify-center sm:min-h-[560px]">{children}</div>
      ) : (
        <div className="relative z-10 flex min-h-[560px] flex-col px-6 py-10 sm:min-h-[640px] sm:px-10 sm:py-14 lg:px-14">
          {children}
        </div>
      )}
    </section>
  );
}
