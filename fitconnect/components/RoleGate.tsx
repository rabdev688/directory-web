"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import type { Role } from "@/lib/types";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useCurrentUser();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <Skeleton className="h-10 w-1/2 mb-4" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user || !allow.includes(user.role)) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-5 py-24 text-center sm:px-8">
        <ShieldAlert className="h-10 w-10 text-neon-magenta" />
        <h1 className="font-display text-2xl font-bold">This area&apos;s locked for your current role.</h1>
        <p className="text-sm text-text-muted">
          Sign in with an account that has {allow.join(" or ")} access to view this page.
        </p>
        <div className="flex gap-3">
          <Link href="/sign-in">
            <Button variant="primary">Sign in</Button>
          </Link>
          <Link href="/">
            <Button variant="secondary">Back to home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
