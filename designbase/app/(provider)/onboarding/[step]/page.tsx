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

const STEPS = ["Studio Info", "Project Galleries", "Portfolio Links", "Pricing", "Review"];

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
  heroImageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1400&q=80",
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
      <div className="mx-auto max-w-3xl px-6 py-14 sm:px-10">
        <Skeleton className="h-8 w-1/3 mb-6" />
        <Skeleton className="h-64 w-full" />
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
    <div className="mx-auto max-w-2xl px-6 py-14 sm:px-10">
      <h1 className="font-display mb-2 text-3xl">Building Your Portfolio Page</h1>
      <p className="mb-10 text-sm text-ink-secondary">
        Finish all five steps to submit your profile for review.
      </p>

      {/* Thin-line progress */}
      <div className="mb-12">
        <div className="mb-3 h-px w-full bg-line-hairline">
          <div
            className="h-px bg-accent-clay transition-all duration-500"
            style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
        <div className="flex justify-between">
          {STEPS.map((label, i) => (
            <Link
              key={label}
              href={`/onboarding/${i + 1}`}
              className={cn("eyebrow", i + 1 === step ? "text-accent-clay" : "text-ink-secondary")}
            >
              {i + 1}. {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-6">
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
            <div className="grid grid-cols-2 gap-6">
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
            <div className="grid grid-cols-2 gap-6">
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
          <div className="space-y-10">
            {draft.projectGalleries.map((g, i) => (
              <div key={i} className="space-y-4 border-b border-line-hairline pb-8">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Project {i + 1}</p>
                  <button onClick={() => removeGallery(i)} className="text-ink-secondary hover:text-danger" aria-label="Remove project">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <FieldWrap label="Project title">
                  <Input value={g.title} onChange={(e) => updateGallery(i, { title: e.target.value })} />
                </FieldWrap>
                <div className="grid grid-cols-2 gap-6">
                  <FieldWrap label="Year">
                    <Input type="number" value={g.year} onChange={(e) => updateGallery(i, { year: Number(e.target.value) })} />
                  </FieldWrap>
                  <FieldWrap label="Location (optional)">
                    <Input value={g.location ?? ""} onChange={(e) => updateGallery(i, { location: e.target.value })} />
                  </FieldWrap>
                </div>
                <FieldWrap label="Description" hint="2-4 sentences of specific narrative.">
                  <Textarea value={g.description} onChange={(e) => updateGallery(i, { description: e.target.value })} />
                </FieldWrap>
              </div>
            ))}
            <Button variant="text" onClick={addGallery}>
              <Plus className="h-4 w-4" /> Add Project
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            {draft.portfolioLinks.map((l, i) => (
              <div key={i} className="flex items-end gap-4">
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
                <button onClick={() => removeLink(i)} className="mb-2 text-ink-secondary hover:text-danger" aria-label="Remove link">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <Button variant="text" onClick={addLink}>
              <Plus className="h-4 w-4" /> Add Link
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
          <div className="space-y-3 text-sm">
            <ReviewRow label="Name" value={draft.name} />
            <ReviewRow label="Discipline" value={draft.discipline} />
            <ReviewRow label="Projects" value={String(draft.projectGalleries.length)} />
            <ReviewRow label="Pricing basis" value={draft.pricingBasis} />
            <p className="pt-4 text-xs text-ink-secondary">
              Submitting sends your profile to our editorial team. You&apos;ll be notified once it&apos;s approved,
              rejected, or sent back with change requests.
            </p>
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-line-hairline pt-6">
        <Button variant="text" disabled={step === 1 || saving} onClick={() => persist(step - 1)}>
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
    <div className="flex justify-between gap-4 border-b border-line-hairline pb-2">
      <span className="text-ink-secondary">{label}</span>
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
