"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

export interface ShufflingPhoto {
  src: string;
  alt: string;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface ShufflingImageProps {
  photos: ShufflingPhoto[];
  className?: string;
  priority?: boolean;
  intervalMs?: number;
  children?: React.ReactNode;
}

export function ShufflingImage({ photos, className, priority, intervalMs = 5000, children }: ShufflingImageProps) {
  const [order] = useState(() => shuffle(photos));
  const [index, setIndex] = useState(0);
  const [jitter] = useState(() => Math.random() * 1500);

  useEffect(() => {
    if (order.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setInterval> | null = null;

    function start() {
      timer = setInterval(() => {
        setIndex((i) => (i + 1) % order.length);
      }, intervalMs + jitter);
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function handleVisibility() {
      if (document.hidden) stop();
      else start();
    }

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [order.length, intervalMs, jitter]);

  const current = order[index];

  return (
    <>
      <AnimatePresence initial={false}>
        <motion.div
          key={current.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <Image src={current.src} alt={current.alt} fill priority={priority} className={className} />
        </motion.div>
      </AnimatePresence>
      {children}
    </>
  );
}
