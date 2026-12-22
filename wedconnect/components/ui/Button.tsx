import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const base = "inline-flex items-center justify-center gap-1.5 rounded-full font-normal transition-all duration-450 ease-out disabled:opacity-50 disabled:pointer-events-none";
    const sizes = { sm: "px-4 py-1.5 text-xs", md: "px-6 py-2.5 text-sm", lg: "px-8 py-3.5 text-base" };
    const variants = {
      primary: "border border-champagne-accent text-champagne-accent bg-transparent hover:bg-champagne-accent hover:text-white",
      secondary: "border border-ink-secondary/30 text-ink-primary bg-transparent hover:border-champagne-accent hover:text-champagne-accent",
      ghost: "text-ink-secondary hover:text-champagne-accent",
      danger: "border border-danger text-danger bg-transparent hover:bg-danger hover:text-white",
    };
    return <button ref={ref} className={cn(base, sizes[size], variants[variant], className)} {...props} />;
  }
);
Button.displayName = "Button";
