"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { PawPrint, Plus, Trash2 } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getProfileForUser, linkProfileToUser, saveProfileDraft, submitProfileForReview } from "@/lib/storage";
import {
  AGE_GROUP_OPTIONS,
  AMENITY_OPTIONS,
  PROVIDER_TYPE_OPTIONS,
  SERVICE_TYPE_OPTIONS,
  SERVICES_BY_CATEGORY,
  SPECIAL_CARE_OPTIONS,
  SPECIES_OPTIONS,
  TRANSPORT_OPTIONS,
  type License,
  type PricePackage,
  type Profile,
  type ProfileInput,
  type ServiceType,
} from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { PawDivider } from "@/components/ui/Illustration";
import { cn } from "@/lib/utils";

const STEPS = ["Basics", "Location & care", "Animals", "Facilities", "Credentials", "Pricing & photos", "Review"];

const EMPTY_DRAFT: ProfileInput = {
  name: "",
  tagline: "",
  bio: "",
  avatarUrl: "https://i.pravatar.cc/300?img=68",
  heroImageUrl: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=1400&q=80",
  providerType: "Solo provider",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
  location: { city: "", region: "" },
  serviceAreas: [],
  openingHours: "",
  website: "",
  instagram: "",
  speciesCovered: [],
  breedsServed: "",
  ageGroups: ["Adults"],
  specialCare: [],
  emergencyAvailable: false,
  serviceTypes: [],
  servicesOffered: [],
  amenities: [],
  appointmentRequired: true,
  homeVisits: false,
  transportOptions: [],
  licenses: [],
  pricing: { startingPrice: 50, unit: "per visit", packages: [] },
  introVideoUrl: "",
  gallery: [],
  isRescue: false,
  rating: 0,
  reviewCount: 0,
  yearsInPractice: 1,
  teamSize: 1,
};

function fromProfile(p: Profile): ProfileInput {
  return {
    name: p.name,
    tagline: p.tagline,
    bio: p.bio,
    avatarUrl: p.avatarUrl,
    heroImageUrl: p.heroImageUrl,
    providerType: p.providerType,
    contactPerson: p.contactPerson,
    email: p.email,
    phone: p.phone,
    address: p.address,
    location: p.location,
    serviceAreas: p.serviceAreas,
    openingHours: p.openingHours,
    website: p.website ?? "",
    instagram: p.instagram ?? "",
    speciesCovered: p.speciesCovered,
    breedsServed: p.breedsServed ?? "",
    ageGroups: p.ageGroups,
    specialCare: p.specialCare,
    emergencyAvailable: p.emergencyAvailable,
    serviceTypes: p.serviceTypes,
    servicesOffered: p.servicesOffered,
    amenities: p.amenities,
    appointmentRequired: p.appointmentRequired,
    homeVisits: p.homeVisits,
    boardingCapacity: p.boardingCapacity,
    daycareCapacity: p.daycareCapacity,
    transportOptions: p.transportOptions,
    vaccinationRequirements: p.vaccinationRequirements ?? "",
    dropOffPickup: p.dropOffPickup ?? "",
    licenses: p.licenses,
    pricing: p.pricing,
    introVideoUrl: p.introVideoUrl ?? "",
    gallery: p.gallery,
    isRescue: p.isRescue,
    rating: p.rating,
    reviewCount: p.reviewCount,
    yearsInPractice: p.yearsInPractice,
    teamSize: p.teamSize,
  };
}

