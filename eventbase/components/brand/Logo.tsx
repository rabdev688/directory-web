import Image from "next/image";
import { cn } from "@/lib/utils";

/** The EventBase monogram — champagne-gold EB from the brand mark pack. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/eventbase-monogram-transparent.png"
      alt=""
      width={193}
      height={227}
      sizes="96px"
      draggable={false}
      aria-hidden="true"
      className={cn("h-6 w-auto shrink-0 select-none", className)}
    />
  );
}

export function Wordmark({
  className,
  markClassName,
  textClassName,
  variant = "tile",
}: {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  /** `tile` seats the monogram on an espresso app-icon tile for light surfaces; `bare` shows the transparent mark for dark ones. */
  variant?: "tile" | "bare";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {variant === "bare" ? (
        <LogoMark className={cn("h-6", markClassName)} />
      ) : (
        <span
          className={cn(
            "inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-[#1c1611] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]",
            markClassName
          )}
        >
          <LogoMark className="h-[18px]" />
        </span>
      )}
      <span
        className={cn(
          "font-display text-[24px] font-semibold leading-none tracking-[-0.015em] text-ink",
          textClassName
        )}
      >
        EventBase
      </span>
    </span>
  );
}
