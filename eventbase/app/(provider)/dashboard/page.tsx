"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getEnquiriesForProfile, getProfileByOwner, setAvailabilityStatus, setEnquiryStatus } from "@/lib/storage";
import type { AvailabilityStatus, Enquiry, Profile } from "@/lib/types";
import { AVAILABILITY_OPTIONS } from "@/lib/types";
import { AvailabilityBadge, StatusBadge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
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
      <div className="mx-auto max-w-4xl px-6 py-10">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <table className="w-full">
          <TableSkeleton rows={4} columns={4} />
        </table>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-6 py-28 text-center">
        <h1 className="mb-2 text-lg font-semibold">Complete your capability profile</h1>
        <p className="mb-6 text-sm text-ink-secondary">List your supplier capabilities so event planners can find and request quotes from you.</p>
        <Link href="/onboarding/1">
          <Button>Get Started</Button>
        </Link>
      </div>
    );
  }

  async function handleAvailabilityChange(status: AvailabilityStatus) {
    await setAvailabilityStatus(profile!.id, status);
    load();
  }

  async function handleEnquiryStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Supplier Dashboard</h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={profile.status} />
            <span className="text-xs text-ink-secondary">Updated {timeAgo(profile.updatedAt)}</span>
          </div>
        </div>
        <Link href="/onboarding/1">
          <Button variant="secondary" size="sm">
            Edit Capability Profile
          </Button>
        </Link>
      </div>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mb-6 rounded-[6px] border border-warning/40 bg-warning-tint p-4 text-sm">
          <p className="mb-1 font-semibold">Changes requested</p>
          <p className="text-ink-secondary">{profile.reviewerNotes}</p>
        </div>
      )}

      <div className="mb-6 rounded-[6px] border border-border-default bg-bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">Availability</h2>
        <div className="flex items-center gap-3">
          <AvailabilityBadge status={profile.availabilityStatus} />
          <Select
            className="w-44"
            value={profile.availabilityStatus}
            onChange={(e) => handleAvailabilityChange(e.target.value as AvailabilityStatus)}
          >
            {AVAILABILITY_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">Incoming Quote Requests</h2>
      {enquiries === null && (
        <table className="w-full">
          <TableSkeleton rows={3} columns={5} />
        </table>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState title="No quote requests yet." description="Once your profile is published, incoming requests appear here." />
      )}
      {enquiries !== null && enquiries.length > 0 && (
        <div className="overflow-hidden rounded-[6px] border border-border-default">
          <table className="w-full table-zebra text-sm">
            <thead className="bg-bg-base text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <tr>
                <th className="px-4 py-2.5">Event Date</th>
                <th className="px-4 py-2.5">Client</th>
                <th className="px-4 py-2.5 text-right">Headcount</th>
                <th className="px-4 py-2.5">Budget</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id} className="border-t border-border-default">
                  <td className="px-4 py-3 font-mono-num">{e.eventDate}</td>
                  <td className="px-4 py-3">{e.customerName}</td>
                  <td className="px-4 py-3 text-right font-mono-num">{e.headcount}</td>
                  <td className="px-4 py-3 font-mono-num">{e.budgetRange}</td>
                  <td className="px-4 py-3">
                    <Select className="w-32" value={e.status} onChange={(ev) => handleEnquiryStatusChange(e.id, ev.target.value as Enquiry["status"])}>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
