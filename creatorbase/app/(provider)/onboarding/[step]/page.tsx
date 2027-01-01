"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Plus, Save, Send, Trash2 } from "lucide-react";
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

const STEPS = [
  { label: "Basics", title: "Basic info", description: "Who you are and what you create." },
  { label: "Platforms", title: "Platform stats", description: "Where you publish and how you perform." },
  { label: "Audience", title: "Audience", description: "Who follows you, in numbers." },
  { label: "Rates", title: "Media kit & rates", description: "What you charge and how brands work with you." },
  { label: "Review", title: "Review & submit", description: "Check everything, then send it to review." },
];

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
  avatarUrl: "",
};

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-2 text-xs font-medium transition-all",
        active
          ? "border-ink-primary bg-ink-primary text-white"
          : "border-border-subtle bg-bg-surface text-ink-secondary hover:border-ink-primary/30 hover:text-ink-primary"
      )}
    >
      {children}
    </button>
  );
}

function BuilderContent() {
  const { user } = useCurrentUser();
  const params = useParams<{ step: string }>();
  const router = useRouter();
  const { show } = useToast();
  const step = Math.min(Math.max(Number(params.step) || 1, 1), STEPS.length);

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
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  function buildPayload() {
    return {
      name: draft.name || "Untitled Creator",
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

  const active = STEPS[step - 1];

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-12">
      <div className="mb-3">
        <p className="eyebrow mb-2.5">Creator workspace</p>
        <h1 className="font-display text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-tight">
          Build your media kit
        </h1>
        <p className="mt-2 text-[15px] text-ink-secondary">
          Five short steps — your progress saves as you go.
        </p>
      </div>

      {/* Stepper */}
      <div className="mt-8 rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <div className="flex items-center gap-1.5">
          {STEPS.map((s, i) => {
            const n = i + 1;
            const done = n < step;
            const current = n === step;
            return (
              <div key={s.label} className="flex flex-1 items-center gap-1.5">
                <div
                  className={cn(
                    "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-all",
                    done && "bg-ink-primary text-white",
                    current && "bg-signal-violet text-white shadow-[0_0_0_4px_rgba(91,75,245,0.18)]",
                    !done && !current && "border border-border-subtle text-ink-tertiary"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : n}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={cn("h-0.5 flex-1 rounded-full", done ? "bg-ink-primary" : "bg-border-subtle")} />
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3.5 flex items-baseline justify-between gap-4">
          <p className="text-sm font-semibold">
            Step {step} of {STEPS.length} — {active.title}
          </p>
          <p className="hidden text-xs text-ink-secondary sm:block">{active.description}</p>
        </div>
      </div>

      {/* Step content */}
      <div className="mt-6 rounded-2xl border border-border-subtle bg-bg-surface p-6 sm:p-8">
        <div className="space-y-5">
          {step === 1 && (
            <>
              <FieldWrap label="Display name" htmlFor="name">
                <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Your name or creator handle" />
              </FieldWrap>
              <FieldWrap label="Tagline" htmlFor="tagline" hint="One line that explains what you make and who it's for.">
                <Input
                  id="tagline"
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  placeholder="Skincare routines that actually cite the studies."
                />
              </FieldWrap>
              <FieldWrap label="Bio" htmlFor="bio" hint="Brands read this first — formats, past work and what sets you apart.">
                <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
              </FieldWrap>
              <FieldWrap label="Location" htmlFor="location">
                <Input
                  id="location"
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  placeholder="Austin, TX"
                />
              </FieldWrap>
              <div>
                <p className="eyebrow mb-3">Niches</p>
                <div className="flex flex-wrap gap-2">
                  {NICHE_OPTIONS.map((n) => (
                    <Chip key={n} active={draft.niche.includes(n)} onClick={() => toggleNiche(n)}>
                      {n}
                    </Chip>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-5">
              {draft.platforms.length === 0 && (
                <div className="rounded-xl border border-dashed border-border-subtle bg-bg-base px-6 py-10 text-center">
                  <p className="text-sm font-medium">No platforms connected yet</p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Add the accounts you publish on — brands filter by platform.
                  </p>
                </div>
              )}
              {draft.platforms.map((pl, i) => (
                <div key={i} className="space-y-3.5 rounded-xl border border-border-subtle bg-bg-base p-4">
                  <div className="flex items-center justify-between">
                    <select
                      value={pl.platform}
                      onChange={(e) => updatePlatform(i, { platform: e.target.value as Platform })}
                      aria-label="Platform"
                      className="rounded-lg border border-border-subtle bg-bg-surface px-3 py-2 text-sm font-medium outline-none focus:border-signal-violet"
                    >
                      {PLATFORM_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => removePlatform(i)}
                      aria-label="Remove platform"
                      className="rounded-lg p-2 text-ink-secondary transition-colors hover:bg-[#fde8e8] hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <FieldWrap label="Handle">
                    <Input
                      value={pl.handle}
                      onChange={(e) => updatePlatform(i, { handle: e.target.value })}
                      placeholder="@yourhandle"
                    />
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
              <Button variant="secondary" onClick={addPlatform}>
                <Plus className="h-4 w-4" /> Add platform
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="rounded-xl border border-border-subtle bg-bg-base p-4 text-sm text-ink-secondary">
                Your audience breakdown syncs from the platforms you connected in step 2. Adjust the numbers any time —
                they&apos;re reviewed before your profile goes live.
              </div>
              <div>
                <p className="eyebrow mb-3">Age ranges (%)</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {draft.ageRanges.map((a, i) => (
                    <div key={a.range} className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle px-3.5 py-2.5">
                      <span className="text-sm text-ink-secondary">{a.range}</span>
                      <Input
                        type="number"
                        className="w-20 py-1.5"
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
              </div>
              <div>
                <p className="eyebrow mb-3">Gender split (%)</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {draft.genderSplit.map((g, i) => (
                    <div key={g.label} className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle px-3.5 py-2.5">
                      <span className="text-sm text-ink-secondary">{g.label}</span>
                      <Input
                        type="number"
                        className="w-20 py-1.5"
                        value={g.percent}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            genderSplit: d.genderSplit.map((x, idx) => (idx === i ? { ...x, percent: Number(e.target.value) } : x)),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow mb-3">Top locations</p>
                <div className="space-y-2">
                  {draft.topLocations.map((l, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Input
                        value={l.location}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            topLocations: d.topLocations.map((x, idx) => (idx === i ? { ...x, location: e.target.value } : x)),
                          }))
                        }
                        placeholder="United States"
                      />
                      <Input
                        type="number"
                        className="w-24"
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
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <FieldWrap
                label="Media kit link"
                htmlFor="mediaKitUrl"
                hint="A link to your media kit PDF — shared with brands once they partner with you."
              >
                <Input
                  id="mediaKitUrl"
                  value={draft.mediaKitUrl}
                  onChange={(e) => setDraft({ ...draft, mediaKitUrl: e.target.value })}
                  placeholder="mediakit/your-name-2026.pdf"
                />
              </FieldWrap>

              <div>
                <p className="eyebrow mb-3">Collaboration types</p>
                <div className="flex flex-wrap gap-2">
                  {COLLABORATION_TYPE_OPTIONS.map((c) => (
                    <Chip key={c} active={draft.collaborationTypes.includes(c)} onClick={() => toggleCollabType(c)}>
                      {c}
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Rate card</p>
                  <span className="text-xs text-ink-secondary">{draft.rateCard.length} item{draft.rateCard.length === 1 ? "" : "s"}</span>
                </div>

                {draft.rateCard.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border-subtle bg-bg-base px-6 py-8 text-center">
                    <p className="text-sm font-medium">No rates added yet</p>
                    <p className="mt-1 text-xs text-ink-secondary">
                      Creators with a published rate card get significantly more partnership requests.
                    </p>
                  </div>
                )}

                {draft.rateCard.map((r, i) => (
                  <div key={i} className="flex items-end gap-3">
                    <div className="flex-1">
                      <FieldWrap label="Deliverable">
                        <Input
                          value={r.type}
                          onChange={(e) => updateRate(i, { type: e.target.value })}
                          placeholder="Instagram Reel"
                        />
                      </FieldWrap>
                    </div>
                    <div className="flex-1">
                      <FieldWrap label="Price range">
                        <Input
                          value={r.priceRange}
                          onChange={(e) => updateRate(i, { priceRange: e.target.value })}
                          placeholder="$1,000 – $1,500"
                        />
                      </FieldWrap>
                    </div>
                    <button
                      onClick={() => removeRate(i)}
                      aria-label="Remove rate"
                      className="mb-2.5 rounded-lg p-2 text-ink-secondary transition-colors hover:bg-[#fde8e8] hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <Button variant="secondary" onClick={addRate}>
                  <Plus className="h-4 w-4" /> Add rate
                </Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-xl border border-border-subtle">
                {[
                  { label: "Display name", value: draft.name },
                  { label: "Tagline", value: draft.tagline },
                  { label: "Niches", value: draft.niche.join(", ") },
                  { label: "Platforms connected", value: String(draft.platforms.length) },
                  { label: "Collaboration types", value: draft.collaborationTypes.join(", ") },
                  { label: "Rate card items", value: String(draft.rateCard.length) },
                  { label: "Media kit", value: draft.mediaKitUrl || "—" },
                ].map((row, i) => (
                  <div
                    key={row.label}
                    className={`flex items-baseline justify-between gap-6 bg-bg-surface px-4 py-3 text-sm ${
                      i > 0 ? "border-t border-border-subtle" : ""
                    } ${i % 2 === 1 ? "bg-bg-base" : ""}`}
                  >
                    <span className="flex-shrink-0 text-ink-secondary">{row.label}</span>
                    <span className="truncate text-right font-medium">{row.value || "—"}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-signal-violet/40 bg-signal-violet-tint p-4 text-sm leading-relaxed text-ink-secondary">
                Your profile is reviewed by our team before it goes live. Most reviews finish within one business day,
                and you&apos;ll see the status on your dashboard.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={step === 1 || saving} onClick={() => persist(step - 1)}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>

        <div className="flex items-center gap-3">
          {step > 1 && step < 5 && (
            <span className="hidden items-center gap-1.5 text-xs text-ink-tertiary sm:flex">
              <Save className="h-3.5 w-3.5" /> Saved automatically
            </span>
          )}
          {step < 5 ? (
            <Button disabled={saving} onClick={() => persist(step + 1)}>
              {saving ? "Saving…" : "Save & continue"}
              {!saving && <ChevronRight className="h-4 w-4" />}
            </Button>
          ) : (
            <Button disabled={saving} onClick={handleSubmitForReview} size="lg">
              {saving ? "Submitting…" : "Submit for review"}
              {!saving && <Send className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>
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
