"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OverlappingSliderItem {
  key: string;
  image: string;
  label: string;
  /** Line under the title, e.g. "Interior Design · Los Angeles, CA". */
  meta?: string;
  /** Small chip over the title, e.g. the discipline. */
  eyebrow?: string;
  href: string;
}

interface OverlappingSliderProps {
  items: OverlappingSliderItem[];
  className?: string;
  label?: string;
  /** Optional link or button shown on the right of the controls row. */
  action?: ReactNode;
  /** Shorter cards and tighter padding, for use as a shelf above other page content. */
  compact?: boolean;
}

const OVERLAP = 0.04;
const GAP = 14;
const TRANSITION = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";

function snapIndex(offsetX: number, step: number, velocity: number, total: number) {
  if (total <= 1) return 0;
  let index = -offsetX / step;
  if (velocity < -0.35) index = Math.ceil(index);
  else if (velocity > 0.35) index = Math.floor(index);
  else index = Math.round(index);
  return Math.max(0, Math.min(index, total - 1));
}

/** diff = index − activeExact. Cards to the left recede; the rest stay put. */
function leaveStyle(diff: number) {
  const t = Math.min(1, Math.max(0, -diff));
  return { scale: 1 - t * 0.16, y: t * 34 };
}

/**
 * A full-width row of portrait cards. Flat at rest; drag or use the arrows and the cards
 * left behind scale back and drop away while the rest stay put.
 */
