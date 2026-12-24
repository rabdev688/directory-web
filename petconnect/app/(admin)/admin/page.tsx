"use client";

import { useEffect, useState } from "react";
import { RoleGate } from "@/components/RoleGate";
import { getAuditLogs, getEnquiries, getProfiles } from "@/lib/storage";
import { Tabs } from "@/components/ui/Tabs";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { ReviewQueue } from "@/components/admin/ReviewQueue";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";
import { ProvidersManager } from "@/components/admin/ProvidersManager";
import { UsersManager } from "@/components/admin/UsersManager";
import { PlatformPanel } from "@/components/admin/PlatformPanel";
import { ActivityLog } from "@/components/admin/ActivityLog";
import type { AuditLog, Enquiry, Profile } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

interface Stats {
  pending: number;
  published: number;
  changes: number;
  suspended: number;
  openEnquiries: number;
  totalEnquiries: number;
  providers: number;
}

function AdminContent() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [logs, setLogs] = useState<AuditLog[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    Promise.all([getProfiles(), getEnquiries(), getAuditLogs()])
      .then(([p, e, l]) => {
        setProfiles(p);
        setEnquiries(e);
        setLogs(l);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (!profiles || !enquiries || !logs) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-14">
        <ListRowSkeleton />
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  const stats: Stats = {
    pending: profiles.filter((p) => p.status === "pending").length,
    published: profiles.filter((p) => p.status === "published").length,
    changes: profiles.filter((p) => p.status === "changes_requested").length,
    suspended: profiles.filter((p) => p.status === "suspended").length,
    openEnquiries: enquiries.filter((e) => ["new", "in_review", "contacted", "qualified"].includes(e.status)).length,
    totalEnquiries: enquiries.length,
    providers: profiles.filter((p) => p.status !== "draft").length,
  };

  const statCards = [
    { label: "Pending review", value: stats.pending, tint: "bg-sky-tint text-sky-ink" },
    { label: "Approved & live", value: stats.published, tint: "bg-sage-tint text-sage-ink" },
    { label: "Changes requested", value: stats.changes, tint: "bg-coral-tint text-coral-ink" },
    { label: "Suspended", value: stats.suspended, tint: "bg-danger-tint text-danger" },
    { label: "Open enquiries", value: stats.openEnquiries, tint: "bg-sand-surface text-ink-primary" },
    { label: "Active providers", value: stats.providers, tint: "bg-sage-tint text-sage-ink" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <p className="text-sm font-semibold text-coral-ink">Staff area</p>
      <h1 className="font-display mt-1 text-3xl sm:text-4xl">Care Team Review</h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Review new profiles, keep enquiries moving and look after the PetConnect directory.
      </p>

      <div className="mt-8">
        <Tabs
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "review", label: `Review queue${stats.pending ? ` (${stats.pending})` : ""}` },
            { id: "enquiries", label: "Enquiries" },
            { id: "providers", label: "Providers" },
            { id: "platform", label: "Platform" },
            { id: "users", label: "Users" },
            { id: "activity", label: "Activity" },
          ]}
        >
          {(active) => (
            <>
              {active === "overview" && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {statCards.map((s) => (
                      <div key={s.label} className={`card-soft p-5 ${s.tint}`}>
                        <p className="font-display text-3xl font-semibold">{s.value}</p>
                        <p className="mt-1 text-sm opacity-80">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="card-soft bg-bg-surface p-6">
                      <h2 className="font-display mb-3 text-xl">Recent staff actions</h2>
                      <ul className="space-y-3">
                        {logs.slice(0, 5).map((l) => (
                          <li key={l.id} className="border-b border-sand-surface pb-2 text-sm last:border-0 last:pb-0">
                            <p className="font-semibold">{l.action}</p>
                            <p className="text-xs text-ink-secondary">
                              {l.targetName} · {l.actorName} · {timeAgo(l.createdAt)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="card-soft bg-sand-surface p-6 text-sm text-ink-secondary">
                      <h2 className="font-display mb-2 text-xl text-ink-primary">Reminders</h2>
                      <ul className="list-disc space-y-2 pl-5">
                        <li>Only approve emergency-care claims when the provider has confirmed them.</li>
                        <li>Adoption and rescue profiles get a safeguarding check before they go live.</li>
                        <li>Share provider contact details on an enquiry only when the provider is ready to reply.</li>
                        <li>Repeated status updates do not send duplicate notifications to providers.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {active === "review" && <ReviewQueue onChanged={load} />}
              {active === "enquiries" && <EnquiriesManager onChanged={load} />}
              {active === "providers" && <ProvidersManager profiles={profiles} onChanged={load} />}
              {active === "platform" && <PlatformPanel />}
              {active === "users" && <UsersManager />}
              {active === "activity" && <ActivityLog logs={logs} />}
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGate allow={["admin"]}>
      <AdminContent />
    </RoleGate>
  );
}
