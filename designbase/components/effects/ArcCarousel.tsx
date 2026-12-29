"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ArcItem {
  key: string;
  image: string;
  label: string;
  meta?: string;
  href: string;
}

function offsetOf(i: number, active: number, n: number) {
  let offset = i - active;
  if (offset > n / 2) offset -= n;
  if (offset < -n / 2) offset += n;
  return offset;
}

/** A draggable carousel where the side cards curve down along an arc. */
export function ArcCarousel({
  items,
  className,
  label = "Studios",
}: {
  items: ArcItem[];
  className?: string;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const n = items.length;
  const [active, setActive] = useState(0);
  const dragged = useRef(false);

  const step = useCallback(
    (d: number) => {
      setActive((a) => (a + d + n) % n);
    },
    [n]
  );

  if (n === 0) return null;

  return (
    <div className={cn("relative", className)}>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={(e) => {
          if (n < 2) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
            dragged.current = false;
          }
        }}
        className="relative h-[310px] touch-pan-y select-none overflow-hidden focus-visible:outline-offset-4 sm:h-[370px]"
      >
        {items.map((item, i) => {
          const off = offsetOf(i, active, n);
          const isActive = off === 0;
          const hidden = Math.abs(off) > 2;
          const dist = Math.min(Math.abs(off), 2);
          return (
            <motion.div
              key={item.key}
              initial={false}
              animate={{
                x: `${off * 60}%`,
                y: off * off * 24,
                rotate: off * 4,
                scale: 1 - dist * 0.11,
                opacity: hidden ? 0 : 1 - dist * 0.22,
              }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 27, mass: 0.9 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ zIndex: 20 - Math.abs(off) }}
            >
              <motion.div
                drag={reduce || n < 2 ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.16}
                onDragStart={() => {
                  dragged.current = false;
                }}
                onDrag={(_, info) => {
                  if (Math.abs(info.offset.x) > 6) dragged.current = true;
                }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) step(1);
                  else if (info.offset.x > 60) step(-1);
                }}
                className={cn("w-[min(70vw,260px)]", isActive ? "pointer-events-auto cursor-grab active:cursor-grabbing" : "pointer-events-none")}
              >
                <Link
                  href={item.href}
                  tabIndex={isActive ? 0 : -1}
                  aria-hidden={!isActive}
                  className="glass-strong group block rounded-card p-2.5 shadow-glass focus-visible:outline-offset-4"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-tile bg-stage-deep">
                    <Image
                      src={item.image}
                      alt={`${item.label}${item.meta ? ` — ${item.meta}` : ""}`}
                      fill
                      sizes="(min-width: 640px) 260px, 70vw"
                      className="object-cover transition-transform duration-[900ms] ease-out-soft group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden="true"
                      className="glass-chip absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full text-ink"
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </div>
                  <div className="px-1.5 pb-1 pt-3">
                    <p className="meta truncate">{item.meta}</p>
                    <h3 className="mt-0.5 truncate font-display text-[17px] leading-tight">{item.label}</h3>
                  </div>
                </Link>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {n > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous studio"
            className="glass-chip flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink transition-transform duration-300 ease-out-soft hover:-translate-y-0.5"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <span className="glass-chip tabular px-3.5 py-2 text-xs font-medium text-ink">
            {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next studio"
            className="glass-chip flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink transition-transform duration-300 ease-out-soft hover:-translate-y-0.5"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  );
}
