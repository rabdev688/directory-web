"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}

/** Word-by-word spring reveal for headings. Falls back to plain text with reduced motion. */
export function SplitText({ text, className, delay = 0, stagger = 0.05 }: SplitTextProps) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  if (reduce) return <span className={className}>{text}</span>;

  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="inline-block overflow-hidden pb-[0.1em] align-bottom leading-[inherit]"
        >
          <motion.span
            className="inline-block"
            initial={{ y: "110%", opacity: 0, rotate: 5 }}
            whileInView={{ y: "0%", opacity: 1, rotate: 0 }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ type: "spring", stiffness: 230, damping: 26, mass: 0.9, delay: delay + i * stagger }}
            style={{ transformOrigin: "left bottom" }}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Text with a highlight sweep that moves across it. */
export function ShimmerText({
  children,
  className,
  from = "var(--color-ink)",
  via = "var(--color-accent)",
}: {
  children: React.ReactNode;
  className?: string;
  from?: string;
  via?: string;
}) {
  const reduce = useReducedMotion();

  const textStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(110deg, ${from} 36%, ${via} 50%, ${from} 64%)`,
    backgroundSize: "240% 100%",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    color: "transparent",
  };

  if (reduce) return <span className={className} style={textStyle}>{children}</span>;

  return (
    <motion.span
      className={className}
      style={{ ...textStyle, backgroundPositionX: "120%" }}
      animate={{ backgroundPositionX: ["120%", "-20%"] }}
      transition={{ duration: 4.2, ease: "linear", repeat: Infinity, repeatDelay: 1.2 }}
    >
      {children}
    </motion.span>
  );
}
