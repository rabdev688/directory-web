"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LockKeyhole, LogIn, UserRound } from "lucide-react";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { signOut } from "@/lib/storage";
import type { Role } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function RoleGate({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { user, loading } = useCurrentUser();
  const pathname = usePathname();
  const router = useRouter();

  if (loading) {
    return (
      <div className="wrap max-w-3xl pb-24 pt-32">
        <Skeleton className="mb-4 h-4 w-28" />
        <Skeleton className="mb-3 h-12 w-2/3" />
        <Skeleton className="h-52 w-full rounded-panel" />
      </div>
    );
  }

  const isAdminPage = allow.includes("admin");
  const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : "";

  if (!user) {
    return (
      <div className="wrap flex justify-center pb-28 pt-32 sm:pt-40">
        <div className="veil-strong w-full max-w-xl rounded-panel px-6 py-12 text-center sm:px-10">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-ink/14 text-ink-dim">
            <LockKeyhole className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="eyebrow mb-3">Private workspace</p>
          <h1 className="font-display text-[30px] font-medium leading-[1.02] tracking-[-0.015em] sm:text-[36px]">
            {isAdminPage ? "Sign in to the review room." : "Sign in to your supplier studio."}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-dim">
            {isAdminPage
              ? "The review queue is open to the EventBase review team."
              : "Manage your listing, availability and incoming quote requests."}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href={`/login${nextParam}`}>
              <Button variant="primary">
                <LogIn className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
                Log in
              </Button>
            </Link>
            {isAdminPage ? (
              <Link href="/">
                <Button variant="secondary">Back to home</Button>
              </Link>
            ) : (
              <Link href={`/signup?role=supplier${nextParam ? `&next=${encodeURIComponent(pathname ?? "")}` : ""}`}>
                <Button variant="secondary">Create supplier account</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!allow.includes(user.role)) {
    function handleUseAnotherAccount() {
      signOut();
      router.push(`/login${nextParam}`);
    }

    return (
      <div className="wrap flex justify-center pb-28 pt-32 sm:pt-40">
        <div className="veil-strong w-full max-w-xl rounded-panel px-6 py-12 text-center sm:px-10">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-ink/14 text-ink-dim">
            <UserRound className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="eyebrow mb-3">Different account needed</p>
          <h1 className="font-display text-[30px] font-medium leading-[1.02] tracking-[-0.015em] sm:text-[36px]">
            {isAdminPage ? "This room is for the review team." : "This page is for supplier accounts."}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-dim">
            You&apos;re signed in as {user.name}. Sign in with a different account to continue.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={handleUseAnotherAccount}>
              <UserRound className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
              Use another account
            </Button>
            <Link href="/">
              <Button variant="secondary">Back to home</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
