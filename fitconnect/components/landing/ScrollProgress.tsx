"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="gradient-lime-cyan fixed inset-x-0 top-16 z-40 h-0.5 origin-left"
    />
  );
}
