"use client";

import { useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

interface LightboxProps {
  open: boolean;
  images: string[];
  index: number;
  title: string;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export function Lightbox({ open, images, index, title, onClose, onIndexChange }: LightboxProps) {
  const reduce = useReducedMotion();

  const go = useCallback(
    (direction: number) => {
      if (images.length < 2) return;
      onIndexChange((index + direction + images.length) % images.length);
    },
    [images.length, index, onIndexChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose, go]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && images.length > 0 && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — image viewer`}
          className="on-dark fixed inset-0 z-[95] flex flex-col bg-ink/65 p-3 text-white backdrop-blur-2xl sm:p-5"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
          transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 260, damping: 28 }}
        >
          <div className="glass-dark mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2.5 sm:px-5">
            <p className="min-w-0 truncate text-sm font-medium text-white/85">
              {title}
              <span className="tabular ml-2 text-white/50">
                {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            </p>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close image viewer"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors duration-300 hover:bg-white hover:text-ink"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                className="relative h-full max-h-[74svh] w-full max-w-6xl"
                initial={reduce ? false : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 220, damping: 26 }}
              >
                <Image
                  src={images[index]}
                  alt={`${title} — image ${index + 1} of ${images.length}`}
                  fill
                  sizes="92vw"
                  className="rounded-tile object-contain"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="glass-dark mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-full px-3 py-2 sm:px-4">
            <p className="meta hidden pl-2 text-white/55 sm:block">Arrow keys to move — Esc to close</p>
            <div className="ml-auto flex items-center gap-2">
              {images.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous image"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 transition-colors duration-300 hover:bg-white hover:text-ink"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next image"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 transition-colors duration-300 hover:bg-white hover:text-ink"
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </>
              ) : (
                <span className="tabular px-3 py-2 text-xs font-medium text-white/60">1 image</span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
