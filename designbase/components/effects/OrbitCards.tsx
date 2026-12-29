"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface OrbitItem {
  key: string;
  image: string;
  label: string;
  href?: string;
}

interface OrbitCardsProps {
  items: OrbitItem[];
  center?: React.ReactNode;
  className?: string;
  /** Degrees per millisecond. */
  speed?: number;
}

/** Cards that orbit slowly around a centre piece. Pauses on hover/focus; static with reduced motion. */
export function OrbitCards({ items, center, className, speed = 0.007 }: OrbitCardsProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 420, h: 396 });
  const rotation = useMotionValue(0);
  const paused = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduce || paused.current) return;
    rotation.set((rotation.get() + delta * speed) % 3600);
  });

  const rx = size.w * (size.w < 380 ? 0.34 : 0.365);
  const ry = size.h * 0.305;
  const cardW = size.w < 380 ? 72 : 92;

  return (
    <div
      ref={ref}
      onPointerEnter={() => {
        paused.current = true;
      }}
      onPointerLeave={() => {
        paused.current = false;
      }}
      onFocusCapture={() => {
        paused.current = true;
      }}
      onBlurCapture={() => {
        paused.current = false;
      }}
      className={cn("relative mx-auto aspect-[1/0.94] w-full max-w-[460px]", className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[15%] rounded-full border border-dashed border-white/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[48%] w-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 blur-2xl"
      />

      {items.map((item, i) => (
        <OrbitCard
          key={item.key}
          item={item}
          index={i}
          total={items.length}
          rotation={rotation}
          rx={rx}
          ry={ry}
          cardW={cardW}
        />
      ))}

      {center && (
        <div className="absolute inset-0 z-30 flex items-center justify-center">
          <div className="w-[max(44%,160px)]">{center}</div>
        </div>
      )}
    </div>
  );
}

function OrbitCard({
  item,
  index,
  total,
  rotation,
  rx,
  ry,
  cardW,
}: {
  item: OrbitItem;
  index: number;
  total: number;
  rotation: MotionValue<number>;
  rx: number;
  ry: number;
  cardW: number;
}) {
  const radians = (r: number) => ((r + (index * 360) / total) * Math.PI) / 180;

  const x = useTransform(rotation, (r) => Math.cos(radians(r)) * rx);
  const y = useTransform(rotation, (r) => Math.sin(radians(r)) * ry);
  const depth = useTransform(rotation, (r) => (Math.sin(radians(r)) + 1) / 2);
  const scale = useTransform(depth, [0, 1], [0.8, 1.08]);
  const opacity = useTransform(depth, [0, 0.25, 1], [0.5, 0.88, 1]);
  const zIndex = useTransform(depth, (d) => Math.round(d * 20));

  const card = (
    <div className="glass-strong w-full rounded-[18px] p-1.5 shadow-glass-soft">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[13px] bg-stage-deep">
        <Image src={item.image} alt={item.label} fill sizes="120px" className="object-cover" />
      </div>
      <p className="truncate px-1 pb-0.5 pt-1.5 text-center text-[10px] font-medium leading-tight text-ink">
        {item.label}
      </p>
    </div>
  );

  return (
    <motion.div
      style={{ x, y, scale, opacity, zIndex }}
      className="absolute left-1/2 top-1/2 h-0 w-0"
    >
      <div style={{ width: cardW }} className="-translate-x-1/2 -translate-y-1/2">
        {item.href ? (
          <Link
            href={item.href}
            aria-label={`Open ${item.label}`}
            className="block rounded-[18px] focus-visible:outline-offset-4"
          >
            {card}
          </Link>
        ) : (
          card
        )}
      </div>
    </motion.div>
  );
}
