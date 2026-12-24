"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

/* Adapted from Magic UI Number Ticker. Counts up when it scrolls into view. */
interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  delay?: number;
}

export function NumberTicker({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  delay = 0,
  className,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 60, stiffness: 100 });
  const inView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    const format = (n: number) =>
      `${prefix}${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(n)}${suffix}`;

    if (!inView) return;
    if (reduce) {
      if (ref.current) ref.current.textContent = format(value);
      return;
    }
    const timer = setTimeout(() => motionValue.set(value), delay * 1000);
    return () => clearTimeout(timer);
  }, [inView, value, delay, decimals, prefix, suffix, reduce, motionValue]);

  useEffect(() => {
    if (reduce) return;
    return spring.on("change", (latest) => {
      if (!ref.current) return;
      ref.current.textContent = `${prefix}${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number(latest.toFixed(decimals)))}${suffix}`;
    });
  }, [spring, decimals, prefix, suffix, reduce]);

  const shown = reduce ? value : 0;
  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)} {...props}>
      {`${prefix}${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(shown)}${suffix}`}
    </span>
  );
}

/* Adapted from Magic UI Blur Fade. Soft blur + lift reveal on scroll. */
export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.5,
  y = 14,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: reduce ? 0.01 : duration, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* Adapted from Magic UI Border Beam. A soft light travels along the border. */
interface BorderBeamProps {
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorVia?: string;
  colorTo?: string;
  borderWidth?: number;
  reverse?: boolean;
}

export function BorderBeam({
  size = 120,
  duration = 8,
  delay = 0,
  colorFrom = "#ff8a65",
  colorVia = "#a8d4e0",
  colorTo = "#8fae8b",
  borderWidth = 1.5,
  reverse = false,
}: BorderBeamProps) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={
        {
          border: `${borderWidth}px solid transparent`,
          maskImage: "linear-gradient(transparent, transparent), linear-gradient(#000, #000)",
          maskClip: "padding-box, border-box",
          maskComposite: "intersect",
          WebkitMaskImage: "linear-gradient(transparent, transparent), linear-gradient(#000, #000)",
          WebkitMaskClip: "padding-box, border-box",
          WebkitMaskComposite: "source-in",
        } as CSSProperties
      }
    >
      <motion.div
        className="absolute aspect-square rounded-full"
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          backgroundImage: `linear-gradient(to left, ${colorFrom}, ${colorVia}, ${colorTo}, transparent)`,
        }}
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: reverse ? ["100%", "0%"] : ["0%", "100%"] }}
        transition={{ repeat: Infinity, ease: "linear", duration, delay: -delay }}
      />
    </div>
  );
}

/* Adapted from Aceternity Spotlight Card. A soft glow follows the pointer. */
export function SpotlightCard({
  children,
  className,
  glow = "rgba(255, 138, 101, 0.16)",
  radius = 260,
}: {
  children: ReactNode;
  className?: string;
  glow?: string;
  radius?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    el.style.setProperty("--spot-opacity", "1");
  };

  const handleLeave = () => {
    ref.current?.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div ref={ref} onPointerMove={handleMove} onPointerLeave={handleLeave} className={cn("relative overflow-hidden", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--spot-opacity,0)] transition-opacity duration-500"
        style={{
          background: `radial-gradient(${radius}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${glow}, transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}
