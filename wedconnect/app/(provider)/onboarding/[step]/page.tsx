"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileByOwner, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import { CATEGORY_OPTIONS } from "@/lib/types";
import type { Category, Package, Profile, Testimonial } from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const STEPS = ["Vendor Info", "Packages & Pricing", "Capacity / Services", "Showreel & Testimonials", "Review"];

interface DraftState {
  name: string;
  tagline: string;
  bio: string;
  category: Category;
  region: string;
  packages: Package[];
  capacity?: { min: number; max: number };
  showreelImages: string[];
  testimonials: Testimonial[];
  avatarUrl: string;
  heroImageUrl: string;
}

const EMPTY_DRAFT: DraftState = {
  name: "",
  tagline: "",
  bio: "",
  category: "Venue",
  region: "",
  packages: [],
  showreelImages: ["https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=1200&q=80"],
  testimonials: [],
  avatarUrl: "https://i.pravatar.cc/300?img=20",
  heroImageUrl: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=1200&q=80",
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
  const [direction, setDirection] = useState(1);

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
          packages: p.packages,
          capacity: p.capacity,
          showreelImages: p.showreelImages,
          testimonials: p.testimonials,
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
        <Skeleton className="mb-6 h-10 w-1/3" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  function buildPayload() {
    return {
      name: draft.name || "Unnamed Vendor",
      tagline: draft.tagline,
      bio: draft.bio,
      category: draft.category,
      region: draft.region,
      packages: draft.packages,
      capacity: draft.capacity,
      showreelImages: draft.showreelImages,
      testimonials: draft.testimonials,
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
      show("Your profile has been submitted for review.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function addPackage() {
    setDraft((d) => ({ ...d, packages: [...d.packages, { name: "", priceFrom: 0, inclusions: [""] }] }));
  }
  function updatePackage(i: number, patch: Partial<Package>) {
    setDraft((d) => ({ ...d, packages: d.packages.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }));
  }
  function removePackage(i: number) {
    setDraft((d) => ({ ...d, packages: d.packages.filter((_, idx) => idx !== i) }));
  }
  function updatePackageInclusions(i: number, text: string) {
    updatePackage(i, { inclusions: text.split("\n") });
  }

  function addTestimonial() {
    setDraft((d) => ({ ...d, testimonials: [...d.testimonials, { coupleNames: "", weddingDate: "", quote: "" }] }));
  }
  function updateTestimonial(i: number, patch: Partial<Testimonial>) {
    setDraft((d) => ({ ...d, testimonials: d.testimonials.map((t, idx) => (idx === i ? { ...t, ...patch } : t)) }));
  }
  function removeTestimonial(i: number) {
    setDraft((d) => ({ ...d, testimonials: d.testimonials.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="mb-1 font-display text-3xl font-medium">Share your story with couples</h1>
      <p className="mb-10 text-sm text-ink-secondary">Finish all five steps to submit your profile for review.</p>

      <div className="mb-10 flex items-center justify-between">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <div key={label} className="flex flex-1 flex-col items-center text-center">
              <motion.span
                animate={{ scale: current ? 1.15 : 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={cn(
                  "mb-2 flex h-5 w-5 items-center justify-center rounded-full border text-[10px] transition-colors duration-500",
                  done || current ? "border-champagne-accent bg-champagne-accent text-white" : "border-ink-secondary/30 text-ink-secondary"
                )}
              >
                &#10022;
              </motion.span>
              <span className={cn("hidden text-xs sm:block transition-colors duration-500", current ? "font-medium text-champagne-accent" : "text-ink-secondary")}>{label}</span>
              {i < STEPS.length - 1 && (
                <div className="relative mt-2 h-px w-full bg-ink-secondary/20">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-champagne-accent"
                    animate={{ width: done ? "100%" : "0%" }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="card-elegant overflow-hidden p-6">
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          initial={{ opacity: 0, x: direction * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -24 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="space-y-4"
        >
        {step === 1 && (
          <>
            <FieldWrap label="Vendor / business name" htmlFor="name">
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
            <FieldWrap label="Your story" htmlFor="bio">
              <Textarea id="bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
            </FieldWrap>
          </>
        )}

        {step === 2 && (
          <div>
            <p className="mb-3 text-sm font-medium">Packages &amp; pricing</p>
            <div className="space-y-4">
              {draft.packages.map((pkg, i) => (
                <div key={i} className="space-y-3 rounded-2xl border border-ink-secondary/15 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <FieldWrap label="Package name" htmlFor={`pkg-name-${i}`}>
                      <Input id={`pkg-name-${i}`} value={pkg.name} onChange={(e) => updatePackage(i, { name: e.target.value })} />
                    </FieldWrap>
                    <button onClick={() => removePackage(i)} className="mt-6 text-ink-secondary hover:text-danger">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <FieldWrap label="Starting price ($)" htmlFor={`pkg-price-${i}`}>
                    <Input id={`pkg-price-${i}`} type="number" value={pkg.priceFrom} onChange={(e) => updatePackage(i, { priceFrom: Number(e.target.value) })} />
                  </FieldWrap>
                  <FieldWrap label="Inclusions (one per line)" htmlFor={`pkg-inc-${i}`}>
                    <Textarea id={`pkg-inc-${i}`} value={pkg.inclusions.join("\n")} onChange={(e) => updatePackageInclusions(i, e.target.value)} />
                  </FieldWrap>
                </div>
              ))}
            </div>
            <Button variant="secondary" size="sm" className="mt-4" onClick={addPackage}>
              <Plus className="h-3.5 w-3.5" /> Add Package
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary">
              {draft.category === "Venue" ? "Share your guest capacity so couples can plan around it." : "Capacity is optional for your category, but you can still add it if relevant."}
            </p>
            <FieldWrap label="Minimum guests" htmlFor="capMin">
              <Input
                id="capMin"
                type="number"
                value={draft.capacity?.min ?? ""}
                onChange={(e) => setDraft({ ...draft, capacity: { min: Number(e.target.value), max: draft.capacity?.max ?? Number(e.target.value) } })}
              />
            </FieldWrap>
            <FieldWrap label="Maximum guests" htmlFor="capMax">
              <Input
                id="capMax"
                type="number"
                value={draft.capacity?.max ?? ""}
                onChange={(e) => setDraft({ ...draft, capacity: { min: draft.capacity?.min ?? 0, max: Number(e.target.value) } })}
              />
            </FieldWrap>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-sm font-medium">Testimonials</p>
              <div className="space-y-4">
                {draft.testimonials.map((t, i) => (
                  <div key={i} className="space-y-3 rounded-2xl border border-ink-secondary/15 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <FieldWrap label="Couple names" htmlFor={`t-names-${i}`}>
                        <Input id={`t-names-${i}`} value={t.coupleNames} onChange={(e) => updateTestimonial(i, { coupleNames: e.target.value })} />
                      </FieldWrap>
                      <button onClick={() => removeTestimonial(i)} className="mt-6 text-ink-secondary hover:text-danger">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <FieldWrap label="Wedding date" htmlFor={`t-date-${i}`}>
                      <Input id={`t-date-${i}`} type="date" value={t.weddingDate} onChange={(e) => updateTestimonial(i, { weddingDate: e.target.value })} />
                    </FieldWrap>
                    <FieldWrap label="Quote" htmlFor={`t-quote-${i}`}>
                      <Textarea id={`t-quote-${i}`} value={t.quote} onChange={(e) => updateTestimonial(i, { quote: e.target.value })} />
                    </FieldWrap>
                  </div>
                ))}
              </div>
              <Button variant="secondary" size="sm" className="mt-4" onClick={addTestimonial}>
                <Plus className="h-3.5 w-3.5" /> Add Testimonial
              </Button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-2 text-sm">
            <ReviewRow label="Vendor name" value={draft.name} />
            <ReviewRow label="Category" value={draft.category} />
            <ReviewRow label="Region" value={draft.region} />
            <ReviewRow label="Packages" value={String(draft.packages.length)} />
            <ReviewRow label="Testimonials" value={String(draft.testimonials.length)} />
            <p className="pt-4 italic text-ink-secondary">Your profile is being finalized and isn&apos;t public yet — it will go live once our review team approves it.</p>
          </div>
        )}
        </motion.div>
      </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-between">
        {step === 1 ? (
          <Link href="/dashboard" className="text-sm text-ink-secondary">
            Cancel
          </Link>
        ) : (
          <Button
            variant="ghost"
            disabled={saving}
            onClick={() => {
              setDirection(-1);
              persist(step - 1);
            }}
          >
            Back
          </Button>
        )}
        {step < 5 ? (
          <Button
            disabled={saving}
            onClick={() => {
              setDirection(1);
              persist(step + 1);
            }}
          >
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
    <div className="flex justify-between border-b border-ink-secondary/10 pb-2">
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
