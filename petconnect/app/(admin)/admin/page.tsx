"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { SpeciesPill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

type PanelMode = "reject" | "changes" | null;

function AdminContent() {
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [stats, setStats] = useState({ totalProfiles: 0, publishedProfiles: 0, totalEnquiries: 0 });
  const [panel, setPanel] = useState<{ profile: Profile; mode: PanelMode } | null>(null);
  const [notes, setNotes] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const { show } = useToast();

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    Promise.all([getPendingProfiles(), getProfiles(), getEnquiries()])
      .then(([p, all, enquiries]) => {
        setPending(p);
        setError(false);
        setStats({
          totalProfiles: all.length,
          publishedProfiles: all.filter((x) => x.status === "published").length,
          totalEnquiries: enquiries.length,
        });
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  async function handleApprove(p: Profile) {
    await setProfileStatus(p.id, "published");
    show(`${p.name} is now live — pet owners can find them!`);
    load();
  }

  async function handleConfirmPanel() {
    if (!panel) return;
    if (panel.mode === "reject") {
      await setProfileStatus(panel.profile.id, "rejected", { rejectionReason: notes });
      show(`${panel.profile.name}'s profile was not approved.`);
    } else if (panel.mode === "changes") {
      await setProfileStatus(panel.profile.id, "changes_requested", { reviewerNotes: notes });
      show(`We asked ${panel.profile.name} for a few changes.`);
    }
    setPanel(null);
    setNotes("");
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display mb-8 text-3xl">Care Team Review</h1>

      <div className="mb-10 grid grid-cols-3 gap-4">
        <div className="card-soft bg-bg-surface p-5">
          <p className="text-sm text-ink-secondary">Total Providers</p>
          <p className="font-display text-2xl font-semibold">{stats.totalProfiles}</p>
        </div>
        <div className="card-soft bg-bg-surface p-5">
          <p className="text-sm text-ink-secondary">Published</p>
          <p className="font-display text-2xl font-semibold">{stats.publishedProfiles}</p>
        </div>
        <div className="card-soft bg-bg-surface p-5">
          <p className="text-sm text-ink-secondary">Total Messages</p>
          <p className="font-display text-2xl font-semibold">{stats.totalEnquiries}</p>
        </div>
      </div>

      <h2 className="font-display mb-5 text-xl">Pending Review ({pending?.length ?? 0})</h2>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="All caught up!" description="No providers are waiting on review right now." />
      )}

      <div className="space-y-5">
        {pending?.map((p) => (
          <div key={p.id} className="card-soft overflow-hidden bg-bg-surface">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full">
                <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" sizes="56px" />
              </div>
              <div className="flex-1">
                <p className="font-display font-semibold">{p.name}</p>
                <p className="text-xs text-ink-secondary">Submitted {timeAgo(p.updatedAt)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.serviceTypes.map((s) => (
                    <SpeciesPill key={s} label={s} />
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => handleApprove(p)}>
                  Approve
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setPanel({ profile: p, mode: "changes" })}>
                  Request Changes
                </Button>
                <Button variant="danger" size="sm" onClick={() => setPanel({ profile: p, mode: "reject" })}>
                  Reject
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!panel}
        onClose={() => {
          setPanel(null);
          setNotes("");
        }}
        title={panel?.profile.name ?? ""}
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-secondary">
            {panel?.mode === "reject"
              ? `Let ${panel.profile.name} know why this profile isn't a fit for PetConnect.`
              : `Let ${panel?.profile.name} know what to update before we can publish their profile.`}
          </p>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="A friendly note…" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPanel(null)}>
              Cancel
            </Button>
            <Button variant={panel?.mode === "reject" ? "danger" : "primary"} onClick={handleConfirmPanel} disabled={!notes.trim()}>
              Send
            </Button>
          </div>
        </div>
      </Modal>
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
