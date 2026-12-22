import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const base = "inline-flex items-center justify-center gap-1.5 rounded-[4px] font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";
    const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };
    const variants = {
      primary: "bg-accent-blue text-white hover:bg-accent-blue/90",
      secondary: "border border-border-default bg-bg-surface text-ink-primary hover:bg-bg-base",
      ghost: "text-ink-secondary hover:text-ink-primary hover:bg-bg-base",
      danger: "bg-danger text-white hover:bg-danger/90",
    };
    return <button ref={ref} className={cn(base, sizes[size], variants[variant], className)} {...props} />;
  }
);
Button.displayName = "Button";