function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function BuilderContent() {
  const { user } = useCurrentUser();
  const params = useParams<{ step: string }>();
  const router = useRouter();
  const { show } = useToast();
  const step = Math.min(Math.max(Number(params.step) || 1, 1), STEPS.length);

  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [draft, setDraft] = useState<ProfileInput>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [stepError, setStepError] = useState("");

  useEffect(() => {
    if (!user) return;
    getProfileForUser(user).then((p) => {
      setProfile(p);
      if (p) setDraft(fromProfile(p));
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

  const serviceOptions = Array.from(
    new Set(draft.serviceTypes.flatMap((s) => SERVICES_BY_CATEGORY[s] ?? []))
  );

  function validateStep(current: number): string {
    if (current === 1) {
      if (draft.name.trim().length < 2) return "Add your practice or business name.";
      if (!draft.tagline.trim()) return "Add a short tagline so owners know what you do.";
      if (draft.contactPerson.trim().length < 2) return "Add a contact person.";
      if (!/^\S+@\S+\.\S+$/.test(draft.email.trim())) return "Add a valid contact email.";
      if (draft.phone.trim().length < 7) return "Add a contact phone number.";
    }
    if (current === 2) {
      if (draft.serviceTypes.length === 0) return "Pick at least one care category.";
      if (!draft.address.trim()) return "Add your street address or service base.";
      if (!draft.location.city.trim() || !draft.location.region.trim()) return "Add your city and region.";
      if (!draft.openingHours.trim()) return "Add your opening hours.";
    }
    if (current === 3) {
      if (draft.speciesCovered.length === 0) return "Choose at least one species you care for.";
    }
    if (current === 4) {
      if (draft.servicesOffered.length === 0) return "Choose at least one service you offer.";
    }
    if (current === 6) {
      if (!draft.pricing.startingPrice || draft.pricing.startingPrice <= 0) return "Add a starting price.";
      if (!draft.pricing.unit.trim()) return "Add a price unit, for example 'per visit'.";
    }
    return "";
  }

  function buildPayload(): ProfileInput {
    return {
      ...draft,
      isRescue: draft.serviceTypes.includes("Adoption & Rescue"),
      serviceAreas:
        draft.serviceAreas.length > 0 ? draft.serviceAreas : [draft.location.city, `Greater ${draft.location.city} area`].filter(Boolean),
    };
  }

  async function persist(goToStep?: number) {
    const problem = validateStep(step);
    if (problem) {
      setStepError(problem);
      return;
    }
    setStepError("");
    setSaving(true);
    try {
      const saved = await saveProfileDraft(user!.id, buildPayload(), profile?.id);
      await linkProfileToUser(user!.id, saved.id);
      if (goToStep) router.push(`/onboarding/${goToStep}`);
    } catch {
      show("Couldn't save your progress — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    const problem = validateStep(step);
    if (problem) {
      setStepError(problem);
      return;
    }
    setStepError("");
    setSaving(true);
    try {
      const saved = await saveProfileDraft(user!.id, buildPayload(), profile?.id);
      await linkProfileToUser(user!.id, saved.id);
      await submitProfileForReview(saved.id);
      show("Thanks! Your profile is being reviewed — we'll be in touch soon.");
      router.push("/dashboard");
    } catch {
      show("Couldn't submit for review — try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function addLicense() {
    setDraft((d) => ({ ...d, licenses: [...d.licenses, { name: "", issuer: "", year: new Date().getFullYear() }] }));
  }
  function updateLicense(i: number, patch: Partial<License>) {
    setDraft((d) => ({ ...d, licenses: d.licenses.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));
  }
  function addPackage() {
    setDraft((d) => ({
      ...d,
      pricing: { ...d.pricing, packages: [...d.pricing.packages, { name: "", price: 0, note: "" }] },
    }));
  }
  function updatePackage(i: number, patch: Partial<PricePackage>) {
    setDraft((d) => ({
      ...d,
      pricing: { ...d.pricing, packages: d.pricing.packages.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) },
    }));
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      {profile?.status && profile.status !== "draft" && profile.status !== "published" && (
        <div className="card-soft mb-6 bg-coral-tint p-4 text-sm">
          <p className="font-semibold text-coral-ink">
            {profile.status === "changes_requested"
              ? "A few small changes are needed before we can publish your profile."
              : profile.status === "rejected"
                ? "Your profile wasn't approved last time."
                : "Your profile is with our care team."}
          </p>
          {profile.reviewerNotes && <p className="mt-1 text-ink-secondary">{profile.reviewerNotes}</p>}
          {profile.rejectionReason && <p className="mt-1 text-ink-secondary">{profile.rejectionReason}</p>}
        </div>
      )}

      <h1 className="font-display mb-2 text-3xl sm:text-4xl">Tell pet owners about your practice</h1>
      <p className="mb-8 text-ink-secondary">Finish all seven steps to send your profile for review. Each step saves as a draft.</p>

      <div className="mb-10 flex items-start justify-center gap-2 sm:gap-3" aria-label="Profile progress">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <motion.span
                animate={{ scale: current ? 1.08 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-colors sm:h-10 sm:w-10",
                  done ? "bg-sage-secondary text-white" : current ? "bg-coral-deep text-white" : "bg-sand-surface text-ink-secondary"
                )}
              >
                <PawPrint className="h-4 w-4" />
              </motion.span>
              <span className={cn("hidden max-w-[72px] text-center text-[11px] font-semibold leading-tight sm:block", current ? "text-coral-ink" : "text-ink-secondary")}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="card-soft bg-bg-surface p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="space-y-5"
          >
            {step === 1 && (
              <>
                <FieldWrap label="Practice or business name" htmlFor="name">
                  <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Tagline" htmlFor="tagline" hint="One warm sentence about what you do.">
                  <Input id="tagline" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="About your practice" htmlFor="bio" hint="Three to five sentences works best.">
                  <Textarea id="bio" rows={5} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
                </FieldWrap>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrap label="Contact person" htmlFor="contactPerson">
                    <Input id="contactPerson" value={draft.contactPerson} onChange={(e) => setDraft({ ...draft, contactPerson: e.target.value })} />
                  </FieldWrap>
                  <FieldWrap label="Provider type" htmlFor="providerType">
                    <Select
                      id="providerType"
                      value={draft.providerType}
                      onChange={(e) => setDraft({ ...draft, providerType: e.target.value })}
                    >
                      {PROVIDER_TYPE_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </Select>
                  </FieldWrap>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrap label="Contact email" htmlFor="email">
                    <Input id="email" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  </FieldWrap>
                  <FieldWrap label="Contact phone" htmlFor="phone">
                    <Input id="phone" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
                  </FieldWrap>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FieldWrap label="Years in practice" htmlFor="years">
                    <Input
                      id="years"
                      type="number"
                      min={0}
                      value={draft.yearsInPractice}
                      onChange={(e) => setDraft({ ...draft, yearsInPractice: Number(e.target.value) })}
                    />
                  </FieldWrap>
                  <FieldWrap label="Team size" htmlFor="teamSize">
                    <Input
                      id="teamSize"
                      type="number"
                      min={1}
                      value={draft.teamSize}
                      onChange={(e) => setDraft({ ...draft, teamSize: Number(e.target.value) })}
                    />
                  </FieldWrap>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <p className="mb-2 text-sm font-semibold">Care categories</p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_TYPE_OPTIONS.map((s) => (
                      <Chip
                        key={s}
                        active={draft.serviceTypes.includes(s)}
                        onClick={() => setDraft({ ...draft, serviceTypes: toggleIn(draft.serviceTypes, s as ServiceType) })}
                      >
                        {s}
                      </Chip>
                    ))}
                  </div>
                </div>
                <FieldWrap label="Address or service base" htmlFor="address">
                  <Input id="address" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
                </FieldWrap>
                <div className="grid grid-cols-2 gap-4">
                  <FieldWrap label="City" htmlFor="city">
                    <Input id="city" value={draft.location.city} onChange={(e) => setDraft({ ...draft, location: { ...draft.location, city: e.target.value } })} />
                  </FieldWrap>
                  <FieldWrap label="State / Region" htmlFor="region">
                    <Input id="region" value={draft.location.region} onChange={(e) => setDraft({ ...draft, location: { ...draft.location, region: e.target.value } })} />
                  </FieldWrap>
                </div>
                <FieldWrap label="Service areas" htmlFor="serviceAreas" hint="Separate each area with a comma. Leave blank to use your city and the greater area.">
                  <Input
                    id="serviceAreas"
                    value={draft.serviceAreas.join(", ")}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        serviceAreas: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </FieldWrap>
                <FieldWrap label="Opening hours" htmlFor="openingHours">
                  <Input id="openingHours" value={draft.openingHours} onChange={(e) => setDraft({ ...draft, openingHours: e.target.value })} placeholder="e.g. Mon–Fri 8:00am–6:00pm" />
                </FieldWrap>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrap label="Website (optional)" htmlFor="website">
                    <Input id="website" value={draft.website} onChange={(e) => setDraft({ ...draft, website: e.target.value })} placeholder="https://" />
                  </FieldWrap>
                  <FieldWrap label="Instagram (optional)" htmlFor="instagram">
                    <Input id="instagram" value={draft.instagram} onChange={(e) => setDraft({ ...draft, instagram: e.target.value })} placeholder="@yourpractice" />
                  </FieldWrap>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <p className="mb-2 text-sm font-semibold">Species you care for</p>
                  <div className="flex flex-wrap gap-2">
                    {SPECIES_OPTIONS.map((s) => (
                      <Chip
                        key={s}
                        tone="sky"
                        active={draft.speciesCovered.includes(s)}
                        onClick={() => setDraft({ ...draft, speciesCovered: toggleIn(draft.speciesCovered, s as string) })}
                      >
                        {s}
                      </Chip>
                    ))}
                  </div>
                </div>
                <FieldWrap label="Breed or size restrictions (optional)" htmlFor="breedsServed">
                  <Input id="breedsServed" value={draft.breedsServed} onChange={(e) => setDraft({ ...draft, breedsServed: e.target.value })} placeholder="e.g. All breeds up to 60 lbs" />
                </FieldWrap>
                <div>
                  <p className="mb-2 text-sm font-semibold">Age groups served</p>
                  <div className="flex flex-wrap gap-2">
                    {AGE_GROUP_OPTIONS.map((a) => (
                      <Chip
                        key={a}
                        tone="sand"
                        active={draft.ageGroups.includes(a)}
                        onClick={() => setDraft({ ...draft, ageGroups: toggleIn(draft.ageGroups, a) })}
                      >
                        {a}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">Special care experience</p>
                  <div className="flex flex-wrap gap-2">
                    {SPECIAL_CARE_OPTIONS.map((s) => (
                      <Chip
                        key={s}
                        tone="sage"
                        active={draft.specialCare.includes(s)}
                        onClick={() => setDraft({ ...draft, specialCare: toggleIn(draft.specialCare, s) })}
                      >
                        {s}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-[20px] bg-sand-surface p-4">
                  <input
                    id="emergency"
                    type="checkbox"
                    checked={draft.emergencyAvailable}
                    onChange={(e) => setDraft({ ...draft, emergencyAvailable: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[var(--color-coral-deep)]"
                  />
                  <div>
                    <label htmlFor="emergency" className="text-sm font-semibold">
                      We provide confirmed emergency availability
                    </label>
                    <p className="text-xs text-ink-secondary">
                      Only tick this if your practice truly offers emergency care. Our care team reviews it before the
                      badge appears on your profile.
                    </p>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {AMENITY_OPTIONS.map((a) => (
                      <Chip
                        key={a}
                        tone="sage"
                        active={draft.amenities.includes(a)}
                        onClick={() => setDraft({ ...draft, amenities: toggleIn(draft.amenities, a) })}
                      >
                        {a}
                      </Chip>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div>
                  <p className="mb-2 text-sm font-semibold">Services offered</p>
                  {serviceOptions.length === 0 ? (
                    <p className="text-sm text-ink-secondary">Pick your care categories in step 2 first, then come back here.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {serviceOptions.map((s) => (
                        <Chip
                          key={s}
                          active={draft.servicesOffered.includes(s)}
                          onClick={() => setDraft({ ...draft, servicesOffered: toggleIn(draft.servicesOffered, s) })}
                        >
                          {s}
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-3 rounded-[20px] bg-sand-surface p-4 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={draft.appointmentRequired}
                      onChange={(e) => setDraft({ ...draft, appointmentRequired: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-coral-deep)]"
                    />
                    Appointment required
                  </label>
                  <label className="flex items-center gap-3 rounded-[20px] bg-sand-surface p-4 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={draft.homeVisits}
                      onChange={(e) => setDraft({ ...draft, homeVisits: e.target.checked })}
                      className="h-4 w-4 accent-[var(--color-coral-deep)]"
                    />
                    Home visits available
                  </label>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold">Transport options</p>
                  <div className="flex flex-wrap gap-2">
                    {TRANSPORT_OPTIONS.map((t) => (
                      <Chip
                        key={t}
                        tone="sky"
                        active={draft.transportOptions.includes(t)}
                        onClick={() => setDraft({ ...draft, transportOptions: toggleIn(draft.transportOptions, t) })}
                      >
                        {t}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FieldWrap label="Boarding capacity (optional)" htmlFor="boardingCapacity">
                    <Input
                      id="boardingCapacity"
                      type="number"
                      min={0}
                      value={draft.boardingCapacity ?? ""}
                      onChange={(e) => setDraft({ ...draft, boardingCapacity: e.target.value ? Number(e.target.value) : undefined })}
                    />
                  </FieldWrap>
                  <FieldWrap label="Daycare capacity (optional)" htmlFor="daycareCapacity">
                    <Input
                      id="daycareCapacity"
                      type="number"
                      min={0}
                      value={draft.daycareCapacity ?? ""}
                      onChange={(e) => setDraft({ ...draft, daycareCapacity: e.target.value ? Number(e.target.value) : undefined })}
                    />
                  </FieldWrap>
                </div>
                <FieldWrap label="Vaccination requirements (optional)" htmlFor="vaccinationRequirements" hint="Important for boarding, daycare and training.">
                  <Input
                    id="vaccinationRequirements"
                    value={draft.vaccinationRequirements ?? ""}
                    onChange={(e) => setDraft({ ...draft, vaccinationRequirements: e.target.value })}
                  />
                </FieldWrap>
                <FieldWrap label="Drop-off & pickup arrangements (optional)" htmlFor="dropOffPickup">
                  <Input
                    id="dropOffPickup"
                    value={draft.dropOffPickup ?? ""}
                    onChange={(e) => setDraft({ ...draft, dropOffPickup: e.target.value })}
                  />
                </FieldWrap>
              </>
            )}

            {step === 5 && (
              <>
                <p className="text-sm text-ink-secondary">
                  Add professional qualifications or licences that pet owners should know about. Our care team checks
                  them during review. You can submit without credentials, but profiles with credentials are marked as
                  reviewed faster.
                </p>
                {draft.licenses.map((l, i) => (
                  <div key={i} className="card-soft space-y-3 bg-bg-base p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">License / certification {i + 1}</p>
                      <button
                        type="button"
                        aria-label="Remove license"
                        onClick={() => setDraft((d) => ({ ...d, licenses: d.licenses.filter((_, idx) => idx !== i) }))}
                        className="text-ink-secondary hover:text-danger"
                      >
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
                <Button type="button" variant="secondary" size="sm" onClick={addLicense}>
                  <Plus className="h-4 w-4" /> Add license
                </Button>
              </>
            )}

            {step === 6 && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrap label="Starting price (USD)" htmlFor="startingPrice">
                    <Input
                      id="startingPrice"
                      type="number"
                      min={0}
                      value={draft.pricing.startingPrice}
                      onChange={(e) => setDraft({ ...draft, pricing: { ...draft.pricing, startingPrice: Number(e.target.value) } })}
                    />
                  </FieldWrap>
                  <FieldWrap label="Price unit" htmlFor="priceUnit">
                    <Input
                      id="priceUnit"
                      value={draft.pricing.unit}
                      onChange={(e) => setDraft({ ...draft, pricing: { ...draft.pricing, unit: e.target.value } })}
                      placeholder="per visit"
                    />
                  </FieldWrap>
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold">Service packages (optional)</p>
                  {draft.pricing.packages.map((p, i) => (
                    <div key={i} className="mb-3 grid grid-cols-1 gap-3 rounded-[20px] bg-bg-base p-4 sm:grid-cols-[1fr_100px_1.4fr_auto] sm:items-end">
                      <FieldWrap label="Name">
                        <Input value={p.name} onChange={(e) => updatePackage(i, { name: e.target.value })} />
                      </FieldWrap>
                      <FieldWrap label="Price">
                        <Input type="number" min={0} value={p.price} onChange={(e) => updatePackage(i, { price: Number(e.target.value) })} />
                      </FieldWrap>
                      <FieldWrap label="Note">
                        <Input value={p.note} onChange={(e) => updatePackage(i, { note: e.target.value })} />
                      </FieldWrap>
                      <button
                        type="button"
                        aria-label="Remove package"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            pricing: { ...d.pricing, packages: d.pricing.packages.filter((_, idx) => idx !== i) },
                          }))
                        }
                        className="mb-2 text-ink-secondary hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <Button type="button" variant="secondary" size="sm" onClick={addPackage}>
                    <Plus className="h-4 w-4" /> Add package
                  </Button>
                </div>

                <FieldWrap label="Profile photo URL" htmlFor="avatarUrl" hint="Paste an image URL for this demo.">
                  <Input id="avatarUrl" value={draft.avatarUrl} onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Cover photo URL" htmlFor="heroImageUrl">
                  <Input id="heroImageUrl" value={draft.heroImageUrl} onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })} />
                </FieldWrap>
                <FieldWrap label="Gallery photo URLs" htmlFor="gallery" hint="Separate each photo URL with a comma.">
                  <Input
                    id="gallery"
                    value={draft.gallery.join(", ")}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        gallery: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </FieldWrap>
                <FieldWrap label="Introduction video link (optional)" htmlFor="introVideoUrl">
                  <Input id="introVideoUrl" value={draft.introVideoUrl ?? ""} onChange={(e) => setDraft({ ...draft, introVideoUrl: e.target.value })} placeholder="https://" />
                </FieldWrap>
              </>
            )}

            {step === 7 && (
              <div className="space-y-3 text-sm">
                <ReviewRow label="Name" value={draft.name || "—"} />
                <ReviewRow label="Contact person" value={draft.contactPerson || "—"} />
                <ReviewRow label="Categories" value={draft.serviceTypes.join(", ") || "—"} />
                <ReviewRow label="Location" value={draft.location.city ? `${draft.location.city}, ${draft.location.region}` : "—"} />
                <ReviewRow label="Species covered" value={draft.speciesCovered.join(", ") || "—"} />
                <ReviewRow label="Services" value={String(draft.servicesOffered.length)} />
                <ReviewRow label="Credentials" value={String(draft.licenses.length)} />
                <ReviewRow label="Starting price" value={`$${draft.pricing.startingPrice} ${draft.pricing.unit}`} />
                <ReviewRow label="Photos" value={String(new Set([draft.heroImageUrl, draft.avatarUrl, ...draft.gallery].filter(Boolean)).size)} />
                <p className="pt-4 text-ink-secondary">
                  Your profile goes to our care team for review. It won&apos;t appear in search until it&apos;s approved.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {stepError && (
          <p className="mt-5 rounded-2xl bg-danger-tint px-4 py-3 text-sm font-semibold text-danger" role="alert">
            {stepError}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-sand-surface pt-6">
          {step === 1 ? (
            <Link href="/dashboard" className="text-sm font-semibold text-ink-secondary hover:text-ink-primary">
              Cancel
            </Link>
          ) : (
            <Button variant="ghost" disabled={saving} onClick={() => persist(step - 1)}>
              ← Back
            </Button>
          )}
          {step < STEPS.length ? (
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

      <PawDivider className="mt-10" />
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-sand-surface pb-2">
      <span className="text-ink-secondary">{label}</span>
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