export function OverlappingSlider({
  items,
  className,
  label = "All studios",
  action,
  compact = false,
}: OverlappingSliderProps) {
  const reduce = useReducedMotion();
  const total = items.length;
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const activeRef = useRef(0);
  const dragRef = useRef({
    down: false,
    captured: false,
    startX: 0,
    origin: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    moved: 0,
  });

  const cardWidth =
    width === 0
      ? compact
        ? 236
        : 300
      : width < 560
        ? Math.round(
            Math.min(compact ? 224 : 262, Math.max(compact ? 188 : 220, width * (compact ? 0.58 : 0.68)))
          )
        : Math.round(
            Math.min(compact ? 236 : 320, Math.max(compact ? 196 : 260, width * (compact ? 0.2 : 0.27)))
          );
  const cardHeight = Math.round(cardWidth * 1.36);
  const step = Math.max(1, Math.round(cardWidth - cardWidth * OVERLAP + GAP));

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setWidth((prev) => (Math.abs(prev - w) > 1 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeIndex = Math.min(active, Math.max(0, total - 1));

  const apply = useCallback(
    (x: number, moving: boolean) => {
      offsetRef.current = x;
      const track = trackRef.current;
      if (!track) return;
      const transition = moving && !reduce ? TRANSITION : "none";
      track.style.transition = transition;
      track.style.setProperty("--ox", `${x}px`);

      const activeExact = -x / step;
      for (let i = 0; i < track.children.length; i++) {
        const card = track.children[i] as HTMLElement;
        const leave = leaveStyle(i - activeExact);
        card.style.transition = transition;
        card.style.zIndex = String(i + 1);
        card.style.setProperty("--y", `${leave.y}px`);
        card.style.setProperty("--s", String(leave.scale));
      }
    },
    [step, reduce]
  );

  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, total - 1));
      activeRef.current = next;
      setActive(next);
      apply(-next * step, true);
    },
    [apply, step, total]
  );

  /* Keep the active card aligned whenever metrics or the item list change. */
  useLayoutEffect(() => {
    const safeActive = Math.max(0, Math.min(activeRef.current, Math.max(0, total - 1)));
    activeRef.current = safeActive;
    apply(-safeActive * step, false);
  }, [apply, step, total]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const drag = dragRef.current;
    drag.down = true;
    drag.captured = false;
    drag.startX = e.clientX;
    drag.origin = offsetRef.current;
    drag.lastX = e.clientX;
    drag.lastT = performance.now();
    drag.velocity = 0;
    drag.moved = 0;
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.down) return;
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.velocity = drag.velocity * 0.7 + ((e.clientX - drag.lastX) / dt) * 0.3;
    drag.lastX = e.clientX;
    drag.lastT = now;
    drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.startX));

    /* Capture only once this is clearly a drag, so plain clicks stay native link clicks. */
    if (!drag.captured && drag.moved > 6) {
      drag.captured = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }

    const x = drag.origin + (e.clientX - drag.startX);
    apply(x, false);
    const predicted = Math.max(0, Math.min(total - 1, Math.round(-x / step)));
    if (predicted !== activeRef.current) {
      activeRef.current = predicted;
      setActive(predicted);
    }
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.down) return;
    drag.down = false;
    if (drag.captured) {
      drag.captured = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    goTo(drag.moved < 6 ? activeRef.current : snapIndex(offsetRef.current, step, drag.velocity, total));
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (total < 2) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeRef.current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeRef.current - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1);
    }
  }

  if (total === 0) return null;

  const progress = total > 1 ? (activeIndex / (total - 1)) * 100 : 100;

  return (
    <div ref={rootRef} className={cn("relative w-full select-none", className)}>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={(e) => {
          if (dragRef.current.moved >= 8) {
            e.preventDefault();
            e.stopPropagation();
          }
          dragRef.current.moved = 0;
        }}
        className="relative w-full touch-pan-y overflow-hidden rounded-panel outline-none focus-visible:outline-offset-[-6px]"
      >
        <div
          ref={trackRef}
          className={cn(
            "flex w-max cursor-grab items-end will-change-transform active:cursor-grabbing",
            compact ? "py-5 sm:py-6" : "py-8 sm:py-10"
          )}
          style={{ transform: "translate3d(var(--ox, 0px), 0, 0)" }}
        >
          {items.map((item, index) => {
            const offset = index - activeIndex;
            const isActive = offset === 0;
            return (
              <div
                key={item.key}
                className="shrink-0"
                style={{
                  width: cardWidth,
                  height: cardHeight,
                  marginRight: GAP - cardWidth * OVERLAP,
                  zIndex: index + 1,
                  transformOrigin: "50% 90%",
                  transform: "translateY(var(--y, 0px)) scale(var(--s, 1))",
                }}
              >
                <Link
                  href={item.href}
                  draggable={false}
                  tabIndex={isActive ? 0 : -1}
                  aria-label={`Open ${item.label}`}
                  className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[30px] bg-stage-deep p-4 text-white ring-1 ring-white/12 transition-shadow duration-300 focus-visible:outline-offset-4 sm:p-5"
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    draggable={false}
                    sizes="(min-width: 1024px) 320px, 72vw"
                    className="select-none object-cover transition-transform duration-[1000ms] ease-out-soft group-hover:scale-[1.05]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/92 via-ink/30 to-ink/15"
                  />

                  <div className="relative flex items-start justify-between gap-3">
                    <span className="tabular rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink transition-[transform,background-color] duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:bg-white">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </div>

                  <div className="relative">
                    {item.eyebrow && (
                      <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                        {item.eyebrow}
                      </span>
                    )}
                    <h3 className="mt-2.5 font-display text-[clamp(1.25rem,1.9vw,1.6rem)] leading-[1.02] tracking-[-0.035em]">
                      {item.label}
                    </h3>
                    {item.meta && <p className="mt-1.5 truncate text-xs text-white/65">{item.meta}</p>}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-3", compact ? "mt-0" : "mt-1")}>
        <div className="flex items-center gap-2">
          <ArrowButton
            label="Previous studio"
            disabled={activeIndex === 0}
            onClick={() => goTo(activeRef.current - 1)}
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2} />
          </ArrowButton>
          <ArrowButton
            label="Next studio"
            disabled={activeIndex === total - 1}
            onClick={() => goTo(activeRef.current + 1)}
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2} />
          </ArrowButton>
        </div>

        <span className="tabular text-xs font-medium text-ink-soft" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>

        <div className="relative mx-1 hidden h-[2px] flex-1 overflow-hidden rounded-full bg-ink/10 sm:block" aria-hidden="true">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-500 ease-out-soft"
            style={{ width: `${Math.max(8, progress)}%` }}
          />
        </div>

        <div className="ml-auto">{action}</div>
      </div>

      <p className="sr-only" aria-live="polite">
        Studio {activeIndex + 1} of {total}: {items[activeIndex]?.label}
      </p>
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink/10 bg-white/60 text-ink shadow-glass-soft transition-[transform,background-color,opacity] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-white disabled:cursor-not-allowed disabled:border-ink/5 disabled:bg-white/25 disabled:text-ink/25 disabled:shadow-none disabled:hover:translate-y-0"
    >
      {children}
    </button>
  );
}
