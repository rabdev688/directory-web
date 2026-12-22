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

function MiniStat({ label, value, trend }: { label: string; value: string; trend: number[] }) {
  const max = Math.max(...trend, 1);
  return (
    <div className="rounded-[10px] border border-border-subtle bg-bg-surface p-4">
      <p className="eyebrow mb-1">{label}</p>
      <p className="font-mono-num text-2xl font-bold">{value}</p>
      <svg width="100%" height="20" viewBox="0 0 80 20" className="mt-2" preserveAspectRatio="none">
        <polyline
          points={trend.map((v, i) => `${(i / (trend.length - 1)) * 80},${20 - (v / max) * 18}`).join(" ")}
          fill="none"
          stroke="var(--color-signal-teal)"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  );
}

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
      <div className="mx-auto max-w-4xl px-6 py-14">
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-6 py-28 text-center">
        <h1 className="font-display mb-3 text-xl font-bold">You haven&apos;t built a media kit yet.</h1>
        <p className="mb-6 text-sm text-ink-secondary">Create your CreatorBase profile so brands can find and vet you.</p>
        <Link href="/onboarding/1">
          <Button>Build Your Media Kit</Button>
        </Link>
      </div>
    );
  }

  async function handleStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  const responseRate = profile.status === "published" ? 91 : 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Creator Dashboard</h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={profile.status} />
            <span className="text-xs text-ink-secondary">Last updated {timeAgo(profile.updatedAt)}</span>
          </div>
        </div>
        <Link href="/onboarding/1">
          <Button variant="secondary" size="sm">
            Edit Media Kit
          </Button>
        </Link>
      </div>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mb-8 rounded-[10px] border border-signal-violet/40 bg-signal-violet-tint p-4 text-sm">
          <p className="mb-1 font-semibold text-signal-violet">Changes requested</p>
          <p className="text-ink-secondary">{profile.reviewerNotes}</p>
        </div>
      )}
      {profile.status === "rejected" && profile.rejectionReason && (
        <div className="mb-8 rounded-[10px] border border-danger/40 bg-[#fde8e8] p-4 text-sm">
          <p className="mb-1 font-semibold text-danger">Profile rejected</p>
          <p className="text-ink-secondary">{profile.rejectionReason}</p>
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MiniStat label="Profile Views" value="1,204" trend={[20, 28, 24, 35, 40, 38, 48]} />
        <MiniStat label="Requests This Week" value={String(enquiries?.length ?? 0)} trend={[1, 2, 1, 3, 2, 4, enquiries?.length ?? 0]} />
        <MiniStat label="Response Rate" value={`${responseRate}%`} trend={[80, 83, 85, 88, 90, 89, 91]} />
      </div>

      <h2 className="font-display mb-4 text-lg font-semibold">Requests</h2>
      {enquiries === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState title="No requests yet." description="Once your media kit is published, brand requests appear here." />
      )}
      {enquiries !== null && enquiries.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-ink-secondary">
              <th className="pb-2 font-normal">Brand</th>
              <th className="pb-2 font-normal">Campaign</th>
              <th className="pb-2 font-normal">Date</th>
              <th className="pb-2 font-normal">Status</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((e) => (
              <tr key={e.id} className="border-b border-border-subtle">
                <td className="py-3 font-medium">{e.brandName}</td>
                <td className="py-3 text-ink-secondary">{e.campaignType ?? "—"}</td>
                <td className="font-mono-num py-3 text-xs text-ink-secondary">{timeAgo(e.createdAt)}</td>
                <td className="py-3">
                  <Select
                    value={e.status}
                    onChange={(ev) => handleStatusChange(e.id, ev.target.value as Enquiry["status"])}
                    className="w-32 py-1 text-xs"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
