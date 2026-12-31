import { forwardRef, SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  tone?: "dark" | "paper";
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, tone = "dark", ...props }, ref) => (
    <span className={cn("relative block h-9", className)}>
      <select
        ref={ref}
        className={cn(
          "h-full w-full cursor-pointer appearance-none rounded-full border border-ink/14 bg-surface/75 pl-4 pr-9 text-[13px] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] outline-none transition-[border-color,background-color,box-shadow] duration-200 hover:border-ink/25 focus:border-ink/40 focus:bg-surface focus:shadow-[0_0_0_3px_rgba(169,119,63,0.16)] [&>option]:bg-surface [&>option]:text-ink",
          tone === "paper" && "rounded-[12px] bg-surface"
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-mute"
        strokeWidth={1.7}
        aria-hidden="true"
      />
    </span>
  )
);
Select.displayName = "Select";
