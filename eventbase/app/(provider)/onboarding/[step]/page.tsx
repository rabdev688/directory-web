"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import { CATEGORY_OPTIONS, PRICE_UNIT_OPTIONS, QUOTE_BASIS_OPTIONS } from "@/lib/types";
import type { Category, EquipmentItem, PastEvent, PriceUnit, Profile, QuoteBasis } from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn, formatQuoteBasis } from "@/lib/utils";

const STEPS = ["Company Info", "Capabilities", "Quote Basis", "Past Events", "Review"];
const FALLBACK_IMAGE = "/images/hero-main.jpg";
const RESPONSE_TIME_OPTIONS = [
  "Same business day",
  "Within 24 hours",
  "Within 1 business day",
  "Within 2 business days",
  "Within 3 business days",
];

interface DraftState {
  name: string;
  tagline: string;
  bio: string;
  category: Category;
  region: string;
  crewSize: number;
  capabilitySummary: string;
  equipmentInventory: EquipmentItem[];
  quoteBasis: QuoteBasis;
  startingPrice: number;
  priceUnit: PriceUnit;
  responseTime: string;
  pastEvents: PastEvent[];
  heroImageUrl: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  tagline: "",
  bio: "",
  category: "Venue",
  region: "",
  crewSize: 1,
  capabilitySummary: "",
  equipmentInventory: [],
  quoteBasis: "custom-quote",
  startingPrice: 0,
  priceUnit: "per event",
  responseTime: "Within 2 business days",
  pastEvents: [],
  heroImageUrl: FALLBACK_IMAGE,
};

