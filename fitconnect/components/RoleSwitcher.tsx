"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp, ChevronDown, Settings2 } from "lucide-react";
import type { Role, User } from "@/lib/types";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<Role, string> = {
  visitor: "Visitor",
  customer: "Customer",
  provider: "Provider",
  admin: "Staff / Admin",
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
      <div className="overflow-hidden rounded-[12px] border border-border-subtle bg-bg-surface-raised/95 shadow-xl backdrop-blur-sm">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-2 px-3 py-2 text-text-muted hover:text-text-primary"
        >
          <Settings2 className="h-4 w-4 text-neon-cyan" />
          <span className="font-stat text-xs uppercase tracking-wider">Demo role:</span>
          <span className="font-semibold text-text-primary">{ROLE_LABEL[user.role]}</span>
          {open ? <ChevronDown className="ml-1 h-3.5 w-3.5" /> : <ChevronUp className="ml-1 h-3.5 w-3.5" />}
        </button>
        {open && (
          <div className="border-t border-border-subtle p-1.5">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handlePick(u)}
                className={cn(
                  "flex w-full items-center justify-between rounded-[6px] px-2.5 py-2 text-left text-xs hover:bg-bg-surface",
                  u.id === user.id ? "text-neon-lime" : "text-text-muted"
                )}
              >
                <span>{ROLE_LABEL[u.role]}</span>
                <span className="font-stat text-[10px] opacity-60">{u.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
