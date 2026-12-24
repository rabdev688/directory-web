"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const base =
      "pill-btn inline-flex items-center justify-center gap-1.5 font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none";
    const sizes = { sm: "px-4 py-2 text-sm", md: "px-6 py-3 text-sm", lg: "px-8 py-4 text-base" };
    const variants = {
      primary: "bg-coral-deep text-white hover:bg-coral-ink",
      secondary: "bg-sand-surface text-ink-primary hover:bg-coral-tint",
      ghost: "text-ink-secondary hover:text-ink-primary hover:bg-sand-surface",
      danger: "bg-danger text-white hover:bg-[#8f3a1e]",
      outline: "border-2 border-coral-deep bg-transparent text-coral-ink hover:bg-coral-tint",
    };
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 15 }}
        className={cn(base, sizes[size], variants[variant], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
