import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "light";
  size?: "sm" | "md" | "lg";
}

const base =
  "inline-flex cursor-pointer select-none items-center justify-center gap-1.5 rounded-full font-medium tracking-[-0.005em] transition-[background-color,color,border-color,box-shadow,transform,opacity] duration-200 ease-stage active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const sizes = {
  sm: "h-8 px-3.5 text-[12.5px]",
  md: "h-10 px-4 text-[13px]",
  lg: "h-12 px-6 text-sm",
};

const variants = {
  primary:
    "bg-signal font-semibold text-signal-ink shadow-[0_10px_24px_-14px_rgba(30,20,10,0.7)] hover:bg-signal-bright",
  secondary:
    "border border-ink/14 bg-surface/70 text-ink hover:border-ink/30 hover:bg-surface",
  ghost: "text-ink-dim hover:bg-ink/[0.05] hover:text-ink",
  danger: "bg-danger font-semibold text-white shadow-[0_10px_24px_-14px_rgba(140,40,20,0.7)] hover:bg-danger-deep",
  light: "bg-signal-ink font-semibold text-ink shadow-[0_10px_24px_-14px_rgba(30,20,10,0.4)] hover:bg-white",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return <button ref={ref} className={cn(base, sizes[size], variants[variant], className)} {...props} />;
  }
);
Button.displayName = "Button";
