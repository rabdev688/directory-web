"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PawPrint, Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import {
  AMENITY_OPTIONS,
  SERVICE_TYPE_OPTIONS,
  SPECIES_OPTIONS,
  type License,
  type Profile,
  type ServiceType,
} from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const STEPS = ["Basic Info", "Species & Amenities", "Licenses", "Photos", "Review"];

interface DraftState {
  name: string;
  tagline: string;
  bio: string;
  city: string;
  region: string;
  yearsInPractice: number;
  teamSize: number;
  speciesCovered: string[];
  amenities: string[];
  serviceTypes: ServiceType[];
  licenses: License[];
  avatarUrl: string;
  heroImageUrl: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  tagline: "",
  bio: "",
  city: "",
  region: "",
  yearsInPractice: 1,
  teamSize: 1,
  speciesCovered: [],
  amenities: [],
  serviceTypes: [],
  licenses: [],
  avatarUrl: "https://i.pravatar.cc/300?img=68",
  heroImageUrl: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=1400&q=80",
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
          city: p.location.city,
          region: p.location.region,
          yearsInPractice: p.yearsInPractice,
          teamSize: p.teamSize,
          speciesCovered: p.speciesCovered,
          amenities: p.amenities,
          serviceTypes: p.serviceTypes,
          licenses: p.licenses,
          avatarUrl: p.avatarUrl,
          heroImageUrl: p.heroImageUrl,
        });
      }
    });
  }, [user]);

  if (!user) return null;

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14">
        <Skeleton className="mb-6 h-8 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  function buildPayload() {
    return {
      name: draft.name || "Unnamed Provider",
      tagline: draft.tagline,
      bio: draft.bio,
      location: { city: draft.city, region: draft.region },
      yearsInPractice: draft.yearsInPractice,
      teamSize: draft.teamSize,
      speciesCovered: draft.speciesCovered,
      amenities: draft.amenities,
      serviceTypes: draft.serviceTypes,
      licenses: draft.licenses,
      avatarUrl: draft.avatarUrl,
      heroImageUrl: draft.heroImageUrl,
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
      show("Thanks! Your profile is being reviewed — we'll be in touch soon.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function toggleSpecies(s: string) {
    setDraft((d) => ({ ...d, speciesCovered: d.speciesCovered.includes(s) ? d.speciesCovered.filter((x) => x !== s) : [...d.speciesCovered, s] }));
  }

  function toggleAmenity(a: string) {
    setDraft((d) => ({ ...d, amenities: d.amenities.includes(a) ? d.amenities.filter((x) => x !== a) : [...d.amenities, a] }));
  }

  function toggleServiceType(s: ServiceType) {
    setDraft((d) => ({ ...d, serviceTypes: d.serviceTypes.includes(s) ? d.serviceTypes.filter((x) => x !== s) : [...d.serviceTypes, s] }));
  }

  function addLicense() {
    setDraft((d) => ({ ...d, licenses: [...d.licenses, { name: "", issuer: "", year: new Date().getFullYear() }] }));
  }

  function updateLicense(i: number, patch: Partial<License>) {
    setDraft((d) => ({ ...d, licenses: d.licenses.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));
  }

  function removeLicense(i: number) {
    setDraft((d) => ({ ...d, licenses: d.licenses.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display mb-2 text-3xl">Tell pet owners about your practice</h1>
      <p className="mb-8 text-ink-secondary">Finish all five steps to send your profile for review.</p>

      <div className="mb-10 flex items-center justify-center gap-3">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                  done || current ? "bg-coral-primary text-white" : "bg-sand-surface text-ink-secondary"
                )}
              >
                <PawPrint className="h-4.5 w-4.5" />
              </span>
              <span className={cn("hidden text-[11px] font-semibold sm:block", current ? "text-coral-primary" : "text-ink-secondary")}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="space-y-5">
        {step === 1 && (
          <>
            <FieldWrap label="Practice / business name" htmlFor="name">
              <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Tagline" htmlFor="tagline">
              <Input id="tagline" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="About your practice" htmlFor="bio">
              <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
            </FieldWrap>
            <div className="grid grid-cols-2 gap-4">
              <FieldWrap label="City" htmlFor="city">
                <Input id="city" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
              </FieldWrap>
              <FieldWrap label="State/Region" htmlFor="region">
                <Input id="region" value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })} />
              </FieldWrap>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FieldWrap label="Years in practice" htmlFor="years">
                <Input id="years" type="number" value={draft.yearsInPractice} onChange={(e) => setDraft({ ...draft, yearsInPractice: Number(e.target.value) })} />
              </FieldWrap>
              <FieldWrap label="Team size" htmlFor="teamSize">
                <Input id="teamSize" type="number" value={draft.teamSize} onChange={(e) => setDraft({ ...draft, teamSize: Number(e.target.value) })} />
              </FieldWrap>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="space-y-7">
            <div>
              <p className="mb-2 text-sm font-semibold">Service types</p>
              <div className="flex flex-wrap gap-2">
                {SERVICE_TYPE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleServiceType(s)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold",
                      draft.serviceTypes.includes(s) ? "bg-coral-primary text-white" : "bg-sand-surface text-ink-secondary"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Species covered</p>
              <div className="flex flex-wrap gap-2">
                {SPECIES_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSpecies(s)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold",
                      draft.speciesCovered.includes(s) ? "bg-sky-tertiary text-[#1f4b58]" : "bg-sand-surface text-ink-secondary"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAmenity(a)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold",
                      draft.amenities.includes(a) ? "bg-sage-secondary text-white" : "bg-sand-surface text-ink-secondary"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            {draft.licenses.map((l, i) => (
              <div key={i} className="card-soft space-y-3 bg-bg-surface p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">License / Certification {i + 1}</p>
                  <button onClick={() => removeLicense(i)} className="text-ink-secondary hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <FieldWrap label="Name">
                  <Input value={l.name} onChange={(e) => updateLicense(i, { name: e.target.value })} placeholder="e.g. DVM License" />
                </FieldWrap>
                <div className="grid grid-cols-2 gap-3">
                  <FieldWrap label="Issuer">
                    <Input value={l.issuer} onChange={(e) => updateLicense(i, { issuer: e.target.value })} />
                  </FieldWrap>
                  <FieldWrap label="Year">
                    <Input type="number" value={l.year} onChange={(e) => updateLicense(i, { year: Number(e.target.value) })} />
                  </FieldWrap>
                </div>
              </div>
            ))}
            <Button variant="secondary" size="sm" onClick={addLicense}>
              <Plus className="h-4 w-4" /> Add License
            </Button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <FieldWrap label="Profile photo URL" htmlFor="avatarUrl" hint="Mock upload — paste any image URL for this demo.">
              <Input id="avatarUrl" value={draft.avatarUrl} onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Cover photo URL" htmlFor="heroImageUrl">
              <Input id="heroImageUrl" value={draft.heroImageUrl} onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })} />
            </FieldWrap>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 text-sm">
            <ReviewRow label="Name" value={draft.name} />
            <ReviewRow label="Service types" value={draft.serviceTypes.join(", ") || "—"} />
            <ReviewRow label="Species covered" value={draft.speciesCovered.join(", ") || "—"} />
            <ReviewRow label="Licenses" value={String(draft.licenses.length)} />
            <p className="pt-4 text-ink-secondary">
              This profile is still being reviewed and won&apos;t appear in search until our care team approves it.
            </p>
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-sand-surface pt-6">
        {step === 1 ? (
          <Link href="/dashboard" className="text-sm font-semibold text-ink-secondary">
            Cancel
          </Link>
        ) : (
          <Button variant="ghost" disabled={saving} onClick={() => persist(step - 1)}>
            ← Back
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
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-sand-surface pb-2">
      <span className="text-ink-secondary">{label}</span>
      <span className="font-semibold">{value}</span>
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
