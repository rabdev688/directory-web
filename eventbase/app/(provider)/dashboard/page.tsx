"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarClock, MessageSquareText, PencilLine, ShieldCheck } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import {
  getEnquiriesForProfile,
  getProfileByOwner,
  setAvailabilityStatus,
  setEnquiryStatus,
} from "@/lib/storage";
import { AVAILABILITY_OPTIONS, type AvailabilityStatus, type Enquiry, type Profile } from "@/lib/types";
import { AvailabilityBadge, StatusBadge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { cn, formatDay, quoteContext, timeAgo } from "@/lib/utils";

const AVAILABILITY_HINT: Record<AvailabilityStatus, string> = {
  available: "Taking new quote requests across the calendar.",
  limited: "Taking select dates — planners will see a Limited badge.",
  booked: "Not taking new work right now. Your listing stays visible.",
};

function DashboardContent() {
  const { user } = useCurrentUser();
  const { show } = useToast();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState<string | null>(null);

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
      <div className="wrap max-w-6xl pb-24 pt-32">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="wrap max-w-6xl pb-24 pt-32" aria-hidden="true">
        <div className="mb-8 h-4 w-28 animate-pulse rounded-full bg-ink/[0.07]" />
        <div className="mb-3 h-12 w-80 animate-pulse rounded-full bg-ink/[0.07]" />
        <div className="mb-8 grid gap-5 md:grid-cols-2">
          <div className="panel h-40 animate-pulse" />
          <div className="panel h-40 animate-pulse" />
        </div>
        <div className="panel overflow-hidden p-4">
          <table className="w-full">
            <TableSkeleton rows={4} columns={5} />
          </table>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="wrap flex justify-center pb-28 pt-36">
        <div className="veil-strong w-full max-w-xl rounded-panel px-6 py-12 text-center sm:px-10">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[12px] border border-ink/20 text-ink-dim">
            <PencilLine className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="eyebrow mb-3">Supplier workspace</p>
          <h1 className="font-display text-3xl leading-tight tracking-[-0.03em] sm:text-4xl">Complete your supplier profile.</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-dim">
            List your equipment, crew, quote basis and past events so event planners can find you and request quotes.
          </p>
          <Link href="/onboarding/1" className="mt-7 inline-flex">
            <Button>
              Get started
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const p = profile;
  const list = enquiries ?? [];
  const newCount = list.filter((e) => e.status === "new").length;

  async function handleAvailabilityChange(status: AvailabilityStatus) {
    if (!profile || status === profile.availabilityStatus) return;
    setSaving("availability");
    try {
      await setAvailabilityStatus(profile.id, status);
      show(`Availability set to ${status}.`);
      load();
    } catch {
      show("Couldn't update availability — try again.", "error");
    } finally {
      setSaving(null);
    }
  }

  async function handleEnquiryStatusChange(id: string, status: Enquiry["status"]) {
    setSaving(id);
    try {
      await setEnquiryStatus(id, status);
      show(`Quote request marked as ${status}.`);
      load();
    } catch {
      show("Couldn't update the request — try again.", "error");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="wrap max-w-6xl pb-24 pt-28 sm:pt-36">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Supplier workspace</p>
          <h1 className="mt-4 font-display text-[clamp(1.7rem,3vw,2.25rem)] leading-[1.08] tracking-[-0.03em]">
            Supplier dashboard.
          </h1>
          <p className="mt-3 text-sm text-ink-dim">
            {p.name} · updated {timeAgo(p.updatedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {p.status === "published" && (
            <Link href={`/profile/${p.slug}`}>
              <Button variant="secondary" size="sm">
                View public profile
              </Button>
            </Link>
          )}
          <Link href="/onboarding/1">
            <Button size="sm">
              <PencilLine className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Edit profile
            </Button>
          </Link>
        </div>
      </div>

      {p.status === "changes_requested" && p.reviewerNotes && (
        <div className="mt-8 rounded-panel border border-warning/35 bg-warning/[0.07] p-5">
          <p className="eyebrow text-warning">Changes requested</p>
          <p className="mt-2 text-sm leading-relaxed text-ink/85">{p.reviewerNotes}</p>
          <Link href="/onboarding/1" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-warning hover:text-ink-dim">
            Update your profile and resubmit
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      )}

      {p.status === "rejected" && (p.rejectionReason || p.reviewerNotes) && (
        <div className="mt-8 rounded-panel border border-danger/35 bg-danger/[0.07] p-5">
          <p className="eyebrow text-danger">Listing rejected</p>
          <p className="mt-2 text-sm leading-relaxed text-ink/85">{p.rejectionReason || p.reviewerNotes}</p>
        </div>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Listing status</p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <StatusBadge status={p.status} />
                <AvailabilityBadge status={p.availabilityStatus} />
              </div>
            </div>
            <ShieldCheck className="h-5 w-5 text-ink-dim" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ink/10 pt-4 text-sm">
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Quote context</dt>
              <dd className="mt-1 text-ink-dim">{quoteContext(p)}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Response time</dt>
              <dd className="mt-1 text-ink/85">{p.responseTime}</dd>
            </div>
          </dl>
          {p.status === "pending" && (
            <p className="mt-4 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink-dim">
              This listing is pending internal review. Published suppliers appear in the public
              directory and can receive quote requests.
            </p>
          )}
        </div>

        <div className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <p className="eyebrow">Availability</p>
            <CalendarClock className="h-5 w-5 text-ink-dim" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Set availability">
            {AVAILABILITY_OPTIONS.map((s) => {
              const active = p.availabilityStatus === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={saving === "availability"}
                  aria-pressed={active}
                  onClick={() => handleAvailabilityChange(s)}
                  className={cn(
                    "cursor-pointer rounded-[12px] border px-3 py-2.5 text-[13px] font-medium capitalize transition-colors duration-200 disabled:opacity-60",
                    active
                      ? "border-ink/20 bg-signal text-signal-ink"
                      : "border-ink/10 text-ink-dim hover:border-ink/20 hover:text-ink"
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
          <p className="mt-4 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink-dim">
            {AVAILABILITY_HINT[p.availabilityStatus]}
          </p>
        </div>
      </div>

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Leads</p>
            <h2 className="mt-2 font-display text-[21px] leading-tight tracking-[-0.01em] sm:text-[22px]">Incoming quote requests</h2>
          </div>
          <p className="flex items-center gap-2 text-xs text-ink-dim">
            <MessageSquareText className="h-4 w-4 text-ink-dim" strokeWidth={1.6} aria-hidden="true" />
            {list.length} total · {newCount} new
          </p>
        </div>

        {enquiries === null && (
          <div className="panel overflow-hidden p-4">
            <table className="w-full">
              <TableSkeleton rows={3} columns={5} />
            </table>
          </div>
        )}

        {enquiries !== null && list.length === 0 && (
          <InboxEmptyState
            title="No quote requests yet."
            description="Once your profile is published, requests from planners appear here with their date, headcount and budget."
          />
        )}

        {enquiries !== null && list.length > 0 && (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-left text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">
                  <th className="px-5 py-3.5 font-medium">Event date</th>
                  <th className="px-4 py-3.5 font-medium">Client</th>
                  <th className="px-4 py-3.5 font-medium">Occasion</th>
                  <th className="px-4 py-3.5 text-right font-medium">Headcount</th>
                  <th className="px-4 py-3.5 font-medium">Budget</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e.id} className="border-b border-ink/10 transition-colors last:border-b-0 hover:bg-ink/[0.03]">
                    <td className="tabular whitespace-nowrap px-5 py-3.5 text-ink/90">{formatDay(e.eventDate)}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{e.customerName}</p>
                      <p className="text-xs text-ink-mute">{e.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-ink-dim">{e.occasion || "—"}</td>
                    <td className="tabular px-4 py-3.5 text-right text-ink/90">{e.headcount.toLocaleString("en-US")}</td>
                    <td className="tabular whitespace-nowrap px-4 py-3.5 text-ink-dim">{e.budgetRange}</td>
                    <td className="px-5 py-3.5">
                      <Select
                        aria-label={`Status for ${e.customerName}'s request`}
                        className="w-36"
                        disabled={saving === e.id}
                        value={e.status}
                        onChange={(ev) => handleEnquiryStatusChange(e.id, ev.target.value as Enquiry["status"])}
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
          </div>
        )}
      </section>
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
