import { forwardRef, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "w-full rounded-2xl border-2 border-sand-surface bg-bg-surface px-4 py-2.5 text-sm text-ink-primary outline-none transition-colors focus:border-coral-primary",
        className
      )}
      {...props}
    />
  )
);
Select.displayName = "Select";
