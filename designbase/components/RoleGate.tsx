"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import type { Role } from "@/lib/types";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { roleLabel } from "@/lib/auth";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

function audience(allow: Role[]) {
  if (allow.includes("admin") && !allow.includes("provider")) return "the review team";
  if (allow.includes("provider")) return "studio accounts";
  return "signed-in accounts";
}

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useCurrentUser();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-8">
        <Skeleton className="mb-4 h-10 w-1/2 rounded-full" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(pathname);
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="glass-strong flex flex-col items-center gap-4 rounded-panel px-6 py-12 text-center sm:px-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Lock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl">Sign in to continue.</h1>
          <p className="max-w-sm text-sm text-ink-soft">
            This page is for {audience(allow)}. Sign in with your account, or create one in less than a minute.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Link href={`/signin?next=${next}`}>
              <Button variant="accent">Sign in</Button>
            </Link>
            <Link href={`/signup${allow.includes("provider") ? "?role=studio" : ""}`}>
              <Button variant="glass">Create an account</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allow.includes(user.role)) {
    const isAdminPage = allow.includes("admin");
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="glass-strong flex flex-col items-center gap-4 rounded-panel px-6 py-12 text-center sm:px-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Lock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl">
            {isAdminPage ? "This page is for the review team." : "This page is for studio accounts."}
          </h1>
          <p className="max-w-sm text-sm text-ink-soft">
            {isAdminPage
              ? "Only DesignBase reviewers can open the review queue."
              : "Sign in with a studio account to build and manage a portfolio page."}{" "}
            You are signed in as {user.name} ({roleLabel(user.role)}).
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {user.role === "admin" && <Link href="/admin"><Button variant="glass">Review queue</Button></Link>}
            {user.role === "provider" && <Link href="/dashboard"><Button variant="glass">Studio dashboard</Button></Link>}
            <Link href="/signin?next=/">
              <Button variant="accent">Sign in with another account</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
