"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Share2, StickyNote } from "lucide-react";
import {
  assignEnquiry,
  getEnquiries,
  getProfiles,
  setEnquiryContactShared,
  setEnquiryStatus,
  updateEnquiryNote,
} from "@/lib/storage";
import type { Enquiry, EnquiryStatus, Profile } from "@/lib/types";
import { ENQUIRY_STATUS_OPTIONS } from "@/lib/types";
import { EnquiryStatusBadge, Pill } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

const ACTOR = { name: "PetConnect Care Team", role: "admin" as const };
const STAFF = ["PetConnect Care Team", "Maya Okafor (Review Lead)", "Jonah Reid (Support)"];

function EnquiryCard({
  enquiry,
  profileName,
  onChanged,
}: {
  enquiry: Enquiry;
  profileName: string;
  onChanged: () => void;
}) {
  const { show } = useToast();
  const [note, setNote] = useState(enquiry.internalNotes ?? "");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    try {
      await action();
      show(success);
      onChanged();
    } catch {
      show("That update didn't go through — try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card-soft bg-bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{enquiry.customerName}</p>
            <EnquiryStatusBadge status={enquiry.status} />
            {enquiry.petName && <Pill label={`Pet: ${enquiry.petName}`} tone="sky" />}
            {enquiry.customerId && <Pill label="Registered pet owner" tone="sand" />}
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {enquiry.customerEmail}
            {enquiry.customerPhone ? ` · ${enquiry.customerPhone}` : ""} · {timeAgo(enquiry.createdAt)}
          </p>
        </div>
        <div className="text-right text-xs text-ink-secondary">
          <p className="font-semibold text-ink-primary">{profileName}</p>
          <p>Enquiry ref {enquiry.id}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-1 rounded-2xl bg-sand-surface p-3 text-xs text-ink-secondary sm:grid-cols-2">
        <p><span className="font-semibold text-ink-primary">Species &amp; age:</span> {enquiry.petSpecies || "—"}, {enquiry.petAge || "—"}</p>
        <p><span className="font-semibold text-ink-primary">Service:</span> {enquiry.serviceRequired || "—"}</p>
        <p><span className="font-semibold text-ink-primary">Location:</span> {enquiry.location || "—"}</p>
        <p><span className="font-semibold text-ink-primary">Preferred date:</span> {enquiry.preferredDate || "Not specified"}</p>
      </div>

      <p className="mt-3 text-sm text-ink-secondary">{enquiry.message}</p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`status-${enquiry.id}`} className="mb-1.5 block text-xs font-semibold">
            Status
          </label>
          <Select
            id={`status-${enquiry.id}`}
            value={enquiry.status}
            disabled={busy}
            onChange={(e) =>
              run(() => setEnquiryStatus(enquiry.id, e.target.value as EnquiryStatus, ACTOR), `Enquiry marked ${e.target.value.replace("_", " ")}.`)
            }
          >
            {ENQUIRY_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor={`assign-${enquiry.id}`} className="mb-1.5 block text-xs font-semibold">
            Assigned to
          </label>
          <Select
            id={`assign-${enquiry.id}`}
            value={enquiry.assignedTo ?? ""}
            disabled={busy}
            onChange={(e) => run(() => assignEnquiry(enquiry.id, e.target.value, ACTOR), "Enquiry assignment updated.")}
          >
            <option value="">Unassigned</option>
            {STAFF.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          variant={enquiry.contactShared ? "secondary" : "outline"}
          disabled={busy}
          onClick={() =>
            run(
              () => setEnquiryContactShared(enquiry.id, !enquiry.contactShared, ACTOR),
              enquiry.contactShared ? "Provider contact sharing turned off." : "Contact details shared with the provider."
            )
          }
        >
          <Share2 className="h-4 w-4" />
          {enquiry.contactShared ? "Contact details shared" : "Share provider contact details"}
        </Button>
        <span className="text-xs text-ink-secondary">
          {enquiry.contactShared
            ? "The provider can now see the customer's email and phone."
            : "Customer contact details are hidden from the provider."}
        </span>
      </div>

      <div className="mt-4">
        <label htmlFor={`note-${enquiry.id}`} className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
          <StickyNote className="h-3.5 w-3.5" /> Internal note (staff only)
        </label>
        <Textarea id={`note-${enquiry.id}`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        <Button
          size="sm"
          variant="ghost"
          className="mt-2"
          disabled={busy || note === (enquiry.internalNotes ?? "")}
          onClick={() => run(() => updateEnquiryNote(enquiry.id, note, ACTOR), "Internal note saved.")}
        >
          Save note
        </Button>
      </div>
    </article>
  );
}

export function EnquiriesManager({ onChanged }: { onChanged?: () => void }) {
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");

  useEffect(() => {
    Promise.all([getEnquiries(), getProfiles()])
      .then(([e, p]) => {
        setEnquiries(e);
        setProfiles(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  const profileNames = useMemo(() => {
    const map = new Map<string, string>();
    profiles.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [profiles]);

  const filtered = useMemo(() => {
    if (!enquiries) return [];
    const q = query.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (!q) return true;
      return [e.customerName, e.customerEmail, e.petName ?? "", e.serviceRequired, e.location, profileNames.get(e.profileId) ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, query, statusFilter, profileNames]);

  const openCount = enquiries?.filter((e) => ["new", "in_review", "contacted", "qualified"].includes(e.status)).length ?? 0;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl">Enquiries ({enquiries?.length ?? 0})</h2>
          <p className="text-xs text-ink-secondary">{openCount} open · update status, assign staff, and control contact sharing.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-full bg-bg-surface px-4 py-2 shadow-[0_4px_16px_rgba(59,46,42,0.06)]">
            <Search className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            <label htmlFor="enq-search" className="sr-only">
              Search enquiries
            </label>
            <input
              id="enq-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer, pet or provider"
              className="w-48 bg-transparent text-sm outline-none placeholder:text-ink-secondary"
            />
          </div>
          <label htmlFor="enq-status" className="sr-only">
            Filter by status
          </label>
          <Select id="enq-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="w-36">
            <option value="all">All statuses</option>
            {ENQUIRY_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error && <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />}
      {!error && enquiries === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && enquiries !== null && filtered.length === 0 && (
        <InboxEmptyState title="No enquiries match here." description="Try another search term or status filter." />
      )}
      {!error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((e) => (
            <EnquiryCard
              key={e.id}
              enquiry={e}
              profileName={profileNames.get(e.profileId) ?? "Unknown provider"}
              onChanged={() => {
                setReloadKey((k) => k + 1);
                onChanged?.();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
