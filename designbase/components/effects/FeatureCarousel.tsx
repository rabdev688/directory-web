"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FeatureItem {
  key: string;
  /** Chip label in the rail. */
  label: string;
  icon?: ReactNode;
  image: string;
  /** Small line above the title on the photo. */
  eyebrow?: string;
  /** Headline over the photo. */
  title?: string;
  description?: string;
  href?: string;
  cta?: string;
}

interface FeatureCarouselProps {
  items: FeatureItem[];
  className?: string;
  /** Milliseconds between automatic advances. */
  interval?: number;
  label?: string;
}

const ITEM_HEIGHT = 62;
const CHIP_EASE = [0.4, 0, 0.2, 1] as const;
const CARD_EASE = [0.4, 0, 0.2, 1] as const;

function shortestOffset(index: number, current: number, len: number) {
  let d = (((index - current) % len) + len) % len;
  if (d > len / 2) d -= len;
  return d;
}

function statusOf(index: number, current: number, len: number) {
  const d = shortestOffset(index, current, len);
  if (d === 0) return "active" as const;
  if (d === -1 || (len === 2 && d === 1)) return "prev" as const;
  if (d === 1) return "next" as const;
  return "hidden" as const;
}

/**
 * Chips on the left, a stacked photo on the right. Pick a chip and the picture follows.
 * Auto-advances, pauses on hover/focus and respects reduced motion.
 */
