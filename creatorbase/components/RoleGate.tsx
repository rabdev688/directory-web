"use client";

import Link from "next/link";
import { useCurrentUser } from "@/lib/useCurrentUser";
import type { Role } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useCurrentUser();

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <Skeleton className="mb-4 h-8 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user || !allow.includes(user.role)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-28 text-center">
        <p className="font-display mb-2 text-xl font-semibold">Not available for this role.</p>
        <p className="mb-6 text-sm text-ink-secondary">
          Switch to the right account using the viewer control in the corner to access this page.
        </p>
        <Link href="/">
          <Button variant="secondary">Back to home</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