function BuilderContent() {
  const { user } = useCurrentUser();
  const params = useParams<{ step: string }>();
  const router = useRouter();
  const { show } = useToast();
  const step = Math.min(5, Math.max(1, Number(params.step) || 1));

  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    getProfileByOwner(user.id)
      .then((p) => {
        setProfile(p);
        if (p) {
          setDraft({
            name: p.name,
            tagline: p.tagline,
            bio: p.bio,
            category: p.category,
            region: p.region,
            crewSize: p.crewSize,
            capabilitySummary: p.capabilitySummary,
            equipmentInventory: p.equipmentInventory,
            quoteBasis: p.quoteBasis,
            startingPrice: p.startingPrice,
            priceUnit: p.priceUnit,
            responseTime: p.responseTime,
            pastEvents: p.pastEvents,
            heroImageUrl: p.heroImageUrl,
          });
        }
      })
      .catch(() => setLoadError(true));
  }, [user, reloadKey]);

  if (!user) return null;

  if (loadError) {
    return (
      <div className="wrap max-w-3xl pb-24 pt-32 text-center">
        <p className="text-sm text-ink-dim">We couldn&apos;t load your profile draft.</p>
        <Button
          className="mt-4"
          size="sm"
          onClick={() => {
            setLoadError(false);
            setReloadKey((k) => k + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="wrap max-w-5xl pb-24 pt-32" aria-hidden="true">
        <Skeleton className="mb-6 h-3 w-28" />
        <Skeleton className="mb-10 h-12 w-2/3 rounded-lg" />
        <div className="grid gap-8 sm:grid-cols-[200px_1fr]">
          <div className="space-y-3">
            <Skeleton className="h-8 w-full rounded-md" />
            <Skeleton className="h-8 w-full rounded-md" />
            <Skeleton className="h-8 w-full rounded-md" />
            <Skeleton className="h-8 w-full rounded-md" />
            <Skeleton className="h-8 w-full rounded-md" />
          </div>
          <Skeleton className="h-96 w-full rounded-panel" />
        </div>
      </div>
    );
  }

  const existing = profile;

  function buildPayload() {
    return {
      name: draft.name.trim() || "Unnamed Supplier",
      tagline: draft.tagline.trim(),
      bio: draft.bio.trim(),
      heroImageUrl: draft.heroImageUrl || FALLBACK_IMAGE,
      category: draft.category,
      equipmentInventory: draft.equipmentInventory
        .filter((item) => item.item.trim() !== "")
        .map((item) => ({ ...item, item: item.item.trim(), specNotes: item.specNotes?.trim() || undefined })),
      crewSize: Number.isFinite(draft.crewSize) ? Math.max(0, draft.crewSize) : 0,
      capabilitySummary: draft.capabilitySummary.trim(),
      quoteBasis: draft.quoteBasis,
      startingPrice: Number.isFinite(draft.startingPrice) ? Math.max(0, draft.startingPrice) : 0,
      priceUnit: draft.priceUnit,
      responseTime: draft.responseTime.trim() || "Within 2 business days",
      capacity: existing?.capacity,
      region: draft.region.trim(),
      pastEvents: draft.pastEvents
        .filter((ev) => ev.title.trim() !== "" || ev.summary.trim() !== "")
        .map((ev) => ({
          ...ev,
          title: ev.title.trim(),
          location: ev.location.trim(),
          summary: ev.summary.trim(),
          year: Number.isFinite(ev.year) ? ev.year : new Date().getFullYear(),
          images: ev.images.length > 0 ? ev.images : [draft.heroImageUrl || FALLBACK_IMAGE],
        })),
      availabilityStatus: existing?.availabilityStatus ?? ("available" as const),
      rating: existing?.rating ?? 0,
      reviewCount: existing?.reviewCount ?? 0,
      reviews: existing?.reviews ?? [],
      verified: existing?.verified ?? false,
      verification: existing?.verification,
      occasions: existing?.occasions ?? [],
      highlights: existing?.highlights ?? [],
    };
  }

  function validateStep1() {
    if (!draft.name.trim()) {
      show("Add your company name to continue.", "error");
      return false;
    }
    return true;
  }

  async function persist(goToStep?: number) {
    if (goToStep && goToStep > 1 && !validateStep1()) {
      if (step !== 1) router.push("/onboarding/1");
      return;
    }
    setSaving(true);
    try {
      await saveProfileDraft(user!.id, buildPayload());
      if (goToStep) router.push(`/onboarding/${goToStep}`);
    } catch {
      show("Couldn't save your progress — check the fields and try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    if (!validateStep1()) {
      router.push("/onboarding/1");
      return;
    }
    if (!draft.capabilitySummary.trim()) {
      show("Add a capability summary before you submit.", "error");
      router.push("/onboarding/2");
      return;
    }
    if (!draft.region.trim()) {
      show("Add your region before you submit.", "error");
      router.push("/onboarding/1");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveProfileDraft(user!.id, buildPayload());
      await submitProfileForReview(saved.id);
      show("Supplier profile submitted for review.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function addEquipment() {
    setDraft((d) => ({ ...d, equipmentInventory: [...d.equipmentInventory, { item: "", quantity: 1, specNotes: "" }] }));
  }

  function updateEquipment(i: number, patch: Partial<EquipmentItem>) {
    setDraft((d) => ({
      ...d,
      equipmentInventory: d.equipmentInventory.map((item, idx) => (idx === i ? { ...item, ...patch } : item)),
    }));
  }

  function removeEquipment(i: number) {
    setDraft((d) => ({ ...d, equipmentInventory: d.equipmentInventory.filter((_, idx) => idx !== i) }));
  }

  function addPastEvent() {
    setDraft((d) => ({
      ...d,
      pastEvents: [
        ...d.pastEvents,
        {
          id: `ev-${Date.now()}`,
          title: "",
          location: "",
          year: new Date().getFullYear(),
          summary: "",
          images: [d.heroImageUrl || FALLBACK_IMAGE],
        },
      ],
    }));
  }

  function updatePastEvent(i: number, patch: Partial<PastEvent>) {
    setDraft((d) => ({ ...d, pastEvents: d.pastEvents.map((ev, idx) => (idx === i ? { ...ev, ...patch } : ev)) }));
  }

  function removePastEvent(i: number) {
    setDraft((d) => ({ ...d, pastEvents: d.pastEvents.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="wrap max-w-5xl pb-24 pt-28 sm:pt-36">
      <div className="mb-9">
        <p className="eyebrow">Supplier workspace</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(1.7rem,3vw,2.25rem)] leading-[1.08] tracking-[-0.03em]">
          Complete your supplier profile.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-dim">
          Finish all five steps and submit your profile for internal review. You can save a draft and come back at any
          step.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[200px_1fr]">
        <nav aria-label="Profile steps" className="hidden h-fit space-y-1 sm:sticky sm:top-28 sm:block">
          <p className="eyebrow mb-3 px-3">Steps</p>
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const current = n === step;
            return (
              <div
                key={label}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition-colors",
                  current ? "bg-ink/[0.06] font-medium text-ink" : "text-ink-dim"
                )}
              >
                <span
                  className={cn(
                    "tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-[12px] border text-[10.5px]",
                    done
                      ? "border-ink/20 bg-signal text-signal-ink"
                      : current
                        ? "border-ink/20 text-ink-dim"
                        : "border-ink/10 text-ink-mute"
                  )}
                >
                  {done ? <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" /> : n}
                </span>
                {label}
              </div>
            );
          })}
        </nav>

        <div className="min-w-0">
          <div className="panel p-5 sm:p-7">
            <p className="eyebrow tabular sm:hidden">
              Step 0{step} / 05
            </p>
            <p className="eyebrow tabular hidden text-ink-dim sm:block">Step 0{step} / 05</p>
            <h2 className="mb-6 mt-2 font-display text-[21px] leading-tight tracking-[-0.01em] sm:text-[22px]">
              {STEPS[step - 1]}
            </h2>

            {step === 1 && (
              <div className="space-y-4">
                <FieldWrap label="Company name" htmlFor="name">
                  <Input
                    id="name"
                    value={draft.name}
                    placeholder="e.g. Harbor Pavilion Conference Center"
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                </FieldWrap>
                <FieldWrap label="Tagline" htmlFor="tagline" hint="One line planners will see on your card.">
                  <Input
                    id="tagline"
                    value={draft.tagline}
                    placeholder="e.g. Waterfront conference venue with in-house AV"
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  />
                </FieldWrap>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldWrap label="Category" htmlFor="category">
                    <Select
                      id="category"
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </FieldWrap>
                  <FieldWrap label="Region" htmlFor="region">
                    <Input
                      id="region"
                      value={draft.region}
                      placeholder="e.g. Seattle, WA"
                      onChange={(e) => setDraft({ ...draft, region: e.target.value })}
                    />
                  </FieldWrap>
                </div>
                <FieldWrap label="Company bio" htmlFor="bio" hint="Background, history and how your team works.">
                  <Textarea id="bio" rows={4} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
                </FieldWrap>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <FieldWrap label="Capability summary" htmlFor="capabilitySummary" hint="2–3 concise, factual sentences.">
                  <Textarea
                    id="capabilitySummary"
                    rows={4}
                    value={draft.capabilitySummary}
                    placeholder="What you deliver, for whom, and what makes your operation reliable."
                    onChange={(e) => setDraft({ ...draft, capabilitySummary: e.target.value })}
                  />
                </FieldWrap>
                <FieldWrap label="Crew size" htmlFor="crewSize" hint="People on a standard booking.">
                  <Input
                    id="crewSize"
                    type="number"
                    min={0}
                    className="sm:max-w-[200px]"
                    value={draft.crewSize}
                    onChange={(e) => setDraft({ ...draft, crewSize: Number(e.target.value) })}
                  />
                </FieldWrap>
                <div>
                  <p className="mb-1 text-[13px] font-medium text-ink/90">Equipment inventory</p>
                  <p className="mb-3 text-xs text-ink-dim">List the kit you own and deploy. Planners search this list.</p>
                  <div className="space-y-3">
                    {draft.equipmentInventory.map((item, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-1 gap-2 rounded-lg border border-ink/10 p-3 sm:grid-cols-[2fr_1fr_2fr_auto] sm:items-end"
                      >
                        <FieldWrap label="Item">
                          <Input value={item.item} onChange={(e) => updateEquipment(i, { item: e.target.value })} />
                        </FieldWrap>
                        <FieldWrap label="Qty">
                          <Input
                            type="number"
                            min={0}
                            value={item.quantity}
                            onChange={(e) => updateEquipment(i, { quantity: Number(e.target.value) })}
                          />
                        </FieldWrap>
                        <FieldWrap label="Spec notes">
                          <Input value={item.specNotes ?? ""} onChange={(e) => updateEquipment(i, { specNotes: e.target.value })} />
                        </FieldWrap>
                        <button
                          type="button"
                          onClick={() => removeEquipment(i)}
                          aria-label={`Remove equipment row ${i + 1}`}
                          className="mb-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center justify-self-end rounded-full text-ink-dim transition-colors hover:text-danger sm:justify-self-auto"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <Button variant="secondary" size="sm" className="mt-3" onClick={addEquipment}>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Add equipment row
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <FieldWrap label="Quote basis" htmlFor="quoteBasis" hint="How you price most work.">
                  <Select
                    id="quoteBasis"
                    value={draft.quoteBasis}
                    onChange={(e) => setDraft({ ...draft, quoteBasis: e.target.value as QuoteBasis })}
                  >
                    {QUOTE_BASIS_OPTIONS.map((q) => (
                      <option key={q} value={q}>
                        {formatQuoteBasis(q)}
                      </option>
                    ))}
                  </Select>
                </FieldWrap>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldWrap label="Starting price (USD)" htmlFor="startingPrice" hint="Use 0 if you quote only.">
                    <Input
                      id="startingPrice"
                      type="number"
                      min={0}
                      step={50}
                      value={draft.startingPrice}
                      onChange={(e) => setDraft({ ...draft, startingPrice: Number(e.target.value) })}
                    />
                  </FieldWrap>
                  <FieldWrap label="Price unit" htmlFor="priceUnit">
                    <Select
                      id="priceUnit"
                      value={draft.priceUnit}
                      onChange={(e) => setDraft({ ...draft, priceUnit: e.target.value as PriceUnit })}
                    >
                      {PRICE_UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </Select>
                  </FieldWrap>
                </div>
                <FieldWrap label="Response time" htmlFor="responseTime" hint="Shown on your profile and quote requests.">
                  <Select
                    id="responseTime"
                    value={draft.responseTime}
                    onChange={(e) => setDraft({ ...draft, responseTime: e.target.value })}
                  >
                    {Array.from(new Set([draft.responseTime, ...RESPONSE_TIME_OPTIONS])).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                </FieldWrap>
              </div>
            )}

            {step === 4 && (
              <div>
                <p className="mb-1 text-[13px] font-medium text-ink/90">Past events and case studies</p>
                <p className="mb-4 text-xs leading-relaxed text-ink-dim">
                  Add two or three signature events. Each one becomes an album on your profile — photos are matched to
                  your hero image while your listing is in draft.
                </p>
                <div className="space-y-4">
                  {draft.pastEvents.map((ev, i) => (
                    <div key={ev.id} className="space-y-3 rounded-lg border border-ink/10 p-3.5">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_2fr_1fr_1fr_auto] sm:items-end">
                        <FieldWrap label="Title">
                          <Input value={ev.title} placeholder="e.g. Northwind Summit" onChange={(e) => updatePastEvent(i, { title: e.target.value })} />
                        </FieldWrap>
                        <FieldWrap label="Location">
                          <Input value={ev.location} placeholder="City" onChange={(e) => updatePastEvent(i, { location: e.target.value })} />
                        </FieldWrap>
                        <FieldWrap label="Year">
                          <Input type="number" value={ev.year} onChange={(e) => updatePastEvent(i, { year: Number(e.target.value) })} />
                        </FieldWrap>
                        <FieldWrap label="Headcount">
                          <Input
                            type="number"
                            min={0}
                            value={ev.headcount ?? ""}
                            onChange={(e) =>
                              updatePastEvent(i, { headcount: e.target.value === "" ? undefined : Number(e.target.value) })
                            }
                          />
                        </FieldWrap>
                        <button
                          type="button"
                          onClick={() => removePastEvent(i)}
                          aria-label={`Remove past event ${i + 1}`}
                          className="mb-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center justify-self-end rounded-full text-ink-dim transition-colors hover:text-danger sm:justify-self-auto"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      </div>
                      <FieldWrap label="Summary">
                        <Textarea rows={2} value={ev.summary} placeholder="What the brief was and how you delivered it." onChange={(e) => updatePastEvent(i, { summary: e.target.value })} />
                      </FieldWrap>
                    </div>
                  ))}
                </div>
                <Button variant="secondary" size="sm" className="mt-4" onClick={addPastEvent}>
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Add past event
                </Button>
              </div>
            )}

            {step === 5 && (
              <div>
                <dl className="divide-y divide-ink/10 text-sm">
                  <ReviewRow label="Company name" value={draft.name || "Not set"} />
                  <ReviewRow label="Tagline" value={draft.tagline || "—"} />
                  <ReviewRow label="Category" value={draft.category} />
                  <ReviewRow label="Region" value={draft.region || "Not set"} />
                  <ReviewRow label="Crew size" value={String(draft.crewSize)} />
                  <ReviewRow
                    label="Starting price"
                    value={draft.startingPrice > 0 ? `$${draft.startingPrice.toLocaleString("en-US")} ${draft.priceUnit}` : "Quote only"}
                  />
                  <ReviewRow label="Quote basis" value={formatQuoteBasis(draft.quoteBasis)} />
                  <ReviewRow label="Response time" value={draft.responseTime} />
                  <ReviewRow label="Equipment rows" value={String(buildPayload().equipmentInventory.length)} />
                  <ReviewRow label="Past events" value={String(buildPayload().pastEvents.length)} />
                  <ReviewRow label="Verification" value={existing?.verified ? "Verified — kept on file" : "Checked by EventBase on approval"} />
                </dl>
                <p className="mt-5 rounded-lg border border-ink/10 bg-ink/[0.025] px-4 py-3 text-xs leading-relaxed text-ink-dim">
                  On submit, your profile goes to the EventBase review team. If they request changes, their
                  notes appear on your dashboard and you can edit and resubmit.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            {step === 1 ? (
              <Link href="/dashboard" className="text-sm font-medium text-ink-dim transition-colors hover:text-ink">
                Cancel
              </Link>
            ) : (
              <Button variant="ghost" disabled={saving} onClick={() => persist(step - 1)}>
                Back
              </Button>
            )}
            {step < 5 ? (
              <Button disabled={saving} onClick={() => persist(step + 1)}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                    Saving…
                  </>
                ) : (
                  "Save & continue"
                )}
              </Button>
            ) : (
              <Button disabled={saving} onClick={handleSubmitForReview}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                    Submitting…
                  </>
                ) : (
                  "Submit for review"
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 py-2.5">
      <dt className="shrink-0 text-ink-dim">{label}</dt>
      <dd className="text-right font-medium text-ink/90">{value}</dd>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <RoleGate allow={["provider"]}>
      <BuilderContent />
    </RoleGate>
  );
}
