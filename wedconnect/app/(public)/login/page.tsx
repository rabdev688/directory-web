"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { loginWithAccount } from "@/lib/storage";
import { loginAccounts } from "@/lib/accounts-data";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(" ")
    .filter((w) => /[a-zA-Z]/.test(w[0]))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const [pendingId, setPendingId] = useState<string | null>(null);

  function handleSelect(userId: string) {
    setPendingId(userId);
    const user = loginWithAccount(userId);
    if (!user) {
      setPendingId(null);
      return;
    }
    const fallback = user.role === "admin" ? "/admin" : "/dashboard";
    const dest = from && from.startsWith("/") ? from : fallback;
    router.push(dest);
  }

  return (
    <div className="mx-auto max-w-sm px-6 py-20">
      <h1 className="mb-1 font-display text-3xl font-medium">Sign in</h1>
      <p className="mb-8 text-sm text-ink-secondary">Choose an account to continue</p>

      <div className="space-y-2">
        {loginAccounts.map((account) => (
          <button
            key={account.userId}
            onClick={() => handleSelect(account.userId)}
            disabled={pendingId !== null}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border border-border-card bg-bg-surface p-3.5 text-left transition-colors",
              "hover:border-champagne-accent disabled:opacity-60",
            )}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-champagne-accent/15 text-sm font-semibold text-champagne-accent">
              {initials(account.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium text-ink-primary">{account.name}</span>
              <span className="block truncate text-xs text-ink-secondary">{account.subtitle}</span>
            </span>
            {pendingId === account.userId && (
              <span className="shrink-0 text-xs text-ink-secondary">Signing in…</span>
            )}
          </button>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-ink-secondary">There&apos;s no password behind this — just tap an account to continue.</p>

      <p className="mt-6 text-center text-xs text-ink-secondary">
        <Link href="/" className="hover:text-champagne-accent">
          Back to home
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-sm px-6 py-20">Loading…</div>}>
      <LoginContent />
    </Suspense>
  );
}
