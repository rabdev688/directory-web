"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Check, Inbox, ShieldAlert, Users } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Enquiry, Profile } from "@/lib/types";
import { AvailabilityBadge, StatusBadge, Tag } from "@/components/ui/Badge";
import { SidePanel } from "@/components/ui/SidePanel";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { cn, formatDay, formatQuoteBasis, quoteContext, timeAgo } from "@/lib/utils";

type PanelMode = "review" | "reject" | "changes";

const ENQUIRY_STATUS_STYLES: Record<Enquiry["status"], string> = {
  new: "border-ink/20 bg-ink/[0.04] text-ink-dim",
  contacted: "border-success/35 bg-success/10 text-success",
  closed: "border-ink/15 bg-ink/[0.03] text-ink-dim",
};

function EnquiryStatusPill({ status }: { status: Enquiry["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[12px] border px-2.5 py-1 text-[11px] font-medium capitalize leading-none",
        ENQUIRY_STATUS_STYLES[status]
      )}
    >
      {status}
    </span>
  );
}

function ReviewField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-ink/10 pt-4">
      <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-mute">{label}</p>
      <div className="mt-2 text-sm leading-relaxed text-ink/85">{children}</div>
    </div>
  );
}

function AdminContent() {
  const { show } = useToast();
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [panel, setPanel] = useState<{ profile: Profile; mode: PanelMode } | null>(null);
  const [notes, setNotes] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    Promise.all([getPendingProfiles(), getProfiles(), getEnquiries()])
      .then(([p, all, e]) => {
        setPending(p);
        setAllProfiles(all);
        setEnquiries([...e].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  const publishedCount = allProfiles.filter((p) => p.status === "published").length;
  const newEnquiries = enquiries.filter((e) => e.status === "new").length;

  function openPanel(profile: Profile, mode: PanelMode = "review") {
    setPanel({ profile, mode });
    if (mode === "review") setNotes("");
  }

  function closePanel() {
    setPanel(null);
    setNotes("");
  }

  async function handleApprove(p: Profile) {
    setBusyId(p.id);
    try {
      await setProfileStatus(p.id, "published");
      show(`${p.name} is now published in the directory.`);
      setPanel(null);
      setNotes("");
      load();
    } catch {
      show("Couldn't approve this profile — try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmPanel() {
    if (!panel || panel.mode === "review" || !notes.trim()) return;
    const { profile, mode } = panel;
    setBusyId(profile.id);
    try {
      if (mode === "reject") {
        await setProfileStatus(profile.id, "rejected", { rejectionReason: notes.trim() });
        show(`${profile.name}'s profile was rejected.`);
      } else {
        await setProfileStatus(profile.id, "changes_requested", { reviewerNotes: notes.trim() });
        show(`Changes requested from ${profile.name}.`);
      }
      closePanel();
      load();
    } catch {
      show("Couldn't save the review — try again.", "error");
    } finally {
      setBusyId(null);
    }
  }

  function supplierName(id: string) {
    return allProfiles.find((p) => p.id === id)?.name ?? "Removed supplier";
  }

  const loading = pending === null && !error;
  const p = panel?.profile;

  return (
    <div className="wrap max-w-6xl pb-24 pt-28 sm:pt-36">
      <div className="mb-9">
        <p className="eyebrow">Review team workspace</p>
        <h1 className="mt-4 font-display text-[clamp(1.7rem,3vw,2.25rem)] leading-[1.08] tracking-[-0.03em]">
          Listing review.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-dim">
          Check supplier submissions against listing requirements. Published suppliers appear in the public directory
          and can receive quote requests.
        </p>
      </div>

      {error && <ErrorState onRetry={load} />}

      {!error && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total suppliers", value: allProfiles.length, icon: Users, note: "All listing states" },
              { label: "Published", value: publishedCount, icon: BadgeCheck, note: "Visible in the directory" },
              { label: "Pending review", value: pending?.length ?? 0, icon: ShieldAlert, note: "Waiting on a decision" },
              { label: "Quote requests", value: enquiries.length, icon: Inbox, note: `${newEnquiries} still new` },
            ].map((s) => (
              <div key={s.label} className="panel p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-mute">{s.label}</p>
                  <s.icon className="h-4 w-4 text-ink-dim" strokeWidth={1.6} aria-hidden="true" />
                </div>
                <p className="tabular mt-2 font-display text-[28px] leading-none text-ink">{loading ? "–" : s.value}</p>
                <p className="mt-2 text-xs text-ink-dim">{s.note}</p>
              </div>
            ))}
          </div>

          <section className="mt-12">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Queue</p>
                <h2 className="mt-2 font-display text-[21px] leading-tight tracking-[-0.01em] sm:text-[22px]">Pending review</h2>
              </div>
              <span className="tabular text-xs text-ink-dim">{pending?.length ?? 0} waiting</span>
            </div>

            {loading && (
              <div className="panel overflow-hidden p-4">
                <table className="w-full">
                  <TableSkeleton rows={3} columns={5} />
                </table>
              </div>
            )}

            {!loading && pending !== null && pending.length === 0 && (
              <InboxEmptyState
                title="No suppliers are waiting on review."
                description="Submitted supplier profiles show up here with their full equipment inventory and quote basis."
              />
            )}

            {!loading && pending !== null && pending.length > 0 && (
              <div className="panel overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-ink/10 text-left text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">
                      <th className="px-5 py-3.5 font-medium">Submitted</th>
                      <th className="px-4 py-3.5 font-medium">Company</th>
                      <th className="px-4 py-3.5 font-medium">Category</th>
                      <th className="px-4 py-3.5 font-medium">Reviewer</th>
                      <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((item) => (
                      <tr key={item.id} className="border-b border-ink/10 transition-colors last:border-b-0 hover:bg-ink/[0.03]">
                        <td className="whitespace-nowrap px-5 py-3.5 text-ink-dim">{timeAgo(item.updatedAt)}</td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-ink">{item.name}</p>
                          <p className="text-xs text-ink-mute">{item.region || "Region not set"}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Tag label={item.category} />
                        </td>
                        <td className="px-4 py-3.5 text-ink-dim">Unassigned</td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="secondary" onClick={() => openPanel(item, "review")}>
                              Review
                            </Button>
                            <Button size="sm" disabled={busyId === item.id} onClick={() => handleApprove(item)}>
                              {busyId === item.id ? "Publishing…" : "Approve"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="mt-12">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Oversight</p>
                <h2 className="mt-2 font-display text-[21px] leading-tight tracking-[-0.01em] sm:text-[22px]">Recent quote requests</h2>
              </div>
              <span className="tabular text-xs text-ink-dim">{enquiries.length} total</span>
            </div>

            {!loading && enquiries.length === 0 && (
              <InboxEmptyState title="No quote requests yet." description="Planner requests appear here as soon as they are sent." />
            )}

            {!loading && enquiries.length > 0 && (
              <div className="panel overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="border-b border-ink/10 text-left text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">
                      <th className="px-5 py-3.5 font-medium">Sent</th>
                      <th className="px-4 py-3.5 font-medium">Supplier</th>
                      <th className="px-4 py-3.5 font-medium">Planner</th>
                      <th className="px-4 py-3.5 font-medium">Event date</th>
                      <th className="px-4 py-3.5 text-right font-medium">Headcount</th>
                      <th className="px-5 py-3.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.slice(0, 8).map((e) => (
                      <tr key={e.id} className="border-b border-ink/10 transition-colors last:border-b-0 hover:bg-ink/[0.03]">
                        <td className="whitespace-nowrap px-5 py-3.5 text-ink-dim">{timeAgo(e.createdAt)}</td>
                        <td className="px-4 py-3.5 font-medium text-ink">{supplierName(e.profileId)}</td>
                        <td className="px-4 py-3.5">
                          <p className="text-ink/90">{e.customerName}</p>
                          <p className="text-xs text-ink-mute">{e.customerEmail}</p>
                        </td>
                        <td className="tabular whitespace-nowrap px-4 py-3.5 text-ink-dim">{formatDay(e.eventDate)}</td>
                        <td className="tabular px-4 py-3.5 text-right text-ink/90">{e.headcount.toLocaleString("en-US")}</td>
                        <td className="px-5 py-3.5">
                          <EnquiryStatusPill status={e.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <SidePanel
        open={!!panel}
        onClose={closePanel}
        eyebrow={panel?.mode === "review" ? "Listing review" : panel?.mode === "reject" ? "Reject listing" : "Request changes"}
        title={panel?.mode === "review" ? (p?.name ?? "") : panel?.mode === "reject" ? "Reason for rejection" : "Notes for the supplier"}
        footer={
          p ? (
            panel?.mode === "review" ? (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button variant="danger" size="sm" disabled={busyId === p.id} onClick={() => openPanel(p, "reject")}>
                  Reject
                </Button>
                <Button variant="secondary" size="sm" disabled={busyId === p.id} onClick={() => openPanel(p, "changes")}>
                  Request changes
                </Button>
                <Button size="sm" disabled={busyId === p.id} onClick={() => handleApprove(p)}>
                  {busyId === p.id ? "Publishing…" : "Approve & publish"}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button variant="ghost" size="sm" disabled={busyId === p.id} onClick={() => openPanel(p, "review")}>
                  Back to review
                </Button>
                <Button
                  variant={panel?.mode === "reject" ? "danger" : "primary"}
                  size="sm"
                  disabled={!notes.trim() || busyId === p.id}
                  onClick={handleConfirmPanel}
                >
                  {busyId === p.id ? "Saving…" : panel?.mode === "reject" ? "Confirm rejection" : "Send request"}
                </Button>
              </div>
            )
          ) : null
        }
      >
        {p && panel?.mode === "review" && (
          <div className="space-y-4">
            <div>
              <p className="text-base text-ink/85">{p.tagline || "No tagline provided."}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Tag label={p.category} />
                <StatusBadge status={p.status} />
                <AvailabilityBadge status={p.availabilityStatus} />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-lg border border-ink/10 bg-ink/[0.025] p-4 text-sm">
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Region</dt>
                <dd className="mt-1 text-ink/90">{p.region || "Not set"}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Crew size</dt>
                <dd className="tabular mt-1 text-ink/90">{p.crewSize} people</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Quote basis</dt>
                <dd className="mt-1 text-ink/90">{formatQuoteBasis(p.quoteBasis)}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Starting price</dt>
                <dd className="tabular mt-1 text-ink-dim">{quoteContext(p)}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Response time</dt>
                <dd className="mt-1 text-ink/90">{p.responseTime}</dd>
              </div>
              <div>
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-mute">Capacity</dt>
                <dd className="tabular mt-1 text-ink/90">
                  {p.capacity ? `${p.capacity.min}–${p.capacity.max} guests` : "Not capacity-bound"}
                </dd>
              </div>
            </dl>

            <ReviewField label="Capability summary">{p.capabilitySummary || "Not provided."}</ReviewField>
            <ReviewField label="Company bio">{p.bio || "Not provided."}</ReviewField>
            {p.occasions.length > 0 && (
              <ReviewField label="Occasions">
                <div className="flex flex-wrap gap-1.5">
                  {p.occasions.map((o) => (
                    <span key={o} className="rounded-[12px] border border-ink/10 px-2.5 py-1 text-xs text-ink-dim">
                      {o}
                    </span>
                  ))}
                </div>
              </ReviewField>
            )}
            <ReviewField label={`Equipment inventory (${p.equipmentInventory.length})`}>
              {p.equipmentInventory.length === 0 ? (
                <p className="text-ink-dim">None listed.</p>
              ) : (
                <ul className="divide-y divide-ink/10">
                  {p.equipmentInventory.map((item, i) => (
                    <li key={`${item.item}-${i}`} className="flex items-baseline justify-between gap-4 py-2 first:pt-0">
                      <span>
                        {item.item}
                        {item.specNotes ? <span className="text-ink-dim"> — {item.specNotes}</span> : null}
                      </span>
                      <span className="tabular shrink-0 text-ink-dim">×{item.quantity.toLocaleString("en-US")}</span>
                    </li>
                  ))}
                </ul>
              )}
            </ReviewField>
            <ReviewField label={`Past events (${p.pastEvents.length})`}>
              {p.pastEvents.length === 0 ? (
                <p className="text-ink-dim">None listed.</p>
              ) : (
                <ul className="space-y-3">
                  {p.pastEvents.map((ev) => (
                    <li key={ev.id} className="rounded-lg border border-ink/10 p-3">
                      <p className="font-medium text-ink">
                        {ev.title || "Untitled event"}{" "}
                        <span className="font-normal text-ink-dim">
                          · {ev.year}
                          {ev.location ? ` · ${ev.location}` : ""}
                          {ev.headcount ? ` · ${ev.headcount.toLocaleString("en-US")} guests` : ""}
                        </span>
                      </p>
                      {ev.summary && <p className="mt-1 text-xs leading-relaxed text-ink-dim">{ev.summary}</p>}
                      <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-ink-mute">
                        {ev.images.length} album image{ev.images.length === 1 ? "" : "s"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </ReviewField>
          </div>
        )}

        {p && panel && panel.mode !== "review" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-ink/10 bg-ink/[0.025] p-4 text-sm">
              {panel.mode === "reject" ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink-dim" strokeWidth={2} aria-hidden="true" />
              )}
              <p className="leading-relaxed text-ink-dim">
                {panel.mode === "reject"
                  ? `${p.name} will see this reason on their dashboard. The listing stays out of the public directory.`
                  : `${p.name} will see these notes on their dashboard and in this workspace after they resubmit.`}
              </p>
            </div>
            <div>
              <label htmlFor="review-notes" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-ink-dim">
                {panel.mode === "reject" ? "Reason for rejection" : "What needs to change"} <span className="text-danger">*</span>
              </label>
              <Textarea
                id="review-notes"
                rows={6}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  panel.mode === "reject"
                    ? "Explain which listing requirements this profile does not meet."
                    : "Describe the updates needed before resubmission."
                }
                error={!notes.trim() ? "Notes are required." : undefined}
              />
              <p className="mt-1.5 text-xs text-ink-mute">Notes are required before you can continue.</p>
            </div>
            <div className="rounded-lg border border-ink/10 p-3 text-xs text-ink-dim">
              Submitting as: <span className="text-ink/85">{p.name}</span> · {p.category} · submitted {timeAgo(p.updatedAt)}
            </div>
          </div>
        )}
      </SidePanel>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGate allow={["admin"]}>
      <AdminContent />
    </RoleGate>
  );
}
