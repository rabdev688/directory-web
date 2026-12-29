"use client";

import { motion, useSpring } from "framer-motion";
import { PointerEvent } from "react";
import { useStillMode } from "@/lib/useMediaFlags";

/** Pulls its child a few pixels toward the cursor. */
export function Magnetic({ children }: { children: React.ReactNode }) {
  const still = useStillMode();
  const x = useSpring(0, { stiffness: 260, damping: 16 });
  const y = useSpring(0, { stiffness: 260, damping: 16 });

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (still || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left - box.width / 2) * 0.25);
    y.set((e.clientY - box.top - box.height / 2) * 0.35);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div onPointerMove={onMove} onPointerLeave={onLeave} style={{ x, y }} className="inline-block">
      {children}
    </motion.div>
  );
}
