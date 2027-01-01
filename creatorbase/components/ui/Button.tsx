"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "violet" | "ghost" | "danger" | "light";
type ButtonSize = "sm" | "md" | "lg";

export const buttonVariants = (variant: ButtonVariant = "primary", size: ButtonSize = "md") =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap",
    "transition-all duration-200 ease-out",
    "disabled:pointer-events-none disabled:opacity-50",
    {
      sm: "px-3.5 py-2 text-xs",
      md: "px-5 py-2.5 text-sm",
      lg: "px-7 py-3.5 text-[15px]",
    }[size],
    {
      primary:
        "bg-ink-primary text-white shadow-[0_1px_2px_rgba(0,0,0,0.14)] hover:bg-ink-primary/90 hover:shadow-[0_10px_26px_-14px_rgba(0,0,0,0.7)] hover:-translate-y-px active:translate-y-0",
      secondary:
        "bg-bg-surface text-ink-primary border border-border-subtle hover:border-ink-primary/25 hover:bg-white hover:shadow-[0_10px_26px_-18px_rgba(0,0,0,0.45)] hover:-translate-y-px active:translate-y-0",
      violet:
        "bg-signal-violet text-white shadow-[0_1px_2px_rgba(91,75,245,0.35)] hover:bg-signal-violet/90 hover:shadow-[0_10px_26px_-14px_rgba(91,75,245,0.8)] hover:-translate-y-px active:translate-y-0",
      ghost: "text-ink-secondary hover:text-ink-primary hover:bg-black/5",
      danger: "bg-danger text-white hover:bg-danger/90 hover:-translate-y-px active:translate-y-0",
      light:
        "bg-white text-ink-primary shadow-[0_1px_2px_rgba(0,0,0,0.14)] hover:bg-white/90 hover:-translate-y-px active:translate-y-0",
    }[variant]
  );

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.12 }}
      className={cn(buttonVariants(variant, size), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

/** Anchor styled as a button — avoids nesting interactive elements inside <a>. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  ...props
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={cn(buttonVariants(variant, size), className)} {...props} />
  );
}
