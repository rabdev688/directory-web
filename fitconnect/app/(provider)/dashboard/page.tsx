"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, MessageSquare, Clock3, Pencil } from "lucide-react";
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

function hashToRange(id: string, min: number, max: number) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 100000;
  return min + (hash % (max - min));
}

function DashboardContent() {
  const { user } = useCurrentUser();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState(false);
  const [weekEnquiries, setWeekEnquiries] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    if (!user) return;
    getProfileByOwner(user.id)
      .then(async (p) => {
        setProfile(p);
        setError(false);
        if (p) {
          const eq = await getEnquiriesForProfile(p.id);
          setEnquiries(eq);
          const now = Date.now();
          setWeekEnquiries(eq.filter((e) => now - new Date(e.createdAt).getTime() < 7 * 86400000).length);
        } else {
          setEnquiries([]);
          setWeekEnquiries(0);
        }
      })
      .catch(() => setError(true));
  }, [user, reloadKey]);

  if (!user) return null;

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-5 py-10 sm:px-8">
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center sm:px-8">
        <h1 className="font-display mb-3 text-2xl font-bold">No profile yet — let&apos;s build one.</h1>
        <p className="mb-6 text-sm text-text-muted">
          Create your FitConnect profile so clients can find and book you.
        </p>
        <Link href="/onboarding/1">
          <Button>Start Your Profile</Button>
        </Link>
      </div>
    );
  }

  const views = hashToRange(profile.id, 180, 2400);

  async function handleStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Your Dashboard</h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={profile.status} />
            <span className="text-xs text-text-muted">Updated {timeAgo(profile.updatedAt)}</span>
          </div>
        </div>
        <Link href="/onboarding/1">
          <Button variant="secondary" size="sm">
            <Pencil className="h-3.5 w-3.5" /> Edit Profile
          </Button>
        </Link>
      </div>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mb-8 rounded-[12px] border border-neon-magenta/40 bg-neon-magenta/5 p-4 text-sm">
          <p className="mb-1 font-semibold text-neon-magenta">Changes requested</p>
          <p className="text-text-muted">{profile.reviewerNotes}</p>
        </div>
      )}
      {profile.status === "rejected" && profile.rejectionReason && (
        <div className="mb-8 rounded-[12px] border border-danger/40 bg-danger/5 p-4 text-sm">
          <p className="mb-1 font-semibold text-danger">Profile rejected</p>
          <p className="text-text-muted">{profile.rejectionReason}</p>
        </div>
      )}

      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Eye} label="Profile Views" value={views.toLocaleString()} />
        <StatCard icon={MessageSquare} label="Enquiries This Week" value={String(weekEnquiries)} />
        <StatCard icon={Clock3} label="Response Time" value={`${profile.responseTimeHours}h`} />
      </div>

      <h2 className="font-display mb-4 text-xl font-bold">Enquiries</h2>
      {enquiries === null && (
        <div className="space-y-3">
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState
          title="No enquiries yet."
          description="Once your profile is published, enquiries from clients will show up here."
        />
      )}
      {enquiries !== null && enquiries.length > 0 && (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <div
              key={e.id}
              className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{e.customerName}</p>
                  <span className="font-stat text-[11px] text-text-muted">{timeAgo(e.createdAt)}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-text-muted">{e.message}</p>
              </div>
              <Select
                value={e.status}
                onChange={(ev) => handleStatusChange(e.id, ev.target.value as Enquiry["status"])}
                className="w-full sm:w-40"
              >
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

function StatCard({ icon: Icon, label, value }: { icon: typeof Eye; label: string; value: string }) {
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

export default function DashboardPage() {
  return (
    <RoleGate allow={["provider"]}>
      <DashboardContent />
    </RoleGate>
  );
}
