"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn } from "@/lib/utils";

export function AccountMenu() {
  const { user } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClickAway(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, []);

  if (!user) return null;

  async function signOutToGuest() {
    const users = await getUsers();
    const guest = users.find((u) => u.role === "visitor");
    if (guest) setCurrentUserId(guest.id);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  if (user.role === "visitor") {
    return (
      <Link
        href="/sign-in"
        className="flex items-center gap-1.5 rounded-[10px] border border-border-subtle px-3 py-1.5 text-xs font-display font-semibold text-text-primary hover:border-neon-lime hover:text-neon-lime"
      >
        <UserCircle2 className="h-4 w-4" />
        Sign in
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-[6px] border border-border-subtle bg-bg-surface px-2.5 py-1.5 text-sm text-text-primary hover:border-neon-lime/60"
      >
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
        ) : (
          <UserCircle2 className="h-5 w-5 text-text-muted" />
        )}
        <span className="hidden max-w-[120px] truncate font-semibold sm:inline">{user.name}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[80] w-60 overflow-hidden rounded-[12px] border border-border-subtle bg-bg-surface-raised shadow-xl">
          <div className="border-b border-border-subtle px-4 py-3">
            <p className="truncate text-sm font-semibold text-text-primary">{user.name}</p>
            <p className="truncate text-xs text-text-muted">{user.email}</p>
          </div>
          <div className="p-1.5">
            {user.role === "provider" && (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm text-text-primary hover:bg-bg-surface"
              >
                <LayoutDashboard className="h-4 w-4 text-neon-cyan" /> Dashboard
              </Link>
            )}
            {user.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm text-text-primary hover:bg-bg-surface"
              >
                <ShieldCheck className="h-4 w-4 text-neon-cyan" /> Admin console
              </Link>
            )}
            <Link
              href="/sign-in"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm text-text-primary hover:bg-bg-surface"
            >
              <UserCircle2 className="h-4 w-4 text-text-muted" /> Switch account
            </Link>
            <button
              onClick={signOutToGuest}
              className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-sm text-danger hover:bg-bg-surface"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
