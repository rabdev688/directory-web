"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

export function StickyCTA() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const fromBottom = document.documentElement.scrollHeight - window.innerHeight - y;
    setVisible(y > window.innerHeight && fromBottom > 500);
  });

  return (
    <AnimatePresence>
      {visible && !dismissed && (
        <motion.aside
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-bg-base/90 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold">Ready to train?</p>
              <p className="hidden text-sm text-text-muted sm:block">Compare coaches by goal, price and reply time.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setDismissed(true)}
                aria-label="Dismiss"
                className="cursor-pointer rounded-full p-2.5 text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
              <Link
                href="/directory"
                className="rounded-[10px] bg-neon-lime px-5 py-2.5 font-display text-sm font-semibold text-bg-base hover:brightness-110"
              >
                Find your trainer
              </Link>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
