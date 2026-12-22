import { forwardRef, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "w-full rounded-[4px] border border-border-default bg-bg-surface px-3 py-2 text-sm text-ink-primary outline-none transition-colors focus:border-accent-blue",
        className
      )}
      {...props}
    />
  )
);
Select.displayName = "Select";