export function FeatureCarousel({
  items,
  className,
  interval = 4200,
  label = "Featured studios",
}: FeatureCarouselProps) {
  const reduce = useReducedMotion();
  const len = items.length;

  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const currentIndex = len > 0 ? ((step % len) + len) % len : 0;
  const current = items[currentIndex];

  const go = useCallback((delta: number) => setStep((s) => s + delta), []);

  const jumpTo = (index: number) => {
    const delta = shortestOffset(index, currentIndex, len);
    if (delta !== 0) setStep((s) => s + delta);
  };

  useEffect(() => {
    if (reduce || userPaused || hovered || len < 2) return;
    const id = window.setInterval(() => setStep((s) => s + 1), interval);
    return () => window.clearInterval(id);
  }, [reduce, userPaused, hovered, len, interval]);

  if (len === 0 || !current) return null;

  return (
    <div
      className={cn(
        "relative flex min-h-[540px] flex-col overflow-hidden rounded-[32px] border border-ink/10 bg-white/45 shadow-glass backdrop-blur-xl",
        "md:min-h-[540px] md:flex-row",
        className
      )}
      onKeyDown={(e) => {
        if (len < 2) return;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          go(-1);
        }
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false);
      }}
    >
      {/* Chip rail */}
      <div
        role="group"
        aria-label={`${label} — choose one`}
        className="relative z-20 flex h-[236px] w-full shrink-0 items-center overflow-hidden bg-accent px-6 sm:h-[264px] sm:px-9 md:h-auto md:w-[40%] md:min-h-0 md:px-10 lg:px-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-20 h-72 w-72 rounded-full bg-[#7f90ff]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-[#ffbe82]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-30 h-12 bg-gradient-to-b from-accent via-accent/80 to-transparent md:h-16"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-12 bg-gradient-to-t from-accent via-accent/80 to-transparent md:h-16"
        />

        <div className="relative z-20 h-full w-full">
          {items.map((item, index) => (
            <FeatureChip
              key={item.key}
              item={item}
              index={index}
              currentIndex={currentIndex}
              total={len}
              reduce={!!reduce}
              onSelect={() => jumpTo(index)}
            />
          ))}
        </div>
      </div>

      {/* Photo stage */}
      <div className="relative flex min-h-[430px] flex-1 items-center justify-center overflow-hidden border-t border-ink/10 bg-[radial-gradient(90%_80%_at_50%_0%,rgba(255,255,255,0.7),transparent_65%)] px-5 py-10 sm:min-h-[480px] sm:px-8 md:min-h-0 md:border-l md:border-t-0 lg:py-12">
        <div className="relative aspect-[4/5] w-full max-w-[268px] sm:max-w-[320px] lg:max-w-[368px]">
          {items.map((item, index) => {
            const status = statusOf(index, currentIndex, len);
            const isActive = status === "active";
            const isPrev = status === "prev";
            const isNext = status === "next";

            return (
              <motion.div
                key={item.key}
                initial={false}
                animate={{
                  x: isActive ? 0 : isPrev ? -74 : isNext ? 74 : 0,
                  scale: isActive ? 1 : isPrev || isNext ? 0.86 : 0.72,
                  opacity: isActive ? 1 : isPrev || isNext ? 0.38 : 0,
                  rotate: isPrev ? -3 : isNext ? 3 : 0,
                  zIndex: isActive ? 20 : isPrev || isNext ? 10 : 0,
                  pointerEvents: isActive ? "auto" : "none",
                }}
                transition={reduce ? { duration: 0 } : { duration: 0.42, ease: CARD_EASE }}
                aria-hidden={!isActive}
                className="absolute inset-0 overflow-hidden rounded-[30px] border-[6px] border-white/95 bg-stage-deep shadow-glass sm:rounded-[36px] sm:border-[7px]"
              >
                <Image
                  src={item.image}
                  alt={item.title ?? item.label}
                  fill
                  sizes="(min-width: 1024px) 380px, (min-width: 768px) 32vw, 76vw"
                  draggable={false}
                  className={cn(
                    "select-none object-cover transition-[filter] duration-300 ease-out",
                    isActive ? "grayscale-0 blur-0" : "grayscale blur-[2px] brightness-75"
                  )}
                />

                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
                      className="absolute inset-0"
                    >
                      {item.href ? (
                        <Link
                          href={item.href}
                          aria-label={`Open ${item.title ?? item.label}`}
                          className="group absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/92 via-ink/45 to-transparent p-5 pb-6 text-white focus-visible:outline-offset-[-6px] sm:p-6"
                        >
                          <FeatureCaption item={item} index={index} cta={item.cta ?? "Open studio"} />
                        </Link>
                      ) : (
                        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/92 via-ink/45 to-transparent p-5 pb-6 text-white sm:p-6">
                          <FeatureCaption item={item} index={index} />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Counter + autoplay control */}
        <div className="absolute right-4 top-4 z-30 flex items-center gap-2 sm:right-5 sm:top-5">
          <span className="glass-chip tabular rounded-full px-3 py-1.5 text-xs font-medium text-ink">
            {String(currentIndex + 1).padStart(2, "0")} / {String(len).padStart(2, "0")}
          </span>
          {len > 1 && !reduce && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Resume autoplay" : "Pause autoplay"}
              aria-pressed={userPaused}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-white/60 text-ink backdrop-blur-md transition-colors hover:bg-white/90"
            >
              {userPaused ? (
                <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {current.eyebrow ? `${current.eyebrow}: ` : ""}
          {current.title ?? current.label}
          {current.description ? ` — ${current.description}` : ""}
        </p>
      </div>
    </div>
  );
}

function FeatureCaption({
  item,
  index,
  cta,
}: {
  item: FeatureItem;
  index: number;
  cta?: string;
}) {
  return (
    <>
      <span className="mb-2.5 w-fit rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-ink">
        {String(index + 1).padStart(2, "0")}
        {item.eyebrow ? ` · ${item.eyebrow}` : ""}
      </span>
      <span className="font-display text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.05] tracking-[-0.035em]">
        {item.title ?? item.label}
      </span>
      {item.description && (
        <span className="mt-1.5 line-clamp-2 max-w-[36ch] text-[13px] leading-relaxed text-white/80">
          {item.description}
        </span>
      )}
      {cta && (
        <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-ink transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:bg-accent-soft">
          {cta}
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={1.75}
          />
        </span>
      )}
    </>
  );
}

function FeatureChip({
  item,
  index,
  currentIndex,
  total,
  reduce,
  onSelect,
}: {
  item: FeatureItem;
  index: number;
  currentIndex: number;
  total: number;
  reduce: boolean;
  onSelect: () => void;
}) {
  const offset = shortestOffset(index, currentIndex, total);
  const isActive = offset === 0;

  return (
    <motion.div
      initial={false}
      animate={{
        y: offset * ITEM_HEIGHT,
        opacity: Math.max(0, 1 - Math.abs(offset) * 0.22),
      }}
      transition={reduce ? { duration: 0 } : { duration: 0.42, ease: CHIP_EASE }}
      className="absolute left-0 top-1/2 flex items-center"
      style={{ height: ITEM_HEIGHT, marginTop: -ITEM_HEIGHT / 2 }}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={isActive ? "true" : undefined}
        tabIndex={isActive ? 0 : -1}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-full border px-5 py-3.5 text-left transition-[color,background-color,border-color] duration-200 ease-out active:scale-[0.97] focus-visible:outline-offset-4 sm:px-6",
          isActive
            ? "border-white bg-white text-accent shadow-glass-soft"
            : "border-white/25 bg-white/[0.04] text-white/70 hover:border-white/50 hover:bg-white/10 hover:text-white"
        )}
      >
        {item.icon && (
          <span className={cn("flex shrink-0 items-center justify-center", isActive ? "text-accent" : "text-white/60")}>
            {item.icon}
          </span>
        )}
        <span className="whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] sm:text-sm">{item.label}</span>
      </button>
    </motion.div>
  );
}
