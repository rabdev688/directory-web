"use client";

import { ShieldAlert } from "lucide-react";
import { useCurrentUser } from "@/lib/useCurrentUser";
import type { Role } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/Button";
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
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-bg-surface shadow-sm">
          <ShieldAlert className="h-5 w-5 text-ink-secondary" />
        </div>
        <p className="font-display mb-2 text-xl font-semibold">This area isn&apos;t available on your account.</p>
        <p className="mb-6 text-sm text-ink-secondary">
          Sign in with an account that has access to this workspace, or head back to the directory.
        </p>
        <div className="flex gap-2">
          <Button
            onClick={() => window.dispatchEvent(new CustomEvent("creatorbase:signin"))}
          >
            Switch account
          </Button>
          <ButtonLink href="/" variant="secondary">
            Back to home
          </ButtonLink>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
