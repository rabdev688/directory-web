"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, MessageCircle, Clock, PawPrint } from "lucide-react";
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

function StatCard({ icon: Icon, label, value, tint }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; tint: string }) {
  return (
    <div className="card-soft bg-bg-surface p-5">
      <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="font-display text-2xl font-semibold">{value}</p>
      <p className="text-sm text-ink-secondary">{label}</p>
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
      <div className="mx-auto max-w-3xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14">
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-6 py-28 text-center">
        <h1 className="font-display mb-3 text-xl font-semibold">Let&apos;s get your practice listed!</h1>
        <p className="mb-6 text-sm text-ink-secondary">Tell pet owners about your practice so they can find you.</p>
        <Link href="/onboarding/1">
          <Button>Get Started</Button>
        </Link>
      </div>
    );
  }

  async function handleStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Your Dashboard</h1>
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
        <div className="card-soft mb-8 bg-coral-tint p-5 text-sm">
          <p className="mb-1 font-semibold text-coral-primary">A few small changes needed</p>
          <p className="text-ink-secondary">{profile.reviewerNotes}</p>
        </div>
      )}
      {profile.status === "rejected" && profile.rejectionReason && (
        <div className="card-soft mb-8 bg-coral-tint p-5 text-sm">
          <p className="mb-1 font-semibold text-coral-primary">Profile not approved</p>
          <p className="text-ink-secondary">{profile.rejectionReason}</p>
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Eye} label="Profile views" value="312" tint="bg-sky-tint text-[#3C7489]" />
        <StatCard icon={MessageCircle} label="New messages" value={String(enquiries?.length ?? 0)} tint="bg-coral-tint text-coral-primary" />
        <StatCard icon={Clock} label="Avg. response" value="6h" tint="bg-sage-tint text-sage-secondary" />
      </div>

      <h2 className="font-display mb-4 text-xl">Messages</h2>
      {enquiries === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {enquiries !== null && enquiries.length === 0 && (
        <InboxEmptyState title="No messages yet." description="Once your profile is published, pet owners' messages will show up here." />
      )}
      {enquiries !== null &&
        enquiries.map((e) => (
          <div key={e.id} className="card-soft mb-3 flex flex-col gap-3 bg-bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-sand-surface">
                <PawPrint className="h-4 w-4 text-coral-primary" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{e.customerName}</p>
                  {e.petName && <span className="text-xs text-ink-secondary">for {e.petName}</span>}
                  <span className="text-xs text-ink-secondary">· {timeAgo(e.createdAt)}</span>
                </div>
                <p className="line-clamp-1 text-sm text-ink-secondary">{e.message}</p>
              </div>
            </div>
            <div className="w-36">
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
