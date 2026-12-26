"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getEnquiriesForProfile, getProfileByOwner, setEnquiryStatus } from "@/lib/storage";
import type { Enquiry, Profile } from "@/lib/types";
import { StatusBadge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ListRowSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { formatWeddingDate, timeAgo } from "@/lib/utils";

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
      <div className="mx-auto max-w-4xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Skeleton className="mb-6 h-10 w-1/3" />
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-6 py-28 text-center">
        <h1 className="mb-2 font-display text-2xl font-medium">Share your story with couples</h1>
        <p className="mb-6 text-sm text-ink-secondary">Create a profile so couples can discover you and request details about your services.</p>
        <Link href="/onboarding/1">
          <Button>Get Started</Button>
        </Link>
      </div>
    );
  }

  async function handleEnquiryStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Your Dashboard</h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={profile.status} />
            <span className="text-xs text-ink-secondary">Updated {timeAgo(profile.updatedAt)}</span>
          </div>
        </div>
        <Link href="/onboarding/1">
          <Button variant="secondary" size="sm">
            Edit Profile
          </Button>
        </Link>
      </div>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mb-8 rounded-2xl border border-danger/30 bg-danger-tint p-5 text-sm">
          <p className="mb-1 font-medium">A few things to update</p>
          <p className="text-ink-secondary">{profile.reviewerNotes}</p>
        </div>
      )}

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="card-elegant p-5 text-center">
          <p className="eyebrow mb-1 text-champagne-accent">Profile Views</p>
          <p className="font-display text-3xl font-medium">312</p>
        </div>
        <div className="card-elegant p-5 text-center">
          <p className="eyebrow mb-1 text-champagne-accent">Enquiries</p>
          <p className="font-display text-3xl font-medium">{enquiries?.length ?? 0}</p>
        </div>
        <div className="card-elegant p-5 text-center">
          <p className="eyebrow mb-1 text-champagne-accent">Avg. Response</p>
          <p className="font-display text-3xl font-medium">6h</p>
        </div>
      </div>

      <h2 className="mb-5 font-display text-2xl font-medium">Enquiries</h2>
      {enquiries === null && (
        <>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState title="No enquiries yet." description="Once your profile is published, couples' enquiries will appear here." />
      )}
      {enquiries !== null && enquiries.length > 0 && (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <div key={e.id} className="card-elegant flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-[180px] flex-1">
                <p className="font-medium">{e.coupleNames}</p>
                <p className="text-xs text-ink-secondary">{formatWeddingDate(e.weddingDate)} · {e.guestCount} guests</p>
              </div>
              <p className="text-xs text-ink-secondary">{e.budgetRange}</p>
              <Select className="w-36" value={e.status} onChange={(ev) => handleEnquiryStatusChange(e.id, ev.target.value as Enquiry["status"])}>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </Select>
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
