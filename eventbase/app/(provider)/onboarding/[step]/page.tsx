"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import { CATEGORY_OPTIONS, QUOTE_BASIS_OPTIONS } from "@/lib/types";
import type { Category, EquipmentItem, PastEvent, Profile, QuoteBasis } from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatQuoteBasis, cn } from "@/lib/utils";

const STEPS = ["Company Info", "Capabilities", "Quote Basis", "Past Events", "Review"];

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
  pastEvents: PastEvent[];
  avatarUrl: string;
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
  pastEvents: [],
  avatarUrl: "https://i.pravatar.cc/300?img=81",
  heroImageUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1400&q=80",
};

function BuilderContent() {
  const { user } = useCurrentUser();
  const params = useParams<{ step: string }>();
  const router = useRouter();
  const { show } = useToast();
  const step = Number(params.step) || 1;

  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProfileByOwner(user.id).then((p) => {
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
          pastEvents: p.pastEvents,
          avatarUrl: p.avatarUrl,
          heroImageUrl: p.heroImageUrl,
        });
      }
    });
  }, [user]);

  if (!user) return null;

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Skeleton className="mb-6 h-8 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  function buildPayload() {
    return {
      name: draft.name || "Unnamed Supplier",
      tagline: draft.tagline,
      bio: draft.bio,
      category: draft.category,
      region: draft.region,
      crewSize: draft.crewSize,
      capabilitySummary: draft.capabilitySummary,
      equipmentInventory: draft.equipmentInventory,
      quoteBasis: draft.quoteBasis,
      pastEvents: draft.pastEvents,
      avatarUrl: draft.avatarUrl,
      heroImageUrl: draft.heroImageUrl,
      availabilityStatus: profile?.availabilityStatus ?? ("available" as const),
      rating: profile?.rating ?? 0,
      reviewCount: profile?.reviewCount ?? 0,
    };
  }

  async function persist(goToStep?: number) {
    setSaving(true);
    try {
      await saveProfileDraft(user!.id, buildPayload());
      if (goToStep) router.push(`/onboarding/${goToStep}`);
    } catch {
      show("Couldn't save your progress — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    setSaving(true);
    try {
      const saved = await saveProfileDraft(user!.id, buildPayload());
      await submitProfileForReview(saved.id);
      show("Capability profile submitted for review.");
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
    setDraft((d) => ({ ...d, equipmentInventory: d.equipmentInventory.map((item, idx) => (idx === i ? { ...item, ...patch } : item)) }));
  }

  function removeEquipment(i: number) {
    setDraft((d) => ({ ...d, equipmentInventory: d.equipmentInventory.filter((_, idx) => idx !== i) }));
  }

  function addPastEvent() {
    setDraft((d) => ({ ...d, pastEvents: [...d.pastEvents, { title: "", location: "", year: new Date().getFullYear() }] }));
  }

  function updatePastEvent(i: number, patch: Partial<PastEvent>) {
    setDraft((d) => ({ ...d, pastEvents: d.pastEvents.map((ev, idx) => (idx === i ? { ...ev, ...patch } : ev)) }));
  }

  function removePastEvent(i: number) {
    setDraft((d) => ({ ...d, pastEvents: d.pastEvents.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="mb-1 text-2xl font-semibold">Completing your capability profile</h1>
      <p className="mb-8 text-sm text-ink-secondary">Finish all five steps to submit your profile for internal review.</p>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[200px_1fr]">
        <nav className="space-y-1">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const current = n === step;
            return (
              <div
                key={label}
                className={cn(
                  "flex items-center gap-2 rounded-[4px] px-3 py-2 text-sm",
                  current ? "bg-accent-blue-light font-semibold text-accent-blue" : "text-ink-secondary"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border text-[11px]",
                    done ? "border-success bg-success text-white" : current ? "border-accent-blue text-accent-blue" : "border-border-default"
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : n}
                </span>
                {label}
              </div>
            );
          })}
        </nav>

        <div>
          <div className="space-y-4 rounded-[6px] border border-border-default bg-bg-surface p-5">
            {step === 1 && (
              <>
                <FieldWrap label="Company name" htmlFor="name">
                  <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Tagline" htmlFor="tagline">
                  <Input id="tagline" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Category" htmlFor="category">
                  <Select id="category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </FieldWrap>
                <FieldWrap label="Region" htmlFor="region">
                  <Input id="region" value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Company bio" htmlFor="bio">
                  <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
                </FieldWrap>
              </>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <FieldWrap label="Capability summary" htmlFor="capabilitySummary" hint="2-3 concise, factual sentences.">
                  <Textarea
                    id="capabilitySummary"
                    value={draft.capabilitySummary}
                    onChange={(e) => setDraft({ ...draft, capabilitySummary: e.target.value })}
                  />
                </FieldWrap>
                <FieldWrap label="Crew size" htmlFor="crewSize">
                  <Input
                    id="crewSize"
                    type="number"
                    value={draft.crewSize}
                    onChange={(e) => setDraft({ ...draft, crewSize: Number(e.target.value) })}
                  />
                </FieldWrap>
                <div>
                  <p className="mb-2 text-xs font-semibold">Equipment inventory</p>
                  <div className="space-y-3">
                    {draft.equipmentInventory.map((item, i) => (
                      <div key={i} className="grid grid-cols-[2fr_1fr_2fr_auto] items-end gap-2 rounded-[4px] border border-border-default p-3">
                        <FieldWrap label="Item">
                          <Input value={item.item} onChange={(e) => updateEquipment(i, { item: e.target.value })} />
                        </FieldWrap>
                        <FieldWrap label="Qty">
                          <Input type="number" value={item.quantity} onChange={(e) => updateEquipment(i, { quantity: Number(e.target.value) })} />
                        </FieldWrap>
                        <FieldWrap label="Spec notes">
                          <Input value={item.specNotes ?? ""} onChange={(e) => updateEquipment(i, { specNotes: e.target.value })} />
                        </FieldWrap>
                        <button onClick={() => removeEquipment(i)} className="mb-2 text-ink-secondary hover:text-danger">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <Button variant="secondary" size="sm" className="mt-3" onClick={addEquipment}>
                    <Plus className="h-3.5 w-3.5" /> Add Equipment Row
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <FieldWrap label="Quote basis" htmlFor="quoteBasis">
                <Select id="quoteBasis" value={draft.quoteBasis} onChange={(e) => setDraft({ ...draft, quoteBasis: e.target.value as QuoteBasis })}>
                  {QUOTE_BASIS_OPTIONS.map((q) => (
                    <option key={q} value={q}>
                      {formatQuoteBasis(q)}
                    </option>
                  ))}
                </Select>
              </FieldWrap>
            )}

            {step === 4 && (
              <div>
                <p className="mb-2 text-xs font-semibold">Past events / case studies</p>
                <div className="space-y-3">
                  {draft.pastEvents.map((ev, i) => (
                    <div key={i} className="grid grid-cols-[2fr_2fr_1fr_1fr_auto] items-end gap-2 rounded-[4px] border border-border-default p-3">
                      <FieldWrap label="Title">
                        <Input value={ev.title} onChange={(e) => updatePastEvent(i, { title: e.target.value })} />
                      </FieldWrap>
                      <FieldWrap label="Location">
                        <Input value={ev.location} onChange={(e) => updatePastEvent(i, { location: e.target.value })} />
                      </FieldWrap>
                      <FieldWrap label="Year">
                        <Input type="number" value={ev.year} onChange={(e) => updatePastEvent(i, { year: Number(e.target.value) })} />
                      </FieldWrap>
                      <FieldWrap label="Headcount">
                        <Input type="number" value={ev.headcount ?? ""} onChange={(e) => updatePastEvent(i, { headcount: Number(e.target.value) })} />
                      </FieldWrap>
                      <button onClick={() => removePastEvent(i)} className="mb-2 text-ink-secondary hover:text-danger">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button variant="secondary" size="sm" className="mt-3" onClick={addPastEvent}>
                  <Plus className="h-3.5 w-3.5" /> Add Past Event
                </Button>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-2 text-sm">
                <ReviewRow label="Company name" value={draft.name} />
                <ReviewRow label="Category" value={draft.category} />
                <ReviewRow label="Region" value={draft.region} />
                <ReviewRow label="Crew size" value={String(draft.crewSize)} />
                <ReviewRow label="Equipment rows" value={String(draft.equipmentInventory.length)} />
                <ReviewRow label="Quote basis" value={formatQuoteBasis(draft.quoteBasis)} />
                <ReviewRow label="Past events" value={String(draft.pastEvents.length)} />
                <p className="pt-4 text-ink-secondary">This supplier&apos;s capability sheet is pending internal review once submitted.</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            {step === 1 ? (
              <Link href="/dashboard" className="text-sm font-medium text-ink-secondary">
                Cancel
              </Link>
            ) : (
              <Button variant="ghost" disabled={saving} onClick={() => persist(step - 1)}>
                Back
              </Button>
            )}
            {step < 5 ? (
              <Button disabled={saving} onClick={() => persist(step + 1)}>
                {saving ? "Saving…" : "Save & Continue"}
              </Button>
            ) : (
              <Button disabled={saving} onClick={handleSubmitForReview}>
                {saving ? "Submitting…" : "Submit for Review"}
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
    <div className="flex justify-between border-b border-border-default pb-2">
      <span className="text-ink-secondary">{label}</span>
      <span className="font-medium">{value}</span>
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
