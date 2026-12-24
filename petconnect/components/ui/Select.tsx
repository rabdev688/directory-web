import { forwardRef, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, error, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full rounded-2xl border-2 border-sand-surface bg-bg-surface px-4 py-2.5 text-sm text-ink-primary outline-none transition-colors focus:border-coral-deep",
      error && "border-danger",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";
