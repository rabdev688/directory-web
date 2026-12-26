"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getSession } from "@/lib/storage";
import type { Role } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

const isProd = process.env.NODE_ENV === "production";

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const noSession = isProd && !getSession();

  useEffect(() => {
    if (loading || !noSession) return;
    router.replace(`/login?from=${encodeURIComponent(pathname)}`);
  }, [loading, noSession, pathname, router]);

  if (loading || noSession) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <Skeleton className="mb-4 h-10 w-1/3" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!user || !allow.includes(user.role)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-28 text-center">
        <p className="mb-2 font-display text-2xl font-medium">This page isn&apos;t for this view just yet.</p>
        <p className="mb-6 text-sm text-ink-secondary">
          {isProd
            ? "This account doesn't have access to this area."
            : "Switch accounts using the control in the corner to see this page."}
        </p>
        <Link href="/">
          <Button variant="secondary">Back to home</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
