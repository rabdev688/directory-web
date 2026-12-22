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
    <div className="mx-auto max-w-4xl px-6 py-14 sm:px-10">
      <h1 className="font-display mb-10 text-4xl">Editorial Review</h1>

      <div className="mb-14 grid grid-cols-3 gap-6 border-b border-line-hairline pb-8">
        <Stat label="Total Studios" value={String(stats.totalProfiles)} />
        <Stat label="Published" value={String(stats.publishedProfiles)} />
        <Stat label="Total Enquiries" value={String(stats.totalEnquiries)} />
      </div>

      <h2 className="font-display mb-6 text-2xl">Pending Review</h2>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="Queue's clear." description="No profiles are waiting on review right now." />
      )}

      {!error && pending && pending.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line-hairline text-ink-secondary">
              <th className="pb-3 font-normal">Studio</th>
              <th className="pb-3 font-normal">Discipline</th>
              <th className="pb-3 font-normal">Submitted</th>
              <th className="pb-3 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pending.map((p) => (
              <tr key={p.id} className="border-b border-line-hairline">
                <td className="py-4 font-medium">{p.name}</td>
                <td className="py-4 text-ink-secondary">{p.discipline}</td>
                <td className="py-4 text-ink-secondary">{timeAgo(p.updatedAt)}</td>
                <td className="py-4 text-right">
                  <button onClick={() => setPanel({ profile: p, mode: "review" })} className="text-sm underline-grow text-accent-clay">
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
          <div className="space-y-6">
            <div>
              <p className="eyebrow mb-1">Tagline</p>
              <p className="text-sm">{panel.profile.tagline}</p>
            </div>
            <div>
              <p className="eyebrow mb-1">Bio</p>
              <p className="text-sm text-ink-secondary">{panel.profile.bio}</p>
            </div>
            <div>
              <p className="eyebrow mb-1">Projects ({panel.profile.projectGalleries.length})</p>
              <ul className="space-y-1 text-sm text-ink-secondary">
                {panel.profile.projectGalleries.map((g) => (
                  <li key={g.title}>• {g.title || "Untitled project"} ({g.year})</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={() => handleApprove(panel.profile)}>Approve</Button>
              <Button variant="text" onClick={() => setPanel({ profile: panel.profile, mode: "changes" })}>
                Request Changes
              </Button>
              <Button variant="danger" onClick={() => setPanel({ profile: panel.profile, mode: "reject" })}>
                Reject
              </Button>
            </div>
          </div>
        )}

        {(panel?.mode === "reject" || panel?.mode === "changes") && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary">
              {panel.mode === "reject"
                ? `Tell ${panel.profile.name} why this profile isn't a fit for DesignBase.`
                : `Tell ${panel.profile.name} what needs to change before this can be published.`}
            </p>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reviewer notes…" />
            <div className="flex justify-end gap-3">
              <Button variant="text" onClick={() => setPanel({ profile: panel.profile, mode: "review" })}>
                Cancel
              </Button>
              <Button variant={panel.mode === "reject" ? "danger" : "primary"} onClick={handleConfirmPanel} disabled={!notes.trim()}>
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
    <div>
      <p className="eyebrow mb-1">{label}</p>
      <p className="font-display text-3xl">{value}</p>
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
