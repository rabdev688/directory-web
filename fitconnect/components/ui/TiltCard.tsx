"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { useStillMode } from "@/lib/useMediaFlags";

const SPRING = { stiffness: 220, damping: 20 };

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/** Leans toward the cursor and carries a soft light under it. Touch input is left alone. */
export function TiltCard({ children, className, maxTilt = 8 }: TiltCardProps) {
  const still = useStillMode();
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const light = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, rgba(127,227,255,0.18), transparent 70%)`;

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - box.left);
    y.set(e.clientY - box.top);
    if (still) return;
    rotateX.set(-((e.clientY - box.top) / box.height - 0.5) * maxTilt);
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * maxTilt);
  }

  function onLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn(
        "group/tilt relative h-full overflow-hidden rounded-[16px] border border-white/[0.08] bg-bg-surface transition-[border-color,box-shadow] duration-200 focus-within:border-neon-lime/60 hover:border-neon-lime/50 hover:shadow-[0_18px_50px_-12px_rgba(127,227,255,0.25)]",
        className
      )}
    >
      {children}
      <motion.div
        aria-hidden
        style={{ background: light }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
      />
    </motion.div>
  );
}
