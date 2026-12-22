"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import {
  COLLABORATION_TYPE_OPTIONS,
  NICHE_OPTIONS,
  PLATFORM_OPTIONS,
  type Platform,
  type PlatformStats,
  type Profile,
  type RateCardItem,
} from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const STEPS = ["Basic Info", "Platform Stats", "Audience", "Media Kit & Rates", "Review"];

interface DraftState {
  name: string;
  tagline: string;
  bio: string;
  location: string;
  niche: string[];
  platforms: PlatformStats[];
  ageRanges: { range: string; percent: number }[];
  genderSplit: { label: string; percent: number }[];
  topLocations: { location: string; percent: number }[];
  mediaKitUrl: string;
  collaborationTypes: string[];
  rateCard: RateCardItem[];
  avatarUrl: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  tagline: "",
  bio: "",
  location: "",
  niche: [],
  platforms: [],
  ageRanges: [
    { range: "18-24", percent: 40 },
    { range: "25-34", percent: 35 },
    { range: "35+", percent: 25 },
  ],
  genderSplit: [
    { label: "Women", percent: 55 },
    { label: "Men", percent: 42 },
    { label: "Other", percent: 3 },
  ],
  topLocations: [{ location: "United States", percent: 50 }],
  mediaKitUrl: "",
  collaborationTypes: [],
  rateCard: [],
  avatarUrl: "https://i.pravatar.cc/300?img=60",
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
          location: p.location,
          niche: p.niche,
          platforms: p.platforms,
          ageRanges: p.audienceDemographics.ageRanges,
          genderSplit: p.audienceDemographics.genderSplit,
          topLocations: p.audienceDemographics.topLocations,
          mediaKitUrl: p.mediaKitUrl,
          collaborationTypes: p.collaborationTypes,
          rateCard: p.rateCard,
          avatarUrl: p.avatarUrl,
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
      name: draft.name || "Unnamed Creator",
      tagline: draft.tagline,
      bio: draft.bio,
      location: draft.location,
      niche: draft.niche,
      platforms: draft.platforms,
      audienceDemographics: {
        ageRanges: draft.ageRanges,
        genderSplit: draft.genderSplit,
        topLocations: draft.topLocations,
      },
      mediaKitUrl: draft.mediaKitUrl,
      collaborationTypes: draft.collaborationTypes,
      rateCard: draft.rateCard,
      avatarUrl: draft.avatarUrl,
    };
  }

  async function persist(goToStep?: number) {
    setSaving(true);
    try {
      await saveProfileDraft(user!.id, buildPayload());
      if (goToStep) router.push(`/onboarding/${goToStep}`);
    } catch {
      show("Couldn't save your draft — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    setSaving(true);
    try {
      const saved = await saveProfileDraft(user!.id, buildPayload());
      await submitProfileForReview(saved.id);
      show("Profile submitted for review.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function toggleNiche(n: string) {
    setDraft((d) => ({ ...d, niche: d.niche.includes(n) ? d.niche.filter((x) => x !== n) : [...d.niche, n] }));
  }

  function toggleCollabType(c: string) {
    setDraft((d) => ({
      ...d,
      collaborationTypes: d.collaborationTypes.includes(c)
        ? d.collaborationTypes.filter((x) => x !== c)
        : [...d.collaborationTypes, c],
    }));
  }

  function addPlatform() {
    setDraft((d) => ({
      ...d,
      platforms: [...d.platforms, { platform: "Instagram", handle: "", followers: 0, engagementRate: 0, avgViews: 0 }],
    }));
  }

  function updatePlatform(i: number, patch: Partial<PlatformStats>) {
    setDraft((d) => ({ ...d, platforms: d.platforms.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }));
  }

  function removePlatform(i: number) {
    setDraft((d) => ({ ...d, platforms: d.platforms.filter((_, idx) => idx !== i) }));
  }

  function addRate() {
    setDraft((d) => ({ ...d, rateCard: [...d.rateCard, { type: "", priceRange: "" }] }));
  }

  function updateRate(i: number, patch: Partial<RateCardItem>) {
    setDraft((d) => ({ ...d, rateCard: d.rateCard.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) }));
  }

  function removeRate(i: number) {
    setDraft((d) => ({ ...d, rateCard: d.rateCard.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display mb-2 text-2xl font-bold">Building Your Media Kit</h1>
      <p className="mb-8 text-sm text-ink-secondary">Complete all five steps to submit for review.</p>

      <div className="mb-10">
        <div className="mb-3 flex items-center gap-1">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < step;
            const current = n === step;
            return (
              <div key={label} className="flex flex-1 items-center">
                <div
                  className={cn(
                    "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    done && "bg-signal-violet text-white",
                    current && !done && "border-2 border-signal-violet text-signal-violet",
                    !done && !current && "border border-border-subtle text-ink-secondary"
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : n}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={cn("mx-1 h-0.5 flex-1", done ? "bg-signal-violet" : "bg-border-subtle")} />
                )}
              </div>
            );
          })}
        </div>
        <p className="eyebrow">
          Step {step} of {STEPS.length} — {STEPS[step - 1]}
        </p>
      </div>

      <div className="space-y-5">
        {step === 1 && (
          <>
            <FieldWrap label="Display name" htmlFor="name">
              <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Tagline" htmlFor="tagline">
              <Input id="tagline" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Bio" htmlFor="bio">
              <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
            </FieldWrap>
            <FieldWrap label="Location" htmlFor="location">
              <Input id="location" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
            </FieldWrap>
            <div>
              <p className="eyebrow mb-2">Niche</p>
              <div className="flex flex-wrap gap-2">
                {NICHE_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => toggleNiche(n)}
                    className={cn(
                      "rounded-[6px] border px-2.5 py-1 text-xs",
                      draft.niche.includes(n) ? "border-signal-violet bg-signal-violet-tint text-signal-violet" : "border-border-subtle"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="space-y-6">
            {draft.platforms.map((pl, i) => (
              <div key={i} className="space-y-3 rounded-[10px] border border-border-subtle p-4">
                <div className="flex items-center justify-between">
                  <select
                    value={pl.platform}
                    onChange={(e) => updatePlatform(i, { platform: e.target.value as Platform })}
                    className="rounded-lg border border-border-subtle bg-bg-surface px-2 py-1 text-sm"
                  >
                    {PLATFORM_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => removePlatform(i)} className="text-ink-secondary hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <FieldWrap label="Handle">
                  <Input value={pl.handle} onChange={(e) => updatePlatform(i, { handle: e.target.value })} placeholder="@handle" />
                </FieldWrap>
                <div className="grid grid-cols-3 gap-3">
                  <FieldWrap label="Followers">
                    <Input
                      type="number"
                      value={pl.followers}
                      onChange={(e) => updatePlatform(i, { followers: Number(e.target.value) })}
                    />
                  </FieldWrap>
                  <FieldWrap label="Engagement %">
                    <Input
                      type="number"
                      step="0.1"
                      value={pl.engagementRate}
                      onChange={(e) => updatePlatform(i, { engagementRate: Number(e.target.value) })}
                    />
                  </FieldWrap>
                  <FieldWrap label="Avg. views">
                    <Input
                      type="number"
                      value={pl.avgViews}
                      onChange={(e) => updatePlatform(i, { avgViews: Number(e.target.value) })}
                    />
                  </FieldWrap>
                </div>
              </div>
            ))}
            <Button variant="secondary" size="sm" onClick={addPlatform}>
              <Plus className="h-4 w-4" /> Connect Platform
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-sm text-ink-secondary">
            <p>Audience data is pre-filled from your connected platforms&apos; analytics (simulated for this demo).</p>
            <div>
              <p className="eyebrow mb-2">Age Ranges</p>
              {draft.ageRanges.map((a, i) => (
                <div key={a.range} className="mb-1 flex items-center justify-between">
                  <span>{a.range}</span>
                  <Input
                    type="number"
                    className="w-20"
                    value={a.percent}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        ageRanges: d.ageRanges.map((x, idx) => (idx === i ? { ...x, percent: Number(e.target.value) } : x)),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
            <div>
              <p className="eyebrow mb-2">Top Locations</p>
              {draft.topLocations.map((l, i) => (
                <div key={i} className="mb-1 flex items-center gap-2">
                  <Input
                    value={l.location}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        topLocations: d.topLocations.map((x, idx) => (idx === i ? { ...x, location: e.target.value } : x)),
                      }))
                    }
                  />
                  <Input
                    type="number"
                    className="w-20"
                    value={l.percent}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        topLocations: d.topLocations.map((x, idx) => (idx === i ? { ...x, percent: Number(e.target.value) } : x)),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <FieldWrap label="Media kit file name" htmlFor="mediaKitUrl" hint="Mock upload — just a filename for this demo.">
              <Input
                id="mediaKitUrl"
                value={draft.mediaKitUrl}
                onChange={(e) => setDraft({ ...draft, mediaKitUrl: e.target.value })}
                placeholder="mediakit/your-name-2026.pdf"
              />
            </FieldWrap>
            <div>
              <p className="eyebrow mb-2">Collaboration types</p>
              <div className="flex flex-wrap gap-2">
                {COLLABORATION_TYPE_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCollabType(c)}
                    className={cn(
                      "rounded-[6px] border px-2.5 py-1 text-xs",
                      draft.collaborationTypes.includes(c)
                        ? "border-signal-violet bg-signal-violet-tint text-signal-violet"
                        : "border-border-subtle"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <p className="eyebrow">Rate card</p>
              {draft.rateCard.map((r, i) => (
                <div key={i} className="flex items-end gap-3">
                  <div className="flex-1">
                    <FieldWrap label="Deliverable">
                      <Input value={r.type} onChange={(e) => updateRate(i, { type: e.target.value })} placeholder="Instagram Reel" />
                    </FieldWrap>
                  </div>
                  <div className="flex-1">
                    <FieldWrap label="Price range">
                      <Input value={r.priceRange} onChange={(e) => updateRate(i, { priceRange: e.target.value })} placeholder="$1,000 - $1,500" />
                    </FieldWrap>
                  </div>
                  <button onClick={() => removeRate(i)} className="mb-2 text-ink-secondary hover:text-danger">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button variant="secondary" size="sm" onClick={addRate}>
                <Plus className="h-4 w-4" /> Add Rate
              </Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 text-sm">
            <ReviewRow label="Name" value={draft.name} />
            <ReviewRow label="Niche" value={draft.niche.join(", ") || "—"} />
            <ReviewRow label="Platforms connected" value={String(draft.platforms.length)} />
            <ReviewRow label="Rate card items" value={String(draft.rateCard.length)} />
            <p className="pt-4 text-xs text-ink-secondary">
              This profile is under review and not yet public until our Trust &amp; Safety team approves it.
            </p>
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-border-subtle pt-6">
        <Button variant="ghost" disabled={step === 1 || saving} onClick={() => persist(step - 1)}>
          ← Back
        </Button>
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
    <div className="flex justify-between border-b border-border-subtle pb-2">
      <span className="text-ink-secondary">{label}</span>
      <span className="font-mono-num font-semibold">{value}</span>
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
