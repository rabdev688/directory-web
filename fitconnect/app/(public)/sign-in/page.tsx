"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LayoutDashboard, ShieldCheck, UserCircle2, Users } from "lucide-react";
import type { Role, User } from "@/lib/types";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

const ROLE_META: Record<Role, { label: string; icon: typeof Users; description: string }> = {
  visitor: {
    label: "Guest",
    icon: UserCircle2,
    description: "Browse the directory without an account.",
  },
  customer: {
    label: "Customer",
    icon: Users,
    description: "Search trainers, message providers, and track enquiries.",
  },
  provider: {
    label: "Provider",
    icon: LayoutDashboard,
    description: "Manage your profile, pricing, and incoming leads.",
  },
  admin: {
    label: "Staff",
    icon: ShieldCheck,
    description: "Review pending profiles and oversee the platform.",
  },
};

export default function SignInPage() {
  const { user: activeUser } = useCurrentUser();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    getUsers().then((u) => {
      setUsers(u);
      setLoading(false);
    });
  }, []);

  function handleSelect(u: User) {
    setPendingId(u.id);
    setCurrentUserId(u.id);
    setTimeout(() => {
      router.push(u.role === "provider" ? "/dashboard" : u.role === "admin" ? "/admin" : "/directory");
      router.refresh();
    }, 350);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col items-center justify-center px-5 py-16 sm:px-8">
      <Link href="/" className="mb-8 flex items-center gap-2 font-display text-xl font-bold">
        <Image src="/logo.png" alt="FitConnect" width={32} height={32} className="rounded-[8px]" />
        FitConnect
      </Link>

      <div className="w-full text-center">
        <h1 className="font-display text-2xl font-bold text-text-primary sm:text-3xl">
          Sign in to your account
        </h1>
        <p className="mt-2 text-sm text-text-muted">Pick an account to continue.</p>
      </div>

      <div className="mt-8 w-full space-y-3">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[72px] w-full rounded-[12px]" />)}

        {!loading &&
          users.map((u) => {
            const meta = ROLE_META[u.role];
            const Icon = meta.icon;
            const isActive = activeUser?.id === u.id;
            const isPending = pendingId === u.id;
            return (
              <button key={u.id} onClick={() => handleSelect(u)} className="block w-full text-left" disabled={!!pendingId}>
                <Card
                  hoverGlow={!pendingId}
                  className={cn(
                    "flex items-center gap-4 px-4 py-3.5 transition-opacity",
                    isPending && "opacity-70",
                    pendingId && !isPending && "opacity-40"
                  )}
                >
                  {u.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={u.avatarUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg-surface-raised">
                      <Icon className="h-5 w-5 text-neon-cyan" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-text-primary">{u.name}</p>
                    <p className="truncate text-xs text-text-muted">{u.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-border-subtle px-2.5 py-1 font-stat text-[10px] uppercase tracking-wider text-text-muted">
                    {isActive ? "Current" : meta.label}
                  </span>
                </Card>
              </button>
            );
          })}
      </div>

      <p className="mt-8 max-w-sm text-center text-xs text-text-muted">
        New here?{" "}
        <Link href="/directory" className="font-semibold text-neon-lime hover:underline">
          Browse the directory
        </Link>{" "}
        as a guest, or select the Customer or Provider account above to explore those roles.
      </p>
    </div>
  );
}
