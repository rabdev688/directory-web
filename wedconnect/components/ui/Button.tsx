import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "dark" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const base = "inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-all duration-450 ease-out disabled:opacity-50 disabled:pointer-events-none";
    const sizes = { sm: "px-4 py-1.5 text-xs", md: "px-6 py-2.5 text-sm", lg: "px-8 py-3.5 text-base" };
    const variants = {
      primary: "border border-champagne-accent bg-champagne-accent text-white hover:border-champagne-accent-hover hover:bg-champagne-accent-hover",
      secondary: "border border-border-input text-ink-primary bg-bg-surface hover:border-champagne-accent hover:text-champagne-accent",
      dark: "border border-ink-primary bg-ink-primary text-white hover:bg-ink-primary/85",
      ghost: "text-ink-secondary hover:text-champagne-accent",
      danger: "border border-danger text-danger bg-transparent hover:bg-danger hover:text-white",
    };
    return <button ref={ref} className={cn(base, sizes[size], variants[variant], className)} {...props} />;
  }
);
Button.displayName = "Button";
