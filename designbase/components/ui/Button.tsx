import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "text" | "danger" | "glass" | "accent";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-ink text-white shadow-glass-soft hover:bg-ink/90 disabled:hover:bg-ink",
  accent:
    "bg-accent text-white shadow-glass-soft hover:bg-accent-deep disabled:hover:bg-accent",
  glass:
    "glass-chip text-ink hover:bg-white/70 disabled:hover:bg-white/40",
  text:
    "text-accent hover:bg-white/50 disabled:hover:bg-transparent",
  danger:
    "bg-danger/10 text-danger ring-1 ring-danger/25 hover:bg-danger hover:text-white disabled:hover:bg-danger/10 disabled:hover:text-danger",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-[15px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", children, disabled, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full font-medium tracking-[-0.005em] transition-[transform,background-color,color,box-shadow] duration-300 ease-out-soft active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
