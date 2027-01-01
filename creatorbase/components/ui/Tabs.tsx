"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TabsProps {
  tabs: { id: string; label: string }[];
  defaultTab?: string;
  children: (activeTab: string) => React.ReactNode;
}

export function Tabs({ tabs, defaultTab, children }: TabsProps) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);
  return (
    <div>
      <div className="mb-7 flex gap-1 overflow-x-auto border-b border-border-subtle">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={cn(
              "relative shrink-0 px-4 py-3 text-sm font-medium transition-colors",
              active === tab.id ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
            )}
          >
            {tab.label}
            {active === tab.id && (
              <motion.span
                layoutId="tab-indicator"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-ink-primary"
              />
            )}
          </button>
        ))}
      </div>
      {children(active)}
    </div>
  );
}
