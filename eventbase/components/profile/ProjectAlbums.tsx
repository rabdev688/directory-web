"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { PastEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AlbumState {
  eventIndex: number;
  imageIndex: number;
}

export function ProjectAlbums({ events }: { events: PastEvent[] }) {
  const [open, setOpen] = useState<AlbumState | null>(null);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => setOpen(null), []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setOpen((current) => {
        if (!current) return current;
        const total = events[current.eventIndex].images.length;
        return { ...current, imageIndex: (current.imageIndex + dir + total) % total };
      });
    },
    [events]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close, step]);

  if (events.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-ink-dim">
        No case studies on file yet — this supplier is new to EventBase.
      </p>
    );
  }

  const activeEvent = open ? events[open.eventIndex] : null;
  const activeImage = open && activeEvent ? activeEvent.images[open.imageIndex] : null;
  const totalImages = activeEvent ? activeEvent.images.length : 0;

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {events.map((ev, eventIndex) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => setOpen({ eventIndex, imageIndex: 0 })}
            className="group cursor-pointer overflow-hidden rounded-[22px] border border-ink/10 bg-surface text-left transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_24px_46px_-34px_rgba(48,34,18,0.5)]"
          >
            <div className="media-frame relative aspect-[16/10] w-full">
              <Image
                src={ev.images[0]}
                alt={`${ev.title} — ${ev.location}, ${ev.year}`}
                fill
                sizes="(min-width: 640px) 45vw, 100vw"
                className="object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="eyebrow tabular text-signal-ink/70">
                  {ev.year} · {ev.location}
                  {ev.headcount ? ` · ${ev.headcount} guests` : ""}
                </p>
                <h3 className="mt-1.5 font-display text-2xl leading-tight tracking-[-0.02em] text-signal-ink">
                  {ev.title}
                </h3>
              </div>
              <span className="absolute right-4 top-4 inline-flex h-8 items-center gap-1.5 rounded-full border border-white/25 bg-ink/35 px-3 font-mono text-[10px] text-signal-ink backdrop-blur-md">
                <Images className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                {ev.images.length}
                <span className="sr-only">images in album</span>
              </span>
            </div>
            <div className="flex items-start justify-between gap-4 px-5 py-4">
              <p className="text-[13px] leading-relaxed text-ink-dim">{ev.summary}</p>
            </div>
          </button>
        ))}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && activeEvent && activeImage && (
              <motion.div
                className="fixed inset-0 z-[95] flex items-center justify-center bg-[#15100c]/70 p-3 backdrop-blur-sm sm:p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.25 }}
                onClick={close}
                role="dialog"
                aria-modal="true"
                aria-label={`${activeEvent.title} — photo album`}
              >
                <motion.div
                  className="veil-strong relative flex max-h-[94svh] w-full max-w-5xl flex-col overflow-hidden rounded-panel"
                  initial={reduce ? false : { opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-3.5 sm:px-6">
                    <div className="min-w-0">
                      <p className="eyebrow tabular">
                        Album {String(open.eventIndex + 1).padStart(2, "0")} · {activeEvent.year}
                      </p>
                      <h3 className="mt-1 truncate font-display text-xl leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
                        {activeEvent.title}
                      </h3>
                    </div>
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={close}
                      aria-label="Close album"
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/12 text-ink transition-[background-color,border-color,color,transform] duration-200 hover:border-ink hover:bg-ink hover:text-signal-ink active:scale-95"
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>

                  <div
                    className="relative h-[44svh] w-full shrink-0 overflow-hidden bg-surface-2 sm:h-[54svh]"
                    onTouchStart={(e) => {
                      touchX.current = e.touches[0].clientX;
                    }}
                    onTouchEnd={(e) => {
                      if (touchX.current === null) return;
                      const dx = e.changedTouches[0].clientX - touchX.current;
                      touchX.current = null;
                      if (Math.abs(dx) > 44) step(dx < 0 ? 1 : -1);
                    }}
                  >
                    <AnimatePresence initial={false}>
                      <motion.div
                        key={`${open.eventIndex}-${open.imageIndex}`}
                        className="absolute inset-0"
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                        transition={{ duration: reduce ? 0.01 : 0.4 }}
                      >
                        <Image
                          src={activeImage}
                          alt={`${activeEvent.title}, ${activeEvent.location} — photo ${open.imageIndex + 1} of ${totalImages}`}
                          fill
                          sizes="(min-width: 1024px) 1024px, 100vw"
                          className="object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>

                    {totalImages > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => step(-1)}
                          aria-label="Previous photo"
                          className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-surface/85 text-ink shadow-[0_10px_24px_-14px_rgba(20,12,4,0.5)] backdrop-blur-md transition-[background-color,color,border-color,transform] duration-200 hover:border-ink hover:bg-ink hover:text-signal-ink active:scale-95"
                        >
                          <ChevronLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => step(1)}
                          aria-label="Next photo"
                          className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-surface/85 text-ink shadow-[0_10px_24px_-14px_rgba(20,12,4,0.5)] backdrop-blur-md transition-[background-color,color,border-color,transform] duration-200 hover:border-ink hover:bg-ink hover:text-signal-ink active:scale-95"
                        >
                          <ChevronRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <span className="tabular absolute bottom-3 right-4 z-10 inline-flex h-8 items-center rounded-full border border-white/40 bg-surface/85 px-3 font-mono text-[11px] text-ink backdrop-blur-md">
                          {open.imageIndex + 1} / {totalImages}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="max-w-2xl">
                        <p className="eyebrow tabular">
                          {activeEvent.location}
                          {activeEvent.headcount ? ` · ${activeEvent.headcount} guests` : ""}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink-dim">{activeEvent.summary}</p>
                      </div>
                      {totalImages > 1 && (
                        <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto pb-1">
                          {activeEvent.images.map((src, i) => (
                            <button
                              key={`${src}-${i}`}
                              type="button"
                              onClick={() => setOpen({ ...open, imageIndex: i })}
                              aria-label={`Show photo ${i + 1}`}
                              aria-current={i === open.imageIndex}
                              className={cn(
                                "relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-[10px] border transition-[border-color,opacity] duration-200",
                                i === open.imageIndex
                                  ? "border-bronze opacity-100"
                                  : "border-ink/10 opacity-60 hover:opacity-100"
                              )}
                            >
                              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
