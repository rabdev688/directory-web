"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";

const ACTIVITY_MESSAGES = [
  { title: "Amara & Jordan", detail: "just booked The Wildflower Barn" },
  { title: "New enquiry", detail: "sent to Lantern & Lace Events" },
  { title: "Priya & Dev", detail: "matched with their photographer" },
  { title: "Maya & Theo", detail: "just booked Harborlight Estate" },
];

export function ActivityCard({ className }: { className?: string }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setIdx((i) => (i + 1) % ACTIVITY_MESSAGES.length), 3400);
    return () => clearInterval(interval);
  }, []);

  const item = ACTIVITY_MESSAGES[idx];

  return (
    <div className={className}>
      <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-[0_20px_50px_rgba(46,37,33,0.25)] backdrop-blur">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-blush-tint text-champagne-accent">
          <Heart className="h-4 w-4 fill-champagne-accent" />
        </span>
        <div className="min-w-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <p className="truncate text-sm font-medium text-ink-primary">{item.title}</p>
              <p className="truncate text-xs text-ink-secondary">{item.detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
