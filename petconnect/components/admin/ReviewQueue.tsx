"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Clock, Eye, MapPin, ShieldCheck, XCircle } from "lucide-react";
import { getPendingProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { Pill, SpeciesPill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatPrice, timeAgo } from "@/lib/utils";

const ACTOR = { name: "PetConnect Care Team", role: "admin" as const };

type Decision = { profile: Profile; mode: "changes" | "reject" } | null;

export function ReviewQueue({ onChanged }: { onChanged?: () => void }) {
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [preview, setPreview] = useState<Profile | null>(null);
  const [decision, setDecision] = useState<Decision>(null);
  const [providerMessage, setProviderMessage] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [working, setWorking] = useState(false);
  const { show } = useToast();

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getPendingProfiles()
      .then((p) => {
        setPending(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  async function handleApprove(p: Profile) {
    setWorking(true);
    try {
      await setProfileStatus(p.id, "published", { internalNote: "Approved during review.", actor: ACTOR });
      show(`${p.name} is now live — pet owners can find them!`);
      setPreview(null);
      load();
      onChanged?.();
    } catch {
      show("Couldn't approve this profile — try again.", "error");
    } finally {
      setWorking(false);
    }
  }

  async function handleConfirmDecision() {
    if (!decision) return;
    setWorking(true);
    try {
      const p = decision.profile;
      if (decision.mode === "reject") {
        await setProfileStatus(p.id, "rejected", {
          rejectionReason: providerMessage,
          internalNote: internalNote || providerMessage,
          actor: ACTOR,
        });
        show(`${p.name}'s profile was not approved.`);
      } else {
        await setProfileStatus(p.id, "changes_requested", {
          reviewerNotes: providerMessage,
          internalNote: internalNote || providerMessage,
          actor: ACTOR,
        });
        show(`We asked ${p.name} for a few changes.`);
      }
      setDecision(null);
      setPreview(null);
      setProviderMessage("");
      setInternalNote("");
      load();
      onChanged?.();
    } catch {
      show("That action didn't go through — try again.", "error");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl">Pending Review ({pending?.length ?? 0})</h2>
        <p className="text-xs text-ink-secondary">Check details, media and credentials, then approve or send feedback.</p>
      </div>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <div>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState title="All caught up!" description="No providers are waiting on review right now." />
      )}

      <div className="space-y-4">
        {pending?.map((p) => (
          <article key={p.id} className="card-soft overflow-hidden bg-bg-surface">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full">
                <Image src={p.avatarUrl} alt={p.contactPerson} fill className="object-cover" sizes="56px" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-semibold">{p.name}</p>
                  {p.emergencyAvailable && <Pill label="Claims emergency care" tone="danger" />}
                  {p.isRescue && <Pill label="Rescue — safeguarding check" tone="sky" />}
                </div>
                <p className="text-xs text-ink-secondary">
                  Submitted {timeAgo(p.updatedAt)} · {p.location.city}, {p.location.region} · {p.providerType}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.serviceTypes.map((s) => (
                    <Pill key={s} label={s} tone="coral" />
                  ))}
                  {p.licenses.length === 0 && <Pill label="No credentials submitted" tone="sand" />}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPreview(p)}>
                  <Eye className="h-4 w-4" /> Review details
                </Button>
                <Button size="sm" disabled={working} onClick={() => handleApprove(p)}>
                  Approve
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Full profile preview */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.name ?? ""} size="lg">
        {preview && (
          <div className="space-y-5 text-sm">
            <div className="relative h-40 overflow-hidden rounded-[20px]">
              <Image src={preview.heroImageUrl} alt={`${preview.name} cover photo`} fill className="object-cover" sizes="640px" />
            </div>
            <p className="text-ink-secondary">{preview.tagline}</p>
            <p className="leading-relaxed text-ink-secondary">{preview.bio}</p>

            <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-[20px] bg-sand-surface p-4 text-xs sm:grid-cols-2">
              <p><span className="font-semibold">Contact:</span> {preview.contactPerson}</p>
              <p><span className="font-semibold">Email:</span> {preview.email}</p>
              <p><span className="font-semibold">Phone:</span> {preview.phone}</p>
              <p className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {preview.address}</p>
              <p><span className="font-semibold">Hours:</span> {preview.openingHours}</p>
              <p><span className="font-semibold">Service areas:</span> {preview.serviceAreas.join(", ")}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold">Species</p>
                <div className="flex flex-wrap gap-1.5">
                  {preview.speciesCovered.map((s) => (
                    <SpeciesPill key={s} label={s} />
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold">Starting price</p>
                <p className="text-ink-secondary">
                  {formatPrice(preview.pricing.startingPrice)} {preview.pricing.unit}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold">Services offered</p>
              <div className="flex flex-wrap gap-1.5">
                {preview.servicesOffered.map((s) => (
                  <Pill key={s} label={s} tone="sand" />
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold">Amenities &amp; facilities</p>
              <div className="flex flex-wrap gap-1.5">
                {preview.amenities.map((a) => (
                  <Pill key={a} label={a} tone="sage" />
                ))}
              </div>
              {(preview.vaccinationRequirements || preview.dropOffPickup) && (
                <ul className="mt-2 space-y-1 text-xs text-ink-secondary">
                  {preview.vaccinationRequirements && <li>Vaccination: {preview.vaccinationRequirements}</li>}
                  {preview.dropOffPickup && <li>Drop-off/pickup: {preview.dropOffPickup}</li>}
                </ul>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold">Credentials</p>
              {preview.licenses.length === 0 ? (
                <p className="text-xs text-ink-secondary">No credentials submitted.</p>
              ) : (
                <ul className="space-y-1.5">
                  {preview.licenses.map((l) => (
                    <li key={l.name} className="flex items-center justify-between rounded-2xl bg-sand-surface px-3 py-2 text-xs">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5 text-success-ink" /> {l.name}
                      </span>
                      <span className="text-ink-secondary">
                        {l.issuer} · {l.year}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {preview.gallery.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold">Photos</p>
                <div className="grid grid-cols-3 gap-2">
                  {preview.gallery.map((src, i) => (
                    <div key={`${src}-${i}`} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                      <Image src={src} alt={`${preview.name} photo ${i + 1}`} fill className="object-cover" sizes="200px" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {preview.emergencyAvailable && (
              <p className="rounded-2xl bg-danger-tint p-3 text-xs text-danger">
                Provider declares confirmed emergency availability. Check this claim before approving.
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-sand-surface pt-4">
              <Button variant="secondary" size="sm" disabled={working} onClick={() => setDecision({ profile: preview, mode: "changes" })}>
                <Clock className="h-4 w-4" /> Request changes
              </Button>
              <Button variant="danger" size="sm" disabled={working} onClick={() => setDecision({ profile: preview, mode: "reject" })}>
                <XCircle className="h-4 w-4" /> Reject
              </Button>
              <Button size="sm" disabled={working} onClick={() => handleApprove(preview)}>
                <CheckCircle2 className="h-4 w-4" /> Approve &amp; publish
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Decision modal */}
      <Modal
        open={!!decision}
        onClose={() => {
          setDecision(null);
          setProviderMessage("");
          setInternalNote("");
        }}
        title={decision ? (decision.mode === "reject" ? "Reject profile" : "Request changes") : ""}
      >
        {decision && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary">
              {decision.mode === "reject"
                ? `Let ${decision.profile.name} know why this profile isn't a fit for PetConnect.`
                : `Let ${decision.profile.name} know what to update before we can publish their profile.`}
            </p>
            <div>
              <label htmlFor="provider-message" className="mb-1.5 block text-sm font-semibold">
                Message to the provider (required)
              </label>
              <Textarea
                id="provider-message"
                value={providerMessage}
                onChange={(e) => setProviderMessage(e.target.value)}
                placeholder="A friendly, clear note…"
              />
            </div>
            <div>
              <label htmlFor="internal-note" className="mb-1.5 block text-sm font-semibold">
                Internal note (optional, staff only)
              </label>
              <Textarea
                id="internal-note"
                rows={2}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                placeholder="Notes for the care team…"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDecision(null)}>
                Cancel
              </Button>
              <Button
                variant={decision.mode === "reject" ? "danger" : "primary"}
                onClick={handleConfirmDecision}
                disabled={!providerMessage.trim() || working}
              >
                {working ? "Sending…" : "Send"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
