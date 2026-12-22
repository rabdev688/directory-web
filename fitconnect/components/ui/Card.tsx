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
        "rounded-[12px] border border-border-subtle bg-bg-surface transition-all duration-200",
        hoverGlow &&
          "hover:-translate-y-1 hover:border-neon-lime/60 hover:shadow-[0_0_24px_rgba(198,255,58,0.25)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
