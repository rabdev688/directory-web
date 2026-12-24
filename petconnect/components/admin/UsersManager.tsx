"use client";

import { useEffect, useState } from "react";
import { Ban, RotateCcw } from "lucide-react";
import { getUsers, setUserStatus } from "@/lib/storage";
import type { Role, User } from "@/lib/types";
import { Pill } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

const ACTOR = { name: "PetConnect Care Team", role: "admin" as const };
const ROLE_LABELS: Record<Role, string> = { visitor: "Visitor", customer: "Pet owner", provider: "Provider", admin: "Staff / Admin" };

export function UsersManager() {
  const { show } = useToast();
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    getUsers()
      .then((u) => {
        setUsers(u);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  async function toggleStatus(u: User) {
    setBusyId(u.id);
    try {
      const next = u.status === "active" ? "suspended" : "active";
      await setUserStatus(u.id, next, ACTOR);
      show(next === "suspended" ? `${u.name}'s account is suspended.` : `${u.name}'s account is active again.`);
      setReloadKey((k) => k + 1);
    } catch {
      show("Couldn't update this account — try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-display text-xl">Users &amp; accounts</h2>
        <p className="text-xs text-ink-secondary">
          Pet owners, providers and staff accounts. Suspended accounts cannot sign in. Demo password for seeded accounts is{" "}
          <code className="rounded bg-sand-surface px-1.5 py-0.5">demo1234</code>.
        </p>
      </div>

      {error && <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />}
      {!error && users === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && users !== null && (
        <div className="space-y-3">
          {users
            .filter((u) => u.role !== "visitor")
            .map((u) => (
              <article key={u.id} className="card-soft flex flex-col gap-3 bg-bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{u.name}</p>
                    <Pill label={ROLE_LABELS[u.role]} tone={u.role === "admin" ? "sand" : u.role === "provider" ? "coral" : "sky"} />
                    {u.status === "suspended" && <Pill label="Suspended" tone="danger" />}
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {u.email}
                    {u.phone ? ` · ${u.phone}` : ""}
                  </p>
                </div>
                {u.role !== "admin" && (
                  <Button
                    size="sm"
                    variant={u.status === "active" ? "secondary" : "primary"}
                    disabled={busyId === u.id}
                    onClick={() => toggleStatus(u)}
                  >
                    {u.status === "active" ? (
                      <>
                        <Ban className="h-4 w-4" /> Suspend
                      </>
                    ) : (
                      <>
                        <RotateCcw className="h-4 w-4" /> Reactivate
                      </>
                    )}
                  </Button>
                )}
              </article>
            ))}
        </div>
      )}
      <p className="mt-4 text-xs text-ink-secondary">Tip: never share account credentials in chat or email.</p>
    </div>
  );
}
