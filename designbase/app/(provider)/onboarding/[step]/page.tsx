"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import { DISCIPLINE_OPTIONS, type Discipline, type PricingBasis, type Profile, type ProjectGallery } from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const STEPS = ["Studio info", "Projects", "Links", "Pricing", "Review"];

interface DraftState {
  name: string;
  tagline: string;
  bio: string;
  discipline: Discipline;
  city: string;
  region: string;
  foundedYear: number;
  teamSize: number;
  projectGalleries: ProjectGallery[];
  portfolioLinks: { label: string; url: string }[];
  pricingBasis: PricingBasis;
  avatarUrl: string;
  heroImageUrl: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  tagline: "",
  bio: "",
  discipline: "Interior Design",
  city: "",
  region: "",
  foundedYear: new Date().getFullYear(),
  teamSize: 1,
  projectGalleries: [],
  portfolioLinks: [],
  pricingBasis: "project-based",
  avatarUrl: "https://i.pravatar.cc/200?img=15",
  heroImageUrl: "/images/studiomarchetti-hero.jpg",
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
          discipline: p.discipline,
          city: p.location?.city ?? "",
          region: p.location?.region ?? "",
          foundedYear: p.foundedYear,
          teamSize: p.teamSize,
          projectGalleries: p.projectGalleries,
          portfolioLinks: p.portfolioLinks,
          pricingBasis: p.pricingBasis,
          avatarUrl: p.avatarUrl,
          heroImageUrl: p.heroImageUrl,
        });
      }
    });
  }, [user]);

  if (!user) return null;

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-8 sm:py-14">
        <div className="glass-strong rounded-panel p-6 sm:p-9">
          <Skeleton className="mb-6 h-8 w-1/3 rounded-full" />
          <Skeleton className="h-64 w-full rounded-card" />
        </div>
      </div>
    );
  }

  function buildPayload() {
    return {
      name: draft.name || "Untitled Studio",
      tagline: draft.tagline,
      bio: draft.bio,
      discipline: draft.discipline,
      location: draft.city ? { city: draft.city, region: draft.region } : null,
      foundedYear: draft.foundedYear,
      teamSize: draft.teamSize,
      projectGalleries: draft.projectGalleries,
      portfolioLinks: draft.portfolioLinks,
      pricingBasis: draft.pricingBasis,
      avatarUrl: draft.avatarUrl,
      heroImageUrl: draft.heroImageUrl,
      responseTimeHours: profile?.responseTimeHours ?? 48,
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
      show("Profile submitted for review. We'll be in touch once it's been reviewed.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function addGallery() {
    setDraft((d) => ({
      ...d,
      projectGalleries: [
        ...d.projectGalleries,
        { title: "", year: new Date().getFullYear(), description: "", images: [] },
      ],
    }));
  }

  function updateGallery(i: number, patch: Partial<ProjectGallery>) {
    setDraft((d) => ({
      ...d,
      projectGalleries: d.projectGalleries.map((g, idx) => (idx === i ? { ...g, ...patch } : g)),
    }));
  }

  function removeGallery(i: number) {
    setDraft((d) => ({ ...d, projectGalleries: d.projectGalleries.filter((_, idx) => idx !== i) }));
  }

  function addLink() {
    setDraft((d) => ({ ...d, portfolioLinks: [...d.portfolioLinks, { label: "", url: "" }] }));
  }

  function updateLink(i: number, patch: Partial<{ label: string; url: string }>) {
    setDraft((d) => ({
      ...d,
      portfolioLinks: d.portfolioLinks.map((l, idx) => (idx === i ? { ...l, ...patch } : l)),
    }));
  }

  function removeLink(i: number) {
    setDraft((d) => ({ ...d, portfolioLinks: d.portfolioLinks.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-8 sm:py-14">
      <div className="glass-strong rounded-panel p-5 sm:p-9">
        <p className="meta">For studios</p>
        <h1 className="mt-2 font-display text-[clamp(1.9rem,4vw,2.6rem)] leading-[0.98] tracking-[-0.045em]">
          Build your portfolio page
        </h1>
        <p className="mt-2 text-sm text-ink-soft">Finish all five steps to submit your profile for review.</p>

        {/* Progress */}
        <div className="mt-7 mb-8">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/50">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out-soft"
              style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
          <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
            {STEPS.map((label, i) => (
              <Link
                key={label}
                href={`/onboarding/${i + 1}`}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-300",
                  i + 1 === step ? "bg-ink text-white" : "text-ink-soft hover:bg-white/55 hover:text-ink"
                )}
              >
                <span className="tabular mr-1 opacity-65">{i + 1}</span>
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {step === 1 && (
            <>
              <FieldWrap label="Studio / individual name" htmlFor="name">
                <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </FieldWrap>
              <FieldWrap label="Tagline" htmlFor="tagline" hint="One sentence that captures your approach.">
                <Input id="tagline" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
              </FieldWrap>
              <FieldWrap label="Studio bio" htmlFor="bio">
                <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
              </FieldWrap>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FieldWrap label="Discipline" htmlFor="discipline">
                  <Select
                    id="discipline"
                    value={draft.discipline}
                    onChange={(e) => setDraft({ ...draft, discipline: e.target.value as Discipline })}
                  >
                    {DISCIPLINE_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </FieldWrap>
                <FieldWrap label="Founded" htmlFor="founded">
                  <Input
                    id="founded"
                    type="number"
                    value={draft.foundedYear}
                    onChange={(e) => setDraft({ ...draft, foundedYear: Number(e.target.value) })}
                  />
                </FieldWrap>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FieldWrap label="City" htmlFor="city" hint="Leave blank if fully remote.">
                  <Input id="city" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Region / State" htmlFor="region">
                  <Input id="region" value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })} />
                </FieldWrap>
              </div>
              <FieldWrap label="Team size" htmlFor="teamSize">
                <Input
                  id="teamSize"
                  type="number"
                  min={1}
                  value={draft.teamSize}
                  onChange={(e) => setDraft({ ...draft, teamSize: Number(e.target.value) })}
                />
              </FieldWrap>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {draft.projectGalleries.map((g, i) => (
                <div key={i} className="glass-soft space-y-4 rounded-card p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <p className="meta text-ink">Project {i + 1}</p>
                    <button
                      onClick={() => removeGallery(i)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
                      aria-label="Remove project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <FieldWrap label="Project title">
                    <Input value={g.title} onChange={(e) => updateGallery(i, { title: e.target.value })} />
                  </FieldWrap>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FieldWrap label="Year">
                      <Input type="number" value={g.year} onChange={(e) => updateGallery(i, { year: Number(e.target.value) })} />
                    </FieldWrap>
                    <FieldWrap label="Location (optional)">
                      <Input value={g.location ?? ""} onChange={(e) => updateGallery(i, { location: e.target.value })} />
                    </FieldWrap>
                  </div>
                  <FieldWrap label="Description" hint="2–4 sentences of specific narrative.">
                    <Textarea value={g.description} onChange={(e) => updateGallery(i, { description: e.target.value })} />
                  </FieldWrap>
                </div>
              ))}
              <Button variant="glass" onClick={addGallery}>
                <Plus className="h-4 w-4" /> Add project
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              {draft.portfolioLinks.map((l, i) => (
                <div key={i} className="glass-soft flex flex-col gap-3 rounded-card p-4 sm:flex-row sm:items-end sm:p-5">
                  <div className="flex-1">
                    <FieldWrap label="Label">
                      <Input value={l.label} onChange={(e) => updateLink(i, { label: e.target.value })} placeholder="Instagram" />
                    </FieldWrap>
                  </div>
                  <div className="flex-1">
                    <FieldWrap label="URL">
                      <Input value={l.url} onChange={(e) => updateLink(i, { url: e.target.value })} placeholder="https://" />
                    </FieldWrap>
                  </div>
                  <button
                    onClick={() => removeLink(i)}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger sm:mb-1"
                    aria-label="Remove link"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button variant="glass" onClick={addLink}>
                <Plus className="h-4 w-4" /> Add link
              </Button>
            </div>
          )}

          {step === 4 && (
            <FieldWrap label="Pricing basis" htmlFor="pricingBasis">
              <Select
                id="pricingBasis"
                value={draft.pricingBasis}
                onChange={(e) => setDraft({ ...draft, pricingBasis: e.target.value as PricingBasis })}
              >
                <option value="project-based">Project-based</option>
                <option value="hourly">Hourly</option>
                <option value="retainer">Retainer</option>
              </Select>
            </FieldWrap>
          )}

          {step === 5 && (
            <div className="space-y-2 text-sm">
              <ReviewRow label="Name" value={draft.name} />
              <ReviewRow label="Discipline" value={draft.discipline} />
              <ReviewRow label="Projects" value={String(draft.projectGalleries.length)} />
              <ReviewRow label="Pricing basis" value={draft.pricingBasis} />
              <p className="pt-3 text-xs leading-relaxed text-ink-soft">
                Submitting sends your profile to our review team. You&apos;ll be notified once it&apos;s approved,
                rejected, or sent back with change requests.
              </p>
            </div>
          )}
        </div>

        <div className="mt-9 flex items-center justify-between gap-4">
          <Button variant="glass" disabled={step === 1 || saving} onClick={() => persist(step - 1)}>
            ← Back
          </Button>
          {step < 5 ? (
            <Button disabled={saving} onClick={() => persist(step + 1)}>
              {saving ? "Saving…" : "Save & continue"}
            </Button>
          ) : (
            <Button variant="accent" disabled={saving} onClick={handleSubmitForReview}>
              {saving ? "Submitting…" : "Submit for review"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 rounded-field bg-white/45 px-4 py-3">
      <span className="text-ink-soft">{label}</span>
      <span className="text-right font-medium">{value}</span>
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
