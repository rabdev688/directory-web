"use client";

import Link from "next/link";
import type { Role } from "@/lib/types";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useCurrentUser();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 sm:px-10">
        <Skeleton className="h-10 w-1/2 mb-4" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user || !allow.includes(user.role)) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-28 text-center sm:px-10">
        <h1 className="font-display text-2xl">This page isn&apos;t available for your current role.</h1>
        <p className="text-sm text-ink-secondary">
          Switch the viewing role in the corner to see this page as a {allow.join(" or ")}.
        </p>
        <Link href="/">
          <Button variant="text">Back to home</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
