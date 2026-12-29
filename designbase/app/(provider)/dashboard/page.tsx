"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getEnquiriesForProfile, getProfileByOwner, setEnquiryStatus } from "@/lib/storage";
import type { Enquiry, Profile } from "@/lib/types";
import { StatusBadge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { timeAgo } from "@/lib/utils";

function DashboardContent() {
  const { user } = useCurrentUser();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    if (!user) return;
    getProfileByOwner(user.id)
      .then(async (p) => {
        setProfile(p);
        setError(false);
        setEnquiries(p ? await getEnquiriesForProfile(p.id) : []);
      })
      .catch(() => setError(true));
  }, [user, reloadKey]);

  if (!user) return null;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10 sm:px-8 sm:py-14">
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-8 sm:py-20">
        <div className="glass-strong rounded-panel px-6 py-12 text-center sm:px-10">
          <h1 className="font-display text-2xl">No portfolio page yet.</h1>
          <p className="mt-2 mb-7 text-sm text-ink-soft">
            Create your DesignBase profile so clients can find your work.
          </p>
          <Link href="/onboarding/1">
            <Button variant="accent">Start your portfolio</Button>
          </Link>
        </div>
      </div>
    );
  }

  async function handleStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
      <div className="glass-strong flex flex-wrap items-start justify-between gap-4 rounded-panel p-6 sm:p-8">
        <div>
          <p className="meta">Provider dashboard</p>
          <h1 className="mt-2 font-display text-3xl">Your dashboard</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <StatusBadge status={profile.status} />
            <span>Last updated {timeAgo(profile.updatedAt)}</span>
          </p>
        </div>
        <Link href="/onboarding/1">
          <Button variant="glass">Edit portfolio</Button>
        </Link>
      </div>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mt-4 rounded-card bg-danger/8 p-5 text-sm ring-1 ring-danger/20">
          <p className="mb-1 font-semibold text-danger">Changes requested</p>
          <p className="text-ink-soft">{profile.reviewerNotes}</p>
        </div>
      )}
      {profile.status === "rejected" && profile.rejectionReason && (
        <div className="mt-4 rounded-card bg-danger/8 p-5 text-sm ring-1 ring-danger/20">
          <p className="mb-1 font-semibold text-danger">Profile rejected</p>
          <p className="text-ink-soft">{profile.rejectionReason}</p>
        </div>
      )}

      <h2 className="mt-9 mb-3 font-display text-xl">Enquiries</h2>
      {enquiries === null && (
        <div className="space-y-3">
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState
          title="No enquiries yet."
          description="Once your page is published, messages from clients appear here."
        />
      )}
      {enquiries !== null && enquiries.length > 0 && (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <div
              key={e.id}
              className="glass-soft flex flex-col gap-3 rounded-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{e.customerName}</p>
                  <span className="text-xs text-ink-soft">{timeAgo(e.createdAt)}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-ink-soft">{e.message}</p>
              </div>
              <div className="w-40 shrink-0">
                <Select
                  value={e.status}
                  onChange={(ev) => handleStatusChange(e.id, ev.target.value as Enquiry["status"])}
                  aria-label={`Status for enquiry from ${e.customerName}`}
                  className="h-11 rounded-full text-[13px]"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </Select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RoleGate allow={["provider"]}>
      <DashboardContent />
    </RoleGate>
  );
}
