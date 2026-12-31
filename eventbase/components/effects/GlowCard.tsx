"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

type GlowTag = "div" | "article" | "section" | "li";

/**
 * Adds a cursor-tracking border glow (CSS variables --mx / --my).
 * One rAF-throttled style write; no React state, no layout reads on paint.
 */
export function GlowCard({
  className,
  children,
  as = "div",
}: {
  className?: string;
  children: React.ReactNode;
  as?: GlowTag;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const frame = useRef<number | null>(null);
  const point = useRef<{ x: number; y: number } | null>(null);

  function handleMove(e: React.PointerEvent<HTMLElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    point.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (frame.current !== null) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = null;
      const el = ref.current;
      const p = point.current;
      if (!el || !p) return;
      el.style.setProperty("--mx", `${p.x}px`);
      el.style.setProperty("--my", `${p.y}px`);
    });
  }

  const Tag = as as "div";

  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} onPointerMove={handleMove} className={cn("glow", className)}>
      {children}
    </Tag>
  );
}
