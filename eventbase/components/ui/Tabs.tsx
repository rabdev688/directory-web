"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TabsProps {
  tabs: { id: string; label: string }[];
  defaultTab?: string;
  children: (activeTab: string) => React.ReactNode;
}

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

export function Tabs({ tabs, defaultTab, children }: TabsProps) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="mb-5 flex gap-1 border-b border-ink/10 pb-2">
        {tabs.map((tab) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={cn(
                "relative flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200 active:scale-[0.98]",
                selected ? "text-ink" : "text-ink-dim hover:text-ink"
              )}
            >
              {selected && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-full bg-ink/[0.06]"
                  transition={reduce ? { duration: 0 } : SPRING}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-[1] flex items-center gap-1.5">
                {selected && <span className="h-1 w-1 rounded-full bg-bronze" aria-hidden="true" />}
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
      {children(active)}
    </div>
  );
}
