import { forwardRef, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "w-full rounded-lg border border-border-subtle bg-bg-surface px-3 py-2 text-sm text-ink-primary outline-none transition-colors focus:border-signal-violet",
        className
      )}
      {...props}
    />
  )
);
Select.displayName = "Select";
