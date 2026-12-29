"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

interface MorphDialogProps {
  open: boolean;
  /** Must match a layoutId on the source card so the dialog morphs out of it. */
  layoutId: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Dialog that grows out of the card it belongs to (shared layout animation). */
export function MorphDialog({ open, layoutId, title, onClose, children }: MorphDialogProps) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/40 p-3 backdrop-blur-md sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.22 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            layoutId={reduce ? undefined : layoutId}
            initial={reduce ? { opacity: 0, scale: 0.97 } : false}
            animate={reduce ? { opacity: 1, scale: 1 } : undefined}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={
              reduce
                ? { duration: 0.01 }
                : { layout: { type: "spring", stiffness: 260, damping: 28 }, opacity: { duration: 0.2 } }
            }
            className="glass-strong relative max-h-[92svh] w-full max-w-xl overflow-y-auto rounded-panel p-3 shadow-glass sm:p-4"
          >
            {children}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick look"
              className="glass-chip absolute right-5 top-5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-white"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
