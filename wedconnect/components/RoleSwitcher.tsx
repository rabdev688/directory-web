"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLE_LABELS: Record<User["role"], string> = {
  visitor: "Visitor",
  customer: "Couple",
  provider: "Vendor",
  admin: "Review Team",
};

export function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const { user } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    getUsers().then(setUsers);
  }, []);

  function handleSelect(id: string) {
    setCurrentUserId(id);
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="sticky top-0 z-50 flex h-8 items-center justify-center bg-ink-primary px-4 font-sans text-xs text-white/80">
      <span className="hidden sm:inline">Dev tool —&nbsp;</span>
      <span>viewing as</span>
      <div className="relative ml-1.5">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-medium text-white hover:bg-white/15"
        >
          {user ? ROLE_LABELS[user.role] : "…"}
          <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
        </button>
        {open && (
          <div className="absolute left-1/2 top-full z-50 mt-2 w-56 -translate-x-1/2 rounded-2xl border border-champagne-accent/20 bg-bg-surface p-1.5 text-left shadow-xl">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleSelect(u.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-blush-tint",
                  user?.id === u.id ? "text-champagne-accent" : "text-ink-primary",
                )}
              >
                <span className="font-medium">{ROLE_LABELS[u.role]}</span>
                <span className="text-xs text-ink-secondary">{u.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
