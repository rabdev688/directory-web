"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp, ChevronDown, SlidersHorizontal } from "lucide-react";
import type { Role, User } from "@/lib/types";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<Role, string> = {
  visitor: "Visitor",
  customer: "Customer",
  provider: "Provider",
  admin: "Editorial Review",
};

export function RoleSwitcher() {
  const { user } = useCurrentUser();
  const [users, setUsers] = useState<User[]>([]);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    getUsers().then(setUsers);
  }, []);

  if (!user) return null;

  function handlePick(u: User) {
    setCurrentUserId(u.id);
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="fixed bottom-4 left-4 z-[80] font-body text-sm">
      <div className="overflow-hidden border border-line-hairline bg-bg-surface/95 shadow-[0_8px_32px_rgba(46,37,33,0.1)] backdrop-blur-sm">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-2 px-3.5 py-2.5 text-ink-secondary hover:text-ink-primary"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-accent-clay" />
          <span className="eyebrow">Viewing as</span>
          <span className="font-medium text-ink-primary">{ROLE_LABEL[user.role]}</span>
          {open ? <ChevronDown className="ml-1 h-3 w-3" /> : <ChevronUp className="ml-1 h-3 w-3" />}
        </button>
        {open && (
          <div className="border-t border-line-hairline p-1">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handlePick(u)}
                className={cn(
                  "flex w-full items-center justify-between px-2.5 py-2 text-left text-xs hover:bg-surface-tint",
                  u.id === user.id ? "text-accent-clay" : "text-ink-secondary"
                )}
              >
                <span>{ROLE_LABEL[u.role]}</span>
                <span className="opacity-60">{u.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
