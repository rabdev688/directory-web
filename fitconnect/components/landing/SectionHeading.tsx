"use client";

import { motion } from "framer-motion";

interface SectionHeadingProps {
  eyebrow: string;
  lead: string;
  rest?: string;
  aside?: string;
}

export function SectionHeading({ eyebrow, lead, rest, aside }: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px 0px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
    >
      <div>
        <p className="flex items-center gap-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
          <span className="h-2 w-2 rounded-full bg-neon-magenta ring-4 ring-neon-magenta/20" />
          {eyebrow}
        </p>
        <h2 className="font-condensed mt-4 max-w-3xl text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
          {lead} {rest && <span className="text-text-muted">{rest}</span>}
        </h2>
      </div>
      {aside && <p className="max-w-xs text-base text-text-muted lg:text-right">{aside}</p>}
    </motion.div>
  );
}
