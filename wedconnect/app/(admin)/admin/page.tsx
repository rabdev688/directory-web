"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { CategoryTag } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ProfileGridSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

type ModalMode = "reject" | "changes" | null;

function AdminContent() {
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [stats, setStats] = useState({ totalProfiles: 0, publishedProfiles: 0, totalEnquiries: 0 });
  const [modalFor, setModalFor] = useState<{ profile: Profile; mode: ModalMode } | null>(null);
  const [notes, setNotes] = useState("");
  const [actingOn, setActingOn] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { show } = useToast();

  async function refetch() {
    try {
      const [p, all, enquiries] = await Promise.all([getPendingProfiles(), getProfiles(), getEnquiries()]);
      setPending(p);
      setError(false);
      setStats({
        totalProfiles: all.length,
        publishedProfiles: all.filter((x) => x.status === "published").length,
        totalEnquiries: enquiries.length,
      });
    } catch {
      setError(true);
    }
  }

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
  }, []);

  async function handleApprove(p: Profile) {
    setActingOn(p.id);
    await setProfileStatus(p.id, "published");
    show(`${p.name}'s profile is now live for couples to discover.`);
    await refetch();
    setActingOn(null);
  }

  async function handleConfirmModal() {
    if (!modalFor) return;
    setSubmitting(true);
    if (modalFor.mode === "reject") {
      await setProfileStatus(modalFor.profile.id, "rejected", { rejectionReason: notes });
      show(`${modalFor.profile.name}'s profile was not approved.`);
    } else if (modalFor.mode === "changes") {
      await setProfileStatus(modalFor.profile.id, "changes_requested", { reviewerNotes: notes });
      show(`Changes requested from ${modalFor.profile.name}.`);
    }
    setModalFor(null);
    setNotes("");
    await refetch();
    setSubmitting(false);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <h1 className="mb-8 font-display text-3xl font-medium">Profile Review</h1>

      <div className="mb-10 grid grid-cols-3 gap-4">
        <div className="card-elegant p-5 text-center">
          <p className="eyebrow mb-1 text-champagne-accent">Total Vendors</p>
          <p className="font-display text-2xl font-medium">{stats.totalProfiles}</p>
        </div>
        <div className="card-elegant p-5 text-center">
          <p className="eyebrow mb-1 text-champagne-accent">Published</p>
          <p className="font-display text-2xl font-medium">{stats.publishedProfiles}</p>
        </div>
        <div className="card-elegant p-5 text-center">
          <p className="eyebrow mb-1 text-champagne-accent">Total Enquiries</p>
          <p className="font-display text-2xl font-medium">{stats.totalEnquiries}</p>
        </div>
      </div>

      <h2 className="mb-5 font-display text-2xl font-medium">Pending Review ({pending?.length ?? 0})</h2>

      {error && <ErrorState onRetry={refetch} />}
      {!error && pending === null && <ProfileGridSkeleton count={2} />}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="All caught up." description="Submitted profiles will show up here for review." />
      )}
      {!error && pending !== null && pending.length > 0 && (
        <div className="space-y-5">
          {pending.map((p) => (
            <div key={p.id} className="card-elegant flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="relative h-24 w-full overflow-hidden rounded-2xl sm:h-20 sm:w-32">
                <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" />
              </div>
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <p className="font-display text-lg font-medium">{p.name}</p>
                  <CategoryTag category={p.category} />
                </div>
                <p className="text-xs text-ink-secondary">{p.region} · Submitted {timeAgo(p.updatedAt)}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="danger"
                  disabled={actingOn === p.id}
                  onClick={() => setModalFor({ profile: p, mode: "reject" })}
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={actingOn === p.id}
                  onClick={() => setModalFor({ profile: p, mode: "changes" })}
                >
                  Request Changes
                </Button>
                <Button size="sm" disabled={actingOn === p.id} onClick={() => handleApprove(p)}>
                  {actingOn === p.id ? "Approving…" : "Approve"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!modalFor}
        onClose={() => {
          setModalFor(null);
          setNotes("");
        }}
        title={modalFor?.mode === "reject" ? "Reject Profile" : "Request Changes"}
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-secondary">
            {modalFor?.mode === "reject"
              ? `Share why ${modalFor?.profile.name}'s profile doesn't meet listing requirements.`
              : `Describe what ${modalFor?.profile.name} needs to update before resubmitting.`}
          </p>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Your notes" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalFor(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant={modalFor?.mode === "reject" ? "danger" : "primary"}
              onClick={handleConfirmModal}
              disabled={!notes.trim() || submitting}
            >
              {submitting ? "Submitting…" : "Submit"}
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
