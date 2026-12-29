import { SelectHTMLAttributes, forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "h-12 w-full cursor-pointer appearance-none rounded-field glass-inset pl-4 pr-10 text-sm text-ink outline-none transition-[box-shadow,background-color] duration-300 focus:bg-white/75 focus:shadow-[0_0_0_3px_rgba(37,55,216,0.22)]",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
          strokeWidth={1.75}
        />
      </div>
    );
  }
);
