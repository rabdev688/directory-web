"use client";

import { useState } from "react";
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
      <div className="flex gap-8 border-b border-line-hairline">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={cn(
              "relative shrink-0 pb-3 text-sm transition-colors",
              active === tab.id ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
            )}
          >
            {tab.label}
            {active === tab.id && <span className="absolute inset-x-0 -bottom-px h-px bg-accent-clay" />}
          </button>
        ))}
      </div>
      <div className="pt-8">{children(active)}</div>
    </div>
  );
}
