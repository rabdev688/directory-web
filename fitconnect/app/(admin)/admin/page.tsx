"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, X as XIcon, MessageCircle, Users, FileClock } from "lucide-react";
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

type PanelMode = "reject" | "changes" | null;

function AdminContent() {
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [stats, setStats] = useState({ totalProfiles: 0, publishedProfiles: 0, totalEnquiries: 0 });
  const [panel, setPanel] = useState<{ profile: Profile; mode: PanelMode } | null>(null);
  const [notes, setNotes] = useState("");
  const { show } = useToast();

  const [reloadKey, setReloadKey] = useState(0);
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
    show(`${p.name} is now live in the directory.`);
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
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <h1 className="font-display mb-8 text-3xl font-bold">Staff Dashboard</h1>

      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Total Providers" value={String(stats.totalProfiles)} />
        <StatCard icon={Check} label="Published" value={String(stats.publishedProfiles)} />
        <StatCard icon={MessageCircle} label="Total Enquiries" value={String(stats.totalEnquiries)} />
      </div>

      <div className="mb-4 flex items-center gap-2">
        <FileClock className="h-5 w-5 text-neon-cyan" />
        <h2 className="font-display text-xl font-bold">Pending Review</h2>
      </div>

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
        <div className="space-y-4">
          {pending.map((p) => (
            <div key={p.id} className="flex flex-col gap-4 rounded-[12px] border border-border-subtle bg-bg-surface p-4 sm:flex-row sm:items-center">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[8px]">
                <Image src={p.avatarUrl} alt={p.name} fill className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{p.name}</p>
                <p className="line-clamp-1 text-xs text-text-muted">{p.tagline}</p>
                <p className="mt-1 font-stat text-[11px] text-text-muted">Submitted {timeAgo(p.updatedAt)}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => handleApprove(p)}>
                  <Check className="h-3.5 w-3.5" /> Approve
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setPanel({ profile: p, mode: "changes" })}>
                  <MessageCircle className="h-3.5 w-3.5" /> Request Changes
                </Button>
                <Button size="sm" variant="danger" onClick={() => setPanel({ profile: p, mode: "reject" })}>
                  <XIcon className="h-3.5 w-3.5" /> Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!panel}
        onClose={() => setPanel(null)}
        title={panel?.mode === "reject" ? "Reject profile" : "Request changes"}
      >
        <p className="mb-3 text-sm text-text-muted">
          {panel?.mode === "reject"
            ? `Tell ${panel?.profile.name} why this profile isn't a fit for FitConnect.`
            : `Tell ${panel?.profile.name} what needs to change before this can go live.`}
        </p>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reviewer notes…" />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setPanel(null)}>
            Cancel
          </Button>
          <Button variant={panel?.mode === "reject" ? "danger" : "primary"} onClick={handleConfirmPanel} disabled={!notes.trim()}>
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Check; label: string; value: string }) {
  return (
    <div className="rounded-[12px] border border-border-subtle bg-bg-surface p-5">
      <div className="mb-2 flex items-center gap-2 text-text-muted">
        <Icon className="h-4 w-4 text-neon-cyan" />
        <span className="text-xs uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-stat text-3xl font-bold text-neon-lime">{value}</p>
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
