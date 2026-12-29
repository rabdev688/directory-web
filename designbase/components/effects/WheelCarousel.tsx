"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WheelItem {
  key: string;
  label: string;
  image: string;
  /** Small label above the studio name on the photo, e.g. the discipline. */
  eyebrow?: string;
  /** Secondary line under the studio name, e.g. the city. */
  meta?: string;
  description?: string;
  href: string;
}

interface WheelCarouselProps {
  items: WheelItem[];
  className?: string;
  label?: string;
}

function circDist(diff: number, count: number) {
  const m = ((diff % count) + count) % count;
  return m > count / 2 ? m - count : m;
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

/**
 * A ferris wheel of names next to a large photo. Drag, swipe, scroll sideways or use the arrow keys;
 * flicks coast and snap to a name, and the photo crossfades with it.
 */
export function WheelCarousel({ items, className, label = "Studio index" }: WheelCarouselProps) {
  const reduce = useReducedMotion();
  const n = items.length;
  const listId = useId();

  const [selected, setSelected] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const rot = useMotionValue(0);
  const targetRef = useRef(0);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const wheelTimer = useRef<number | null>(null);
  const dragRef = useRef({
    down: false,
    startY: 0,
    startRot: 0,
    lastY: 0,
    lastT: 0,
    velocity: 0,
    moved: 0,
    downIndex: null as number | null,
  });

  useMotionValueEvent(rot, "change", (v) => {
    if (n === 0) return;
    const idx = mod(Math.round(v), n);
    setSelected((prev) => (prev === idx ? prev : idx));
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setWidth((prev) => (Math.abs(prev - w) > 1 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(
    () => () => {
      animRef.current?.stop();
      if (wheelTimer.current) window.clearTimeout(wheelTimer.current);
    },
    []
  );

  const stopAnim = useCallback(() => {
    animRef.current?.stop();
    animRef.current = null;
  }, []);

  const animateTo = useCallback(
    (target: number) => {
      stopAnim();
      targetRef.current = target;
      if (reduce || n < 2) {
        rot.set(target);
        return;
      }
      animRef.current = animate(rot, target, { type: "spring", stiffness: 220, damping: 28, mass: 0.9 });
    },
    [n, reduce, rot, stopAnim]
  );

  /** Bring the item nearest (around the wheel) to the current target to the apex. */
  const goToIndex = useCallback(
    (index: number) => {
      if (n < 2) return;
      const base = targetRef.current;
      const d = circDist(index - mod(Math.round(base), n), n);
      animateTo(base + d);
    },
    [animateTo, n]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (n < 2) return;
      animateTo(Math.round(targetRef.current) + delta);
    },
    [animateTo, n]
  );

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (n < 2) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const optionEl = (e.target as HTMLElement).closest?.("[data-wheel-index]");
    const idxAttr = optionEl?.getAttribute("data-wheel-index");
    stopAnim();
    if (wheelTimer.current) window.clearTimeout(wheelTimer.current);
    targetRef.current = rot.get();
    const drag = dragRef.current;
    drag.down = true;
    drag.startY = e.clientY;
    drag.startRot = rot.get();
    drag.lastY = e.clientY;
    drag.lastT = performance.now();
    drag.velocity = 0;
    drag.moved = 0;
    drag.downIndex = idxAttr != null ? Number(idxAttr) : null;
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.down) return;
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.velocity = drag.velocity * 0.7 + ((e.clientY - drag.lastY) / dt) * 0.3;
    drag.lastY = e.clientY;
    drag.lastT = now;

    const delta = e.clientY - drag.startY;
    drag.moved = Math.max(drag.moved, Math.abs(delta));
    rot.set(drag.startRot - delta * 0.012);
    targetRef.current = rot.get();
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.down) return;
    drag.down = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }

    if (drag.moved < 6 && drag.downIndex != null) {
      goToIndex(drag.downIndex);
      return;
    }

    const base = rot.get();
    if (reduce || drag.moved < 6) {
      animateTo(Math.round(base));
      return;
    }
    const projected = base - drag.velocity * 0.012 * 170;
    const clamped = base + Math.max(-6, Math.min(6, Math.round(projected - base)));
    animateTo(Math.round(clamped));
  }

  function onWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (n < 2) return;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2) return;
    stopAnim();
    rot.set(rot.get() + e.deltaX * 0.012);
    targetRef.current = rot.get();
    if (wheelTimer.current) window.clearTimeout(wheelTimer.current);
    wheelTimer.current = window.setTimeout(() => {
      if (!dragRef.current.down) animateTo(Math.round(targetRef.current));
    }, 140);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (n < 2) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      stepBy(3);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      stepBy(-3);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToIndex(n - 1);
    }
  }

  if (n === 0) return null;
  const current = items[selected] ?? items[0];

  /* Geometry adapts to the measured stage width. */
  const W = width || 620;
  const compact = W < 480;
  const radius = Math.max(170, Math.min(330, W * 0.66));
  const spacing = compact ? 12.5 : 11.5;
  const visible = compact ? 5 : 6.5;
  const apexPct = compact ? 10 : 14;
  const fontSize = compact ? "clamp(1.05rem, 5.2vw, 1.4rem)" : "clamp(1.45rem, 2.3vw, 2.05rem)";

  return (
    <div className={cn("mx-auto grid w-full max-w-[1060px] gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-center lg:gap-10 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]", className)}>
      {/* Photo lockup */}
      <Link
        href={current.href}
        aria-label={`Open ${current.label}`}
        className="group relative block rounded-[30px] border border-white/12 bg-white/[0.06] p-2 shadow-glass-dark backdrop-blur-sm transition-colors duration-300 hover:border-white/25 focus-visible:outline-offset-4"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-white/[0.06] lg:aspect-[4/5]">
          <AnimatePresence initial={false}>
            <motion.div
              key={current.key}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0.01 } : { duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={current.image}
                alt={current.label}
                fill
                sizes="(min-width: 1024px) 340px, 92vw"
                draggable={false}
                className="select-none object-cover transition-transform duration-[1100ms] ease-out-soft group-hover:scale-[1.035]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                <div className="min-w-0">
                  {current.eyebrow && (
                    <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                      {current.eyebrow}
                    </span>
                  )}
                  <p className="mt-2 truncate font-display text-[clamp(1.35rem,2.1vw,1.7rem)] leading-[1.02] tracking-[-0.035em] text-white">
                    {current.label}
                  </p>
                  {current.meta && <p className="mt-1 truncate text-xs text-white/70">{current.meta}</p>}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-glass-soft transition-[transform,background-color] duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:bg-accent-soft">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Link>

      {/* Wheel + controls */}
      <div className="min-w-0">
        <div
          ref={stageRef}
          role="listbox"
          aria-label={label}
          aria-orientation="vertical"
          aria-activedescendant={`${listId}-opt-${selected}`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onWheel={onWheel}
          onKeyDown={onKeyDown}
          className={cn(
            "relative h-[320px] touch-none select-none overflow-hidden rounded-panel outline-none sm:h-[380px] lg:h-[470px]",
            dragging ? "cursor-grabbing" : "cursor-grab"
          )}
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
          }}
        >
          {/* Apex marker */}
          {n > 1 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 z-20 text-accent-lift"
              style={{ left: `${apexPct}%`, transform: "translate(calc(-100% - 14px), -50%)" }}
            >
              <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2.5} />
            </span>
          )}

          {items.map((item, index) => (
            <WheelLabel
              key={item.key}
              id={`${listId}-opt-${index}`}
              item={item}
              index={index}
              total={n}
              rot={rot}
              selected={selected === index}
              radius={radius}
              spacing={spacing}
              visible={visible}
              apexPct={apexPct}
              fontSize={fontSize}
            />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 px-1 sm:mt-4">
          <p className="text-xs text-white/50">
            <span className="hidden sm:inline">Drag, swipe, or use ↑ ↓</span>
            <span className="sm:hidden">Drag or tap a name</span>
          </p>
          <div className="flex items-center gap-1.5">
            <span className="tabular mr-1.5 rounded-full border border-white/12 bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-white/85">
              {String(selected + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => stepBy(-1)}
              disabled={n < 2}
              aria-label="Previous studio"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.07] text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-white/15 disabled:cursor-default disabled:opacity-40 disabled:hover:translate-y-0"
            >
              <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              disabled={n < 2}
              aria-label="Next studio"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.07] text-white transition-[transform,background-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-white/15 disabled:cursor-default disabled:opacity-40 disabled:hover:translate-y-0"
            >
              <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {current.label}
          {current.eyebrow ? `, ${current.eyebrow}` : ""}
          {current.meta ? `, ${current.meta}` : ""} — {selected + 1} of {n}
        </p>
      </div>
    </div>
  );
}

function WheelLabel({
  id,
  item,
  index,
  total,
  rot,
  selected,
  radius,
  spacing,
  visible,
  apexPct,
  fontSize,
}: {
  id: string;
  item: WheelItem;
  index: number;
  total: number;
  rot: MotionValue<number>;
  selected: boolean;
  radius: number;
  spacing: number;
  visible: number;
  apexPct: number;
  fontSize: string;
}) {
  const distOf = (r: number) => circDist(index - r, total);

  const x = useTransform(rot, (r) => {
    const a = (distOf(r) * spacing * Math.PI) / 180;
    return -radius * (1 - Math.cos(a));
  });
  const y = useTransform(rot, (r) => {
    const a = (distOf(r) * spacing * Math.PI) / 180;
    return radius * Math.sin(a);
  });
  const rotate = useTransform(rot, (r) => distOf(r) * spacing);
  const scale = useTransform(rot, (r) => 1 - Math.min(Math.abs(distOf(r)) * 0.04, 0.4));
  const opacity = useTransform(rot, (r) => {
    const norm = Math.min(Math.abs(distOf(r)) / visible, 1);
    return Math.max(0, Math.cos((norm * Math.PI) / 2));
  });
  const zIndex = useTransform(rot, (r) => Math.round(100 - Math.abs(distOf(r)) * 10));

  return (
    <motion.div
      id={id}
      role="option"
      aria-selected={selected}
      aria-label={item.label}
      data-wheel-index={index}
      style={{
        left: `${apexPct}%`,
        x,
        y,
        rotate,
        scale,
        opacity,
        zIndex,
        color: selected ? "#ffffff" : "rgba(255,255,255,0.42)",
      }}
      className="absolute top-0 flex h-full items-center will-change-transform"
    >
      <span
        className="block whitespace-nowrap font-display font-semibold leading-none tracking-[-0.03em]"
        style={{ fontSize }}
      >
        {item.label}
      </span>
    </motion.div>
  );
}
