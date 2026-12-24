"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp, PawPrint } from "lucide-react";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLE_LABELS: Record<User["role"], string> = {
  visitor: "Visitor",
  customer: "Pet Owner",
  provider: "Provider",
  admin: "Care Team",
};

export function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const { user } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    getUsers().then(setUsers);
  }, [open]);

  function handleSelect(id: string) {
    setCurrentUserId(id);
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 font-sans text-sm">
      {open && (
        <div className="mb-2 w-64 rounded-[20px] bg-bg-surface p-1.5 shadow-[0_12px_32px_rgba(59,46,42,0.18)]">
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => handleSelect(u.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left hover:bg-sand-surface",
                user?.id === u.id && "text-coral-primary"
              )}
            >
              <span className="font-semibold">{ROLE_LABELS[u.role]}</span>
              <span className="text-xs text-ink-secondary">{u.name}</span>
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-ink-primary px-4 py-2.5 text-white shadow-[0_8px_24px_rgba(59,46,42,0.25)]"
      >
        <PawPrint className="h-3.5 w-3.5 text-coral-primary" />
        <span className="text-white/60">Viewing as</span>
        <span className="font-semibold">{user ? ROLE_LABELS[user.role] : "…"}</span>
        <ChevronUp className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
    </div>
  );
}
