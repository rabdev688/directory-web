"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: "coral" | "sky" | "sage" | "sand";
  children: ReactNode;
}

const ACTIVE_STYLES = {
  coral: "bg-coral-deep text-white shadow-[0_4px_12px_rgba(196,83,44,0.28)]",
  sky: "bg-sky-ink text-white shadow-[0_4px_12px_rgba(47,100,120,0.25)]",
  sage: "bg-sage-ink text-white shadow-[0_4px_12px_rgba(71,107,67,0.25)]",
  sand: "bg-ink-primary text-white shadow-[0_4px_12px_rgba(59,46,42,0.22)]",
};

export function Chip({ active = false, tone = "coral", className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95",
        active ? ACTIVE_STYLES[tone] : "bg-sand-surface text-ink-primary hover:bg-coral-tint",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
