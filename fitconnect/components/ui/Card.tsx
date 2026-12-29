"use client";

import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverGlow?: boolean;
}

export function Card({ className, hoverGlow = true, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-white/[0.08] bg-bg-surface transition-all duration-200",
        hoverGlow &&
          "hover:-translate-y-1 hover:border-neon-lime/50 hover:shadow-[0_0_24px_rgba(127,227,255,0.2)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
