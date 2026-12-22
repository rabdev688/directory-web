"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp } from "lucide-react";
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
    <div className="fixed bottom-4 left-4 z-50 font-sans text-sm">
      {open && (
        <div className="mb-2 w-64 rounded-2xl border border-champagne-accent/20 bg-bg-surface p-1.5 shadow-xl">
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => handleSelect(u.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-blush-tint",
                user?.id === u.id && "text-champagne-accent"
              )}
            >
              <span className="font-medium">{ROLE_LABELS[u.role]}</span>
              <span className="text-xs text-ink-secondary">{u.name}</span>
            </button>
          ))}
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full bg-ink-primary px-4 py-2.5 text-white shadow-xl">
        <span className="text-white/60">Viewing as</span>
        <span className="font-medium">{user ? ROLE_LABELS[user.role] : "…"}</span>
        <ChevronUp className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
    </div>
  );
}
