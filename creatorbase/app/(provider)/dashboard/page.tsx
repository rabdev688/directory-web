"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Eye, Sparkles } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getEnquiriesForProfile, getProfileByOwner, setEnquiryStatus } from "@/lib/storage";
import type { Enquiry, Profile } from "@/lib/types";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Select } from "@/components/ui/Select";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { timeAgo } from "@/lib/utils";

function MiniStat({
  label,
  value,
  trend,
  accent,
}: {
  label: string;
  value: string;
  trend: number[];
  accent?: boolean;
}) {
  const max = Math.max(...trend, 1);
  const points = trend.map((v, i) => `${(i / (trend.length - 1)) * 100},${28 - (v / max) * 26}`).join(" ");
  return (
    <div className="metric-card-hover rounded-2xl border border-border-subtle bg-bg-surface p-5">
      <p className="eyebrow mb-2">{label}</p>
      <p className="font-tabular font-display text-3xl font-semibold leading-none">{value}</p>
      <svg width="100%" height="30" viewBox="0 0 100 30" className="mt-3.5 overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`grad-${label.replace(/\s/g, "")}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={accent ? "#5b4bf5" : "#14c9b5"} />
            <stop offset="100%" stopColor="#ffa3d1" />
          </linearGradient>
        </defs>
        <polyline
          points={points}
          fill="none"
          stroke={`url(#grad-${label.replace(/\s/g, "")})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

const STATUS_SELECT_STYLES: Record<Enquiry["status"], string> = {
  new: "text-signal-violet",
  contacted: "text-[#b06f00]",
  closed: "text-ink-secondary",
};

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
      <div className="mx-auto max-w-5xl px-6 py-14">
        <ListRowSkeleton />
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-28 text-center">
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-signal-violet-tint text-signal-violet">
          <Sparkles className="h-6 w-6" />
        </span>
        <h1 className="font-display mb-3 text-2xl font-semibold">Build your media kit</h1>
        <p className="mb-7 max-w-md text-sm leading-relaxed text-ink-secondary">
          Complete your profile with audience data and rate cards so brands can find and vet you — then submit it for
          review.
        </p>
        <ButtonLink href="/onboarding/1" size="lg">
          Start building <ArrowUpRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    );
  }

  async function handleStatusChange(id: string, status: Enquiry["status"]) {
    await setEnquiryStatus(id, status);
    load();
  }

  const responseRate = profile.status === "published" ? 91 : 0;
  const published = profile.status === "published";

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-12">
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2.5">Creator workspace</p>
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold leading-tight">
            Your dashboard
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={profile.status} />
            <span className="text-xs text-ink-secondary">Last updated {timeAgo(profile.updatedAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {published && (
            <ButtonLink href={`/profile/${profile.slug}`} variant="secondary">
              <Eye className="h-4 w-4" /> View public profile
            </ButtonLink>
          )}
          <ButtonLink href="/onboarding/1">Edit media kit</ButtonLink>
        </div>
      </Reveal>

      {profile.status === "changes_requested" && profile.reviewerNotes && (
        <div className="mb-8 rounded-2xl border border-signal-violet/40 bg-signal-violet-tint p-5">
          <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-signal-violet">
            <Sparkles className="h-4 w-4" /> Changes requested by our review team
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">{profile.reviewerNotes}</p>
          <div className="mt-4">
            <ButtonLink href="/onboarding/1" variant="secondary" size="sm">
              Review and update
            </ButtonLink>
          </div>
        </div>
      )}

      {profile.status === "rejected" && profile.rejectionReason && (
        <div className="mb-8 rounded-2xl border border-danger/40 bg-[#fde8e8] p-5">
          <p className="mb-1.5 text-sm font-semibold text-danger">Profile not approved</p>
          <p className="text-sm leading-relaxed text-ink-secondary">{profile.rejectionReason}</p>
        </div>
      )}

      <RevealGroup className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3" stagger={0.1}>
        <RevealItem>
          <MiniStat label="Profile views" value="1,204" trend={[20, 28, 24, 35, 40, 38, 48]} accent />
        </RevealItem>
        <RevealItem>
          <MiniStat
            label="Partnership requests"
            value={String(enquiries?.length ?? 0)}
            trend={[1, 2, 1, 3, 2, 4, enquiries?.length ?? 0]}
          />
        </RevealItem>
        <RevealItem>
          <MiniStat label="Response rate" value={`${responseRate}%`} trend={[80, 83, 85, 88, 90, 89, 91]} />
        </RevealItem>
      </RevealGroup>

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4.5">
          <div>
            <h2 className="font-display text-base font-semibold">Partnership requests</h2>
            <p className="text-xs text-ink-secondary">Brands that reached out through your public profile</p>
          </div>
          <span className="font-tabular rounded-full bg-bg-base px-2.5 py-1 text-xs font-semibold text-ink-secondary">
            {enquiries?.length ?? 0}
          </span>
        </div>

        <div className="px-6">
          {enquiries === null && (
            <div className="py-4">
              <ListRowSkeleton />
              <ListRowSkeleton />
            </div>
          )}

          {enquiries !== null && enquiries.length === 0 && (
            <div className="py-8">
              <InboxEmptyState
                title="No requests yet."
                description="Once your media kit is live, partnership requests from brands will appear here."
              />
            </div>
          )}

          {enquiries !== null && enquiries.length > 0 && (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-ink-secondary">
                  <th className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider">Brand</th>
                  <th className="hidden py-3 pr-4 text-xs font-semibold uppercase tracking-wider sm:table-cell">
                    Campaign
                  </th>
                  <th className="hidden py-3 pr-4 text-xs font-semibold uppercase tracking-wider md:table-cell">
                    Received
                  </th>
                  <th className="py-3 text-right text-xs font-semibold uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((e) => (
                  <tr key={e.id} className="border-b border-border-subtle last:border-b-0 transition-colors hover:bg-bg-base">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={e.brandName} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{e.brandName}</p>
                          <p className="truncate text-xs text-ink-secondary sm:hidden">
                            {e.campaignType ?? "General enquiry"}
                          </p>
                          <p className="hidden truncate text-xs text-ink-secondary sm:block">{e.customerEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden py-4 pr-4 text-ink-secondary sm:table-cell">{e.campaignType ?? "—"}</td>
                    <td className="font-tabular hidden py-4 pr-4 text-xs text-ink-secondary md:table-cell">
                      {timeAgo(e.createdAt)}
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end">
                        <Select
                          value={e.status}
                          onChange={(ev) => handleStatusChange(e.id, ev.target.value as Enquiry["status"])}
                          aria-label={`Status for ${e.brandName}`}
                          className={cnStatus(e.status)}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Reveal className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-base px-6 py-5">
        <p className="max-w-md text-sm text-ink-secondary">
          Profiles with complete audience data and a rate card get <span className="font-semibold text-ink-primary">3× more</span>{" "}
          partnership requests.
        </p>
        <ButtonLink href="/onboarding/1" variant="secondary">
          Complete your profile <ArrowUpRight className="h-4 w-4" />
        </ButtonLink>
      </Reveal>
    </div>
  );
}

function cnStatus(status: Enquiry["status"]) {
  return `${STATUS_SELECT_STYLES[status]} font-medium text-xs w-auto min-w-[118px] py-2`;
}

export default function DashboardPage() {
  return (
    <RoleGate allow={["provider"]}>
      <DashboardContent />
    </RoleGate>
  );
}
