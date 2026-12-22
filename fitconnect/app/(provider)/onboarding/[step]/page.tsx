"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import { CERTIFICATION_OPTIONS, SPECIALTY_OPTIONS, type DeliveryMode, type Profile } from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: "1", label: "Basic Info" },
  { id: "2", label: "Certifications" },
  { id: "3", label: "Pricing" },
  { id: "4", label: "Photos" },
  { id: "5", label: "Review" },
];

interface DraftState {
  name: string;
  tagline: string;
  bio: string;
  yearsExperience: number;
  city: string;
  region: string;
  deliveryMode: DeliveryMode;
  certifications: string[];
  specialties: string[];
  pricingLabel: string;
  pricingAmount: number;
  avatarUrl: string;
  heroImageUrl: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  tagline: "",
  bio: "",
  yearsExperience: 1,
  city: "",
  region: "",
  deliveryMode: "in-person",
  certifications: [],
  specialties: [],
  pricingLabel: "1:1 Coaching Session",
  pricingAmount: 75,
  avatarUrl: "https://i.pravatar.cc/200?img=15",
  heroImageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80",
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
          yearsExperience: p.yearsExperience,
          city: p.location?.city ?? "",
          region: p.location?.region ?? "",
          deliveryMode: p.deliveryMode,
          certifications: p.certifications,
          specialties: p.specialties,
          pricingLabel: p.pricing[0]?.sessionType ?? EMPTY_DRAFT.pricingLabel,
          pricingAmount: p.pricing[0]?.price ?? EMPTY_DRAFT.pricingAmount,
          avatarUrl: p.avatarUrl,
          heroImageUrl: p.heroImageUrl,
        });
      }
    });
  }, [user]);

  if (!user) return null;

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <Skeleton className="h-8 w-1/3 mb-6" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  async function persist(goToStep?: number) {
    setSaving(true);
    try {
      await saveProfileDraft(user!.id, {
        name: draft.name || "Untitled Trainer",
        tagline: draft.tagline,
        bio: draft.bio,
        yearsExperience: draft.yearsExperience,
        location: draft.city ? { city: draft.city, region: draft.region } : null,
        deliveryMode: draft.deliveryMode,
        certifications: draft.certifications,
        specialties: draft.specialties,
        pricing: [{ sessionType: draft.pricingLabel, price: draft.pricingAmount, unit: "session" }],
        avatarUrl: draft.avatarUrl,
        heroImageUrl: draft.heroImageUrl,
        responseTimeHours: profile?.responseTimeHours ?? 24,
      });
      if (goToStep) router.push(`/onboarding/${goToStep}`);
    } catch {
      show("Couldn't save your draft — try again in a moment.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    setSaving(true);
    try {
      const saved = await saveProfileDraft(user!.id, {
        name: draft.name || "Untitled Trainer",
        tagline: draft.tagline,
        bio: draft.bio,
        yearsExperience: draft.yearsExperience,
        location: draft.city ? { city: draft.city, region: draft.region } : null,
        deliveryMode: draft.deliveryMode,
        certifications: draft.certifications,
        specialties: draft.specialties,
        pricing: [{ sessionType: draft.pricingLabel, price: draft.pricingAmount, unit: "session" }],
        avatarUrl: draft.avatarUrl,
        heroImageUrl: draft.heroImageUrl,
        responseTimeHours: profile?.responseTimeHours ?? 24,
      });
      await submitProfileForReview(saved.id);
      show("Profile submitted for review. We'll notify you once it's been reviewed.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function toggleTag(key: "certifications" | "specialties", value: string) {
    setDraft((d) => ({
      ...d,
      [key]: d[key].includes(value) ? d[key].filter((x) => x !== value) : [...d[key], value],
    }));
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      <h1 className="font-display mb-2 text-3xl font-bold">Build Your Fighter Card</h1>
      <p className="mb-8 text-sm text-text-muted">
        Clients see exactly what you fill in here. Finish all five steps to submit for review.
      </p>

      {/* Progress bar */}
      <div className="mb-10 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex flex-1 items-center gap-2">
            <Link
              href={`/onboarding/${s.id}`}
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-stat text-xs font-bold",
                Number(s.id) < step
                  ? "border-neon-lime bg-neon-lime text-bg-base"
                  : Number(s.id) === step
                  ? "border-neon-lime text-neon-lime"
                  : "border-border-subtle text-text-muted"
              )}
            >
              {Number(s.id) < step ? <Check className="h-4 w-4" /> : s.id}
            </Link>
            {i < STEPS.length - 1 && (
              <div
                className={cn("h-1 flex-1 rounded-full", Number(s.id) < step ? "bg-neon-lime" : "bg-border-subtle")}
              />
            )}
          </div>
        ))}
      </div>
      <p className="font-display mb-6 -mt-6 text-sm font-bold uppercase tracking-wide text-neon-lime">
        Step {step} — {STEPS[step - 1]?.label}
      </p>

      <div className="space-y-5 rounded-[12px] border border-border-subtle bg-bg-surface p-6">
        {step === 1 && (
          <>
            <FieldWrap label="Display name" htmlFor="name">
              <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Tagline" htmlFor="tagline" hint="One sentence — what makes you different.">
              <Input id="tagline" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Bio" htmlFor="bio">
              <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
            </FieldWrap>
            <div className="grid grid-cols-2 gap-4">
              <FieldWrap label="Years experience" htmlFor="years">
                <Input
                  id="years"
                  type="number"
                  min={0}
                  value={draft.yearsExperience}
                  onChange={(e) => setDraft({ ...draft, yearsExperience: Number(e.target.value) })}
                />
              </FieldWrap>
              <FieldWrap label="Delivery mode" htmlFor="mode">
                <Select
                  id="mode"
                  value={draft.deliveryMode}
                  onChange={(e) => setDraft({ ...draft, deliveryMode: e.target.value as DeliveryMode })}
                >
                  <option value="in-person">In-Person</option>
                  <option value="online">Online</option>
                  <option value="hybrid">Hybrid</option>
                </Select>
              </FieldWrap>
            </div>
            {draft.deliveryMode !== "online" && (
              <div className="grid grid-cols-2 gap-4">
                <FieldWrap label="City" htmlFor="city">
                  <Input id="city" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Region / State" htmlFor="region">
                  <Input id="region" value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })} />
                </FieldWrap>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Certifications</p>
              <div className="flex flex-wrap gap-2">
                {CERTIFICATION_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleTag("certifications", c)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      draft.certifications.includes(c)
                        ? "border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
                        : "border-border-subtle text-text-muted hover:text-text-primary"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Specialties</p>
              <div className="flex flex-wrap gap-2">
                {SPECIALTY_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleTag("specialties", s)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      draft.specialties.includes(s)
                        ? "border-neon-magenta bg-neon-magenta/10 text-neon-magenta"
                        : "border-border-subtle text-text-muted hover:text-text-primary"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <div className="grid grid-cols-2 gap-4">
            <FieldWrap label="Session type" htmlFor="pricingLabel">
              <Input
                id="pricingLabel"
                value={draft.pricingLabel}
                onChange={(e) => setDraft({ ...draft, pricingLabel: e.target.value })}
              />
            </FieldWrap>
            <FieldWrap label="Price (USD)" htmlFor="pricingAmount">
              <Input
                id="pricingAmount"
                type="number"
                min={0}
                value={draft.pricingAmount}
                onChange={(e) => setDraft({ ...draft, pricingAmount: Number(e.target.value) })}
              />
            </FieldWrap>
          </div>
        )}

        {step === 4 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldWrap label="Avatar image URL" htmlFor="avatarUrl" hint="Paste a square headshot URL.">
              <Input id="avatarUrl" value={draft.avatarUrl} onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Hero / banner image URL" htmlFor="heroImageUrl" hint="A wide action shot for your profile banner.">
              <Input id="heroImageUrl" value={draft.heroImageUrl} onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })} />
            </FieldWrap>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 text-sm">
            <ReviewRow label="Name" value={draft.name} />
            <ReviewRow label="Tagline" value={draft.tagline} />
            <ReviewRow label="Delivery" value={draft.deliveryMode} />
            <ReviewRow label="Specialties" value={draft.specialties.join(", ") || "—"} />
            <ReviewRow label="Certifications" value={draft.certifications.join(", ") || "—"} />
            <ReviewRow label="Pricing" value={`${draft.pricingLabel} — $${draft.pricingAmount}`} />
            <p className="pt-2 text-xs text-text-muted">
              Submitting sends your profile to our review team. You&apos;ll be notified once it&apos;s approved,
              rejected, or sent back with change requests.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="ghost" disabled={step === 1 || saving} onClick={() => persist(step - 1)}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
        {step < 5 ? (
          <Button disabled={saving} onClick={() => persist(step + 1)}>
            {saving ? "Saving…" : "Save & Continue"} <ChevronRight className="h-4 w-4" />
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
    <div className="flex justify-between gap-4 border-b border-border-subtle pb-2">
      <span className="text-text-muted">{label}</span>
      <span className="text-right font-semibold">{value}</span>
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
