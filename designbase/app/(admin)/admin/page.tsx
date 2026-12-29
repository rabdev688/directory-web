"use client";

import { useEffect, useState } from "react";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

type PanelMode = "review" | "reject" | "changes" | null;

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
    show(`${p.name} is now published in the directory.`);
    setPanel(null);
    load();
  }

  async function handleConfirmPanel() {
    if (!panel) return;
    if (panel.mode === "reject") {
      await setProfileStatus(panel.profile.id, "rejected", { rejectionReason: notes });
      show(`${panel.profile.name}'s profile was rejected.`);
    } else if (panel.mode === "changes") {
      await setProfileStatus(panel.profile.id, "changes_requested", { reviewerNotes: notes });
      show(`Change request sent to ${panel.profile.name}.`);
    }
    setPanel(null);
    setNotes("");
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="meta">Review queue</p>
      <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.94] tracking-[-0.05em]">
        Review studios.
      </h1>

      <div className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
        <Stat label="Total studios" value={String(stats.totalProfiles)} />
        <Stat label="Published" value={String(stats.publishedProfiles)} />
        <Stat label="Enquiries" value={String(stats.totalEnquiries)} />
      </div>

      <h2 className="mt-9 mb-3 font-display text-xl">Pending review</h2>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <div className="space-y-3">
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="Queue's clear." description="No profiles are waiting on review right now." />
      )}

      {!error && pending && pending.length > 0 && (
        <ul className="space-y-3">
          {pending.map((p) => (
            <li key={p.id} className="glass-soft flex flex-wrap items-center justify-between gap-4 rounded-card p-4 sm:p-5">
              <div className="min-w-0">
                <p className="font-display text-lg leading-tight">{p.name}</p>
                <p className="meta mt-1">
                  {p.discipline} · submitted {timeAgo(p.updatedAt)}
                </p>
              </div>
              <Button variant="glass" size="sm" onClick={() => setPanel({ profile: p, mode: "review" })}>
                Review
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!panel}
        onClose={() => {
          setPanel(null);
          setNotes("");
        }}
        title={panel?.profile.name ?? ""}
      >
        {panel?.mode === "review" && (
          <div className="space-y-5">
            <div>
              <p className="meta mb-1">Tagline</p>
              <p className="text-sm">{panel.profile.tagline}</p>
            </div>
            <div>
              <p className="meta mb-1">Bio</p>
              <p className="text-sm text-ink-soft">{panel.profile.bio}</p>
            </div>
            <div>
              <p className="meta mb-1">Projects ({panel.profile.projectGalleries.length})</p>
              <ul className="space-y-1 text-sm text-ink-soft">
                {panel.profile.projectGalleries.map((g) => (
                  <li key={g.title}>
                    • {g.title || "Untitled project"} ({g.year})
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => handleApprove(panel.profile)}>Approve</Button>
              <Button variant="glass" onClick={() => setPanel({ profile: panel.profile, mode: "changes" })}>
                Request changes
              </Button>
              <Button variant="danger" onClick={() => setPanel({ profile: panel.profile, mode: "reject" })}>
                Reject
              </Button>
            </div>
          </div>
        )}

        {(panel?.mode === "reject" || panel?.mode === "changes") && (
          <div className="space-y-4">
            <p className="text-sm text-ink-soft">
              {panel.mode === "reject"
                ? `Tell ${panel.profile.name} why this profile isn't a fit for DesignBase.`
                : `Tell ${panel.profile.name} what needs to change before this can be published.`}
            </p>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reviewer notes…" />
            <div className="flex justify-end gap-2">
              <Button variant="glass" onClick={() => setPanel({ profile: panel.profile, mode: "review" })}>
                Cancel
              </Button>
              <Button
                variant={panel.mode === "reject" ? "danger" : "primary"}
                onClick={handleConfirmPanel}
                disabled={!notes.trim()}
              >
                Confirm
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-soft rounded-tile px-4 py-4 sm:px-5">
      <p className="meta">{label}</p>
      <p className="tabular mt-1 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-none">{value}</p>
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
