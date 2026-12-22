import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "text" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "border border-ink-primary text-ink-primary hover:bg-ink-primary hover:text-bg-base disabled:opacity-40",
  text: "text-accent-clay underline-grow disabled:opacity-40",
  danger: "border border-danger text-danger hover:bg-danger hover:text-bg-base disabled:opacity-40",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", children, disabled, ...props },
  ref
) {
  const isText = variant === "text";
  return (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-body font-medium transition-colors cursor-pointer disabled:cursor-not-allowed",
        !isText && variantClasses[variant],
        !isText && sizeClasses[size],
        isText && variantClasses.text,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
