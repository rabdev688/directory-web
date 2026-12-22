"use client";

import { useEffect, useState } from "react";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { Tag } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { timeAgo, formatQuoteBasis } from "@/lib/utils";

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
    show(`${p.name}'s capability profile is now published.`);
    load();
  }

  async function handleConfirmPanel() {
    if (!panel || panel.mode === "review") return;
    if (panel.mode === "reject") {
      await setProfileStatus(panel.profile.id, "rejected", { rejectionReason: notes });
      show(`${panel.profile.name}'s profile was rejected.`);
    } else if (panel.mode === "changes") {
      await setProfileStatus(panel.profile.id, "changes_requested", { reviewerNotes: notes });
      show(`Changes requested from ${panel.profile.name}.`);
    }
    setPanel(null);
    setNotes("");
    load();
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Capability Sheet Review</h1>

      <div className="mb-8 grid grid-cols-3 gap-4">
        <div className="rounded-[6px] border border-border-default bg-bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Total Suppliers</p>
          <p className="mt-1 text-xl font-semibold font-mono-num">{stats.totalProfiles}</p>
        </div>
        <div className="rounded-[6px] border border-border-default bg-bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Published</p>
          <p className="mt-1 text-xl font-semibold font-mono-num">{stats.publishedProfiles}</p>
        </div>
        <div className="rounded-[6px] border border-border-default bg-bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Total Quote Requests</p>
          <p className="mt-1 text-xl font-semibold font-mono-num">{stats.totalEnquiries}</p>
        </div>
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">Pending Review ({pending?.length ?? 0})</h2>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <table className="w-full">
          <TableSkeleton rows={3} columns={5} />
        </table>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="No suppliers are waiting on review." description="Submitted capability profiles will show up here." />
      )}
      {!error && pending !== null && pending.length > 0 && (
        <div className="overflow-hidden rounded-[6px] border border-border-default">
          <table className="w-full table-zebra text-sm">
            <thead className="bg-bg-base text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <tr>
                <th className="px-4 py-2.5">Submitted</th>
                <th className="px-4 py-2.5">Company</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Reviewer</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((p) => (
                <tr key={p.id} className="border-t border-border-default">
                  <td className="px-4 py-3 text-ink-secondary">{timeAgo(p.updatedAt)}</td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">
                    <Tag label={p.category} />
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">Unassigned</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setPanel({ profile: p, mode: "review" })}>
                        Review
                      </Button>
                      <Button size="sm" onClick={() => handleApprove(p)}>
                        Approve
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Capability Summary</p>
              <p className="mt-1">{panel.profile.capabilitySummary}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Equipment Inventory</p>
              {panel.profile.equipmentInventory.length === 0 ? (
                <p className="mt-1 text-ink-secondary">None listed.</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {panel.profile.equipmentInventory.map((item, i) => (
                    <li key={i}>
                      {item.item} — <span className="font-mono-num">{item.quantity}</span>
                      {item.specNotes ? ` (${item.specNotes})` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Quote Basis</p>
              <p className="mt-1">{formatQuoteBasis(panel.profile.quoteBasis)}</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border-default pt-4">
              <Button variant="danger" size="sm" onClick={() => setPanel({ profile: panel.profile, mode: "reject" })}>
                Reject
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setPanel({ profile: panel.profile, mode: "changes" })}>
                Request Changes
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  handleApprove(panel.profile);
                  setPanel(null);
                }}
              >
                Approve
              </Button>
            </div>
          </div>
        )}

        {(panel?.mode === "reject" || panel?.mode === "changes") && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary">
              {panel.mode === "reject"
                ? `Provide a reason this profile does not meet listing requirements.`
                : `Describe what ${panel.profile.name} needs to update before resubmission.`}
            </p>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Required notes" />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setPanel({ profile: panel.profile, mode: "review" })}>
                Back
              </Button>
              <Button variant={panel.mode === "reject" ? "danger" : "primary"} onClick={handleConfirmPanel} disabled={!notes.trim()}>
                Submit
              </Button>
            </div>
          </div>
        )}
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
