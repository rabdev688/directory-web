"use client";

import { useEffect, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { PlatformBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatFollowers, timeAgo } from "@/lib/utils";

type SortKey = "name" | "followers" | "submitted";
type PanelMode = "review" | "reject" | "changes" | null;

function AdminContent() {
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [stats, setStats] = useState({ totalProfiles: 0, publishedProfiles: 0, totalEnquiries: 0 });
  const [sortKey, setSortKey] = useState<SortKey>("submitted");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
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

  const sorted = pending
    ? [...pending].sort((a, b) => {
        if (sortKey === "name") return a.name.localeCompare(b.name);
        if (sortKey === "followers") {
          const af = Math.max(...a.platforms.map((p) => p.followers), 0);
          const bf = Math.max(...b.platforms.map((p) => p.followers), 0);
          return bf - af;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
    : [];

  async function handleApprove(p: Profile) {
    await setProfileStatus(p.id, "published");
    show(`${p.name} is now live in the directory.`);
    setPanel(null);
    setOpenMenuId(null);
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
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-display mb-8 text-2xl font-bold">Review Queue</h1>

      <div className="mb-8 grid grid-cols-3 gap-4">
        <div className="rounded-[10px] border border-border-subtle bg-bg-surface p-4">
          <p className="eyebrow mb-1">Total Creators</p>
          <p className="font-mono-num text-2xl font-bold">{stats.totalProfiles}</p>
        </div>
        <div className="rounded-[10px] border border-border-subtle bg-bg-surface p-4">
          <p className="eyebrow mb-1">Published</p>
          <p className="font-mono-num text-2xl font-bold">{stats.publishedProfiles}</p>
        </div>
        <div className="rounded-[10px] border border-border-subtle bg-bg-surface p-4">
          <p className="eyebrow mb-1">Total Requests</p>
          <p className="font-mono-num text-2xl font-bold">{stats.totalEnquiries}</p>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Pending ({pending?.length ?? 0})</h2>
        <div className="flex items-center gap-1 text-xs text-ink-secondary">
          Sort:
          {(["submitted", "followers", "name"] as SortKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setSortKey(k)}
              className={cn_sort(sortKey === k)}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="Queue's empty." description="No creator profiles are waiting on review." />
      )}

      {!error && sorted.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-ink-secondary">
              <th className="pb-2 font-normal">Creator</th>
              <th className="pb-2 font-normal">Platform</th>
              <th className="pb-2 font-normal">Followers</th>
              <th className="pb-2 font-normal">Submitted</th>
              <th className="pb-2 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.id} className="border-b border-border-subtle">
                <td className="py-3 font-medium">{p.name}</td>
                <td className="py-3">
                  <div className="flex gap-1">
                    {p.platforms.map((pl) => (
                      <PlatformBadge key={pl.platform} platform={pl.platform} />
                    ))}
                  </div>
                </td>
                <td className="font-mono-num py-3">{formatFollowers(Math.max(...p.platforms.map((pl) => pl.followers), 0))}</td>
                <td className="font-mono-num py-3 text-xs text-ink-secondary">{timeAgo(p.updatedAt)}</td>
                <td className="relative py-3 text-right">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)}
                    className="rounded-md p-1.5 hover:bg-bg-base"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  {openMenuId === p.id && (
                    <div className="absolute right-0 z-10 w-44 rounded-lg border border-border-subtle bg-bg-surface p-1 text-left shadow-lg">
                      <button
                        onClick={() => {
                          setPanel({ profile: p, mode: "review" });
                          setOpenMenuId(null);
                        }}
                        className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-bg-base"
                      >
                        Review media kit
                      </button>
                      <button
                        onClick={() => handleApprove(p)}
                        className="block w-full rounded-md px-3 py-2 text-left text-sm text-signal-teal hover:bg-bg-base"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          setPanel({ profile: p, mode: "changes" });
                          setOpenMenuId(null);
                        }}
                        className="block w-full rounded-md px-3 py-2 text-left text-sm text-signal-violet hover:bg-bg-base"
                      >
                        Request changes
                      </button>
                      <button
                        onClick={() => {
                          setPanel({ profile: p, mode: "reject" });
                          setOpenMenuId(null);
                        }}
                        className="block w-full rounded-md px-3 py-2 text-left text-sm text-danger hover:bg-bg-base"
                      >
                        Reject
                      </button>
                    </div>
                  )}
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
          <div className="space-y-5">
            <div className="flex flex-wrap gap-1">
              {panel.profile.platforms.map((pl) => (
                <PlatformBadge key={pl.platform} platform={pl.platform} />
              ))}
            </div>
            <p className="text-sm text-ink-secondary">{panel.profile.bio}</p>
            <div>
              <p className="eyebrow mb-2">Rate Card</p>
              {panel.profile.rateCard.map((r) => (
                <div key={r.type} className="flex justify-between border-b border-border-subtle py-1.5 text-sm">
                  <span>{r.type}</span>
                  <span className="font-mono-num font-semibold">{r.priceRange}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => handleApprove(panel.profile)}>Approve</Button>
              <Button variant="secondary" onClick={() => setPanel({ profile: panel.profile, mode: "changes" })}>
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
                ? `Explain why ${panel.profile.name}'s profile isn't a fit.`
                : `Tell ${panel.profile.name} what to fix before this can be published.`}
            </p>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reviewer notes…" />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setPanel({ profile: panel.profile, mode: "review" })}>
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

function cn_sort(active: boolean) {
  return `rounded-[6px] px-2 py-1 ${active ? "bg-signal-violet-tint text-signal-violet font-medium" : ""}`;
}

export default function AdminPage() {
  return (
    <RoleGate allow={["admin"]}>
      <AdminContent />
    </RoleGate>
  );
}
