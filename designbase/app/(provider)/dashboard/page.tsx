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
      <div className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-6 py-28 text-center sm:px-10">
        <h1 className="font-display mb-3 text-2xl">No portfolio page yet.</h1>
        <p className="mb-6 text-sm text-ink-secondary">Create your DesignBase profile so clients can find your work.</p>
        <Link href="/onboarding/1">
          <Button>Start Your Portfolio</Button>
        </Link>
      </div>
    );
  }

  async function handleStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Your Dashboard</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            <StatusBadge status={profile.status} /> · Last updated {timeAgo(profile.updatedAt)}
          </p>
        </div>
        <Link href="/onboarding/1">
          <Button variant="text">Edit portfolio</Button>
        </Link>
      </div>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mb-10 border-l-2 border-danger pl-4 text-sm">
          <p className="mb-1 font-medium">Changes requested</p>
          <p className="text-ink-secondary">{profile.reviewerNotes}</p>
        </div>
      )}
      {profile.status === "rejected" && profile.rejectionReason && (
        <div className="mb-10 border-l-2 border-danger pl-4 text-sm">
          <p className="mb-1 font-medium">Profile rejected</p>
          <p className="text-ink-secondary">{profile.rejectionReason}</p>
        </div>
      )}

      <h2 className="font-display mb-4 text-xl">Enquiries</h2>
      {enquiries === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState title="No enquiries yet." description="Once your page is published, messages from clients appear here." />
      )}
      {enquiries !== null &&
        enquiries.map((e) => (
          <div key={e.id} className="flex flex-col gap-3 border-b border-line-hairline py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{e.customerName}</p>
                <span className="text-xs text-ink-secondary">{timeAgo(e.createdAt)}</span>
              </div>
              <p className="mt-1 line-clamp-1 text-sm text-ink-secondary">{e.message}</p>
            </div>
            <div className="w-40">
              <Select value={e.status} onChange={(ev) => handleStatusChange(e.id, ev.target.value as Enquiry["status"])}>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </Select>
            </div>
          </div>
        ))}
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
