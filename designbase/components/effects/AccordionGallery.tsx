"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionGalleryItem {
  src: string;
  label: string;
  caption?: string;
}

interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  /** Called when the already-open panel is clicked. */
  onOpen?: (index: number) => void;
  className?: string;
}

/** Image panels in a row. One panel opens wide; hover, click or keyboard focus switches it. */
export function AccordionGallery({ items, onOpen, className }: AccordionGalleryProps) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const duration = reduce ? 0 : 0.55;

  if (items.length === 0) return null;

  return (
    <div
      className={cn("flex gap-2 sm:gap-3", className)}
      role="group"
      aria-label="Photo gallery"
    >
      {items.map((item, i) => {
        const isActive = i === active;
        return (
          <motion.button
            key={`${item.src}-${i}`}
            type="button"
            onClick={() => {
              if (isActive) onOpen?.(i);
              else setActive(i);
            }}
            onMouseEnter={() => {
              if (!reduce) setActive(i);
            }}
            onFocus={() => setActive(i)}
            aria-expanded={isActive}
            aria-label={isActive && onOpen ? `Open image: ${item.label}` : `Expand image: ${item.label}`}
            initial={false}
            animate={{ flexGrow: isActive ? 3.4 : 1 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            style={{ flexBasis: 0, minWidth: 0 }}
            className="group relative h-full cursor-pointer overflow-hidden rounded-tile bg-stage-deep text-left focus-visible:outline-offset-4"
          >
            <Image
              src={item.src}
              alt={item.label}
              fill
              sizes={isActive ? "(min-width: 640px) 45vw, 72vw" : "16vw"}
              className={cn(
                "object-cover transition-[transform,filter] duration-700 ease-out-soft",
                isActive ? "scale-100" : "scale-105 brightness-[.7] saturate-[.85]"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/5 to-transparent transition-opacity duration-500",
                isActive ? "opacity-100" : "opacity-45"
              )}
            />

            <span className="tabular absolute left-3 top-3 rounded-full bg-ink/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              {String(i + 1).padStart(2, "0")}
            </span>

            {isActive && (
              <span className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-4 sm:bottom-4">
                <motion.span
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-white"
                >
                  <span className="block font-display text-[clamp(1.25rem,2.2vw,2rem)] leading-[1.02]">
                    {item.label}
                  </span>
                  {item.caption && (
                    <span className="mt-1 line-clamp-2 block max-w-[38ch] text-xs leading-relaxed text-white/80 sm:text-sm">
                      {item.caption}
                    </span>
                  )}
                  {onOpen && (
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-xs font-medium text-ink">
                      Open image
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  )}
                </motion.span>
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
