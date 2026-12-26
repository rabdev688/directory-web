import { forwardRef, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "h-[46px] w-full rounded-xl border border-border-input bg-bg-surface px-4 text-sm text-ink-primary outline-none transition-colors focus:border-champagne-accent",
        className
      )}
      {...props}
    />
  )
);
Select.displayName = "Select";
