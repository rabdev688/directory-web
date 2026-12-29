"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TabsProps {
  tabs: { id: string; label: string }[];
  defaultTab?: string;
  children: (activeTab: string) => React.ReactNode;
}

export function Tabs({ tabs, defaultTab, children }: TabsProps) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);
  const reduce = useReducedMotion();

  return (
    <div>
      <div
        role="tablist"
        className="glass-chip inline-flex max-w-full items-center gap-1 overflow-x-auto p-1"
      >
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setActive(tab.id)}
              className={cn(
                "relative shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm transition-colors duration-300",
                isActive ? "text-white" : "text-ink-soft hover:text-ink"
              )}
            >
              {isActive &&
                (reduce ? (
                  <span className="absolute inset-0 rounded-full bg-ink" aria-hidden="true" />
                ) : (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                  />
                ))}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
      <div className="pt-7">{children(active)}</div>
    </div>
  );
}
