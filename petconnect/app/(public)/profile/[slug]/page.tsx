"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  CalendarClock,
  Check,
  Clock,
  ExternalLink,
  Heart,
  Home,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { getFavouriteIds, getProfileBySlug, toggleFavourite } from "@/lib/storage";
import { MEDICAL_CATEGORIES, type Profile } from "@/lib/types";
import { AmenityPill, Pill, SpeciesPill } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { PawDivider } from "@/components/ui/Illustration";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { useToast } from "@/components/ui/Toast";
import { cn, formatPrice } from "@/lib/utils";

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const { user } = useCurrentUser();
  const { show } = useToast();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFav, setIsFav] = useState(false);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getProfileBySlug(params.slug)
      .then((p) => {
        setProfile(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, [params.slug, reloadKey]);

  useEffect(() => {
    let active = true;
    if (user?.role === "customer") {
      getFavouriteIds(user.id)
        .then((ids) => {
          if (active) setIsFav(profile ? ids.includes(profile.id) : false);
        })
        .catch(() => {
          if (active) setIsFav(false);
        });
    } else {
      Promise.resolve().then(() => {
        if (active) setIsFav(false);
      });
    }
    return () => {
      active = false;
    };
  }, [user, profile]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <Skeleton className="mb-6 h-72 w-full rounded-[28px]" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;
  const isMedical = p.serviceTypes.some((s) => MEDICAL_CATEGORIES.includes(s));

  async function handleFavourite() {
    if (!user || user.role !== "customer") {
      show("Sign in as a pet owner to save favourites.", "error");
      return;
    }
    try {
      const now = await toggleFavourite(user.id, p.id);
      setIsFav(now);
      show(now ? `${p.name} saved to your favourites.` : `${p.name} removed from favourites.`);
    } catch {
      show("Couldn't update your favourites — try again.", "error");
    }
  }

  return (
    <div>
      <div className="relative h-72 w-full sm:h-[26rem]">
        <Image src={p.heroImageUrl} alt={`${p.name} — ${p.tagline}`} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/45 via-transparent to-transparent" />
        <div className="absolute left-1/2 top-5 flex w-full max-w-5xl -translate-x-1/2 items-center justify-between px-6">
          <Link
            href="/directory"
            className="inline-flex items-center gap-1.5 rounded-full bg-bg-surface/95 px-4 py-2 text-sm font-semibold text-ink-primary shadow-[0_4px_16px_rgba(59,46,42,0.15)] hover:bg-bg-surface"
          >
            <ArrowLeft className="h-4 w-4" /> All care
          </Link>
          <button
            onClick={handleFavourite}
            aria-label={isFav ? "Remove from favourites" : "Save to favourites"}
            aria-pressed={isFav}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-surface/95 shadow-[0_4px_16px_rgba(59,46,42,0.15)] transition-transform hover:scale-110"
          >
            <Heart className={cn("h-5 w-5", isFav ? "fill-coral-deep text-coral-deep" : "text-ink-secondary")} />
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 z-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="card-soft -mt-28 bg-bg-surface p-6 sm:-mt-32 sm:p-8"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-4 border-bg-surface">
                  <Image src={p.avatarUrl} alt={p.contactPerson} fill className="object-cover" sizes="80px" />
                </div>
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap gap-2">
                    {p.serviceTypes.map((s) => (
                      <Pill key={s} label={s} tone="coral" />
                    ))}
                  </div>
                  <h1 className="font-display text-3xl leading-tight sm:text-4xl">{p.name}</h1>
                  <p className="mt-1.5 text-ink-secondary">{p.tagline}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-sand-surface pt-5 text-sm">
                {p.rating > 0 && (
                  <span className="flex items-center gap-1 font-semibold">
                    <Star className="h-4 w-4 fill-coral-primary text-coral-primary" />
                    {p.rating.toFixed(1)} ({p.reviewCount} reviews)
                  </span>
                )}
                <span className="flex items-center gap-1 text-ink-secondary">
                  <Award className="h-4 w-4" /> {p.yearsInPractice} years in practice
                </span>
                <span className="flex items-center gap-1 text-ink-secondary">
                  <MapPin className="h-4 w-4" /> {p.location.city}, {p.location.region}
                </span>
                <span className="flex items-center gap-1 text-ink-secondary">
                  <Users className="h-4 w-4" /> {p.providerType}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {p.licenses.length > 0 && <Pill label="Credentials on file" tone="success" />}
                {p.isRescue && <Pill label="Safeguarding reviewed" tone="sky" />}
                {p.emergencyAvailable && <Pill label="Emergency availability confirmed" tone="danger" />}
                {p.homeVisits && <Pill label="Home visits available" tone="sage" />}
              </div>
            </motion.div>

            {isMedical ? (
              <div className="mt-6 rounded-[20px] bg-sky-tint p-5 text-sm text-sky-ink">
                <p className="font-semibold">This is a veterinary medical service.</p>
                <p className="mt-1">
                  PetConnect lists the clinic&apos;s hours and services. We do not provide diagnosis, treatment or
                  emergency advice. Emergency availability is shown only when the provider confirmed it and our care
                  team reviewed it.
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-[20px] bg-sage-tint p-5 text-sm text-sage-ink">
                <p className="font-semibold">This is a non-medical pet service.</p>
                <p className="mt-1">For health concerns or emergencies, please contact a veterinary clinic directly.</p>
              </div>
            )}

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">About</h2>
              <p className="leading-relaxed text-ink-secondary">{p.bio}</p>
              <p className="mt-4 text-sm text-ink-secondary">
                Contact person: <span className="font-semibold text-ink-primary">{p.contactPerson}</span> · Service area:{" "}
                {p.serviceAreas.join(", ")}
              </p>
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">Services offered</h2>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {p.servicesOffered.map((s) => (
                  <li key={s} className="flex items-center gap-2 rounded-2xl bg-bg-surface px-4 py-3 text-sm shadow-[0_4px_16px_rgba(59,46,42,0.05)]">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-sage-tint text-sage-ink">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="card-soft bg-bg-surface p-5">
                <h2 className="font-display mb-3 flex items-center gap-2 text-lg font-semibold">
                  <Clock className="h-5 w-5 text-coral-deep" /> Opening hours
                </h2>
                <p className="text-sm text-ink-secondary">{p.openingHours}</p>
                <p className="mt-3 flex items-start gap-1.5 text-sm text-ink-secondary">
                  <Home className="mt-0.5 h-4 w-4 flex-shrink-0" /> {p.address}
                </p>
              </div>
              <div className="card-soft bg-bg-surface p-5">
                <h2 className="font-display mb-3 flex items-center gap-2 text-lg font-semibold">
                  <CalendarClock className="h-5 w-5 text-coral-deep" /> Booking &amp; visits
                </h2>
                <ul className="space-y-1.5 text-sm text-ink-secondary">
                  <li>Appointment required: {p.appointmentRequired ? "Yes" : "No, walk-ins welcome"}</li>
                  <li>Home visits: {p.homeVisits ? "Available" : "Not offered"}</li>
                  {p.transportOptions.length > 0 && <li>Transport: {p.transportOptions.join(", ")}</li>}
                  {p.boardingCapacity ? <li>Boarding capacity: {p.boardingCapacity} pets</li> : null}
                  {p.daycareCapacity ? <li>Daycare capacity: {p.daycareCapacity} pets per day</li> : null}
                </ul>
              </div>
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">Species &amp; animals covered</h2>
              <div className="flex flex-wrap gap-2">
                {p.speciesCovered.map((s) => (
                  <SpeciesPill key={s} label={s} />
                ))}
              </div>
              {p.breedsServed && (
                <p className="mt-3 text-sm text-ink-secondary">
                  <span className="font-semibold text-ink-primary">Breeds &amp; sizes:</span> {p.breedsServed}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {p.ageGroups.map((a) => (
                  <Pill key={a} label={a} tone="sand" />
                ))}
              </div>
              {p.specialCare.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-sm font-semibold">Special care experience</p>
                  <div className="flex flex-wrap gap-2">
                    {p.specialCare.map((s) => (
                      <Pill key={s} label={s} tone="sage" />
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">Facilities &amp; amenities</h2>
              <div className="flex flex-wrap gap-2">
                {p.amenities.map((a) => (
                  <AmenityPill key={a} label={a} />
                ))}
                {p.transportOptions.map((t) => (
                  <AmenityPill key={t} label={t} />
                ))}
              </div>
              {(p.vaccinationRequirements || p.dropOffPickup) && (
                <div className="card-soft mt-4 space-y-2 bg-bg-surface p-5 text-sm text-ink-secondary">
                  {p.vaccinationRequirements && (
                    <p>
                      <span className="font-semibold text-ink-primary">Vaccination requirements:</span>{" "}
                      {p.vaccinationRequirements}
                    </p>
                  )}
                  {p.dropOffPickup && (
                    <p>
                      <span className="font-semibold text-ink-primary">Drop-off &amp; pickup:</span> {p.dropOffPickup}
                    </p>
                  )}
                </div>
              )}
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">Pricing</h2>
              <p className="text-sm text-ink-secondary">
                Starting at <span className="font-display text-lg font-semibold text-ink-primary">{formatPrice(p.pricing.startingPrice)}</span>{" "}
                {p.pricing.unit}
              </p>
              {p.pricing.packages.length > 0 && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {p.pricing.packages.map((pkg) => (
                    <div key={pkg.name} className="card-soft bg-bg-surface p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-display font-semibold">{pkg.name}</p>
                        <p className="font-display font-semibold text-coral-ink">{pkg.price === 0 ? "Free" : formatPrice(pkg.price)}</p>
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary">{pkg.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {p.gallery.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display mb-3 text-2xl">Photos</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {p.gallery.map((src, i) => (
                    <div key={`${src}-${i}`} className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
                      <Image
                        src={src}
                        alt={`${p.name} photo ${i + 1}`}
                        fill
                        sizes="(min-width: 640px) 30vw, 50vw"
                        className="object-cover transition-transform duration-500 ease-out hover:scale-[1.04]"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.introVideoUrl && (
              <p className="mt-6">
                <a
                  href={p.introVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-coral-ink hover:underline"
                >
                  Watch introduction video <ExternalLink className="h-4 w-4" />
                </a>
              </p>
            )}

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">Licenses &amp; certifications</h2>
              {p.licenses.length > 0 ? (
                <ul className="space-y-2">
                  {p.licenses.map((l) => (
                    <li key={l.name} className="card-soft flex items-center justify-between gap-3 bg-bg-surface px-5 py-3 text-sm">
                      <span className="flex items-center gap-2 font-semibold">
                        <ShieldCheck className="h-4 w-4 text-success-ink" /> {l.name}
                      </span>
                      <span className="text-right text-ink-secondary">
                        {l.issuer} · {l.year}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-secondary">
                  No credentials are listed for this provider yet. Our care team reviewed this profile before publishing.
                </p>
              )}
            </section>

            <section className="mt-10">
              <h2 className="font-display mb-3 text-2xl">Reviews</h2>
              {p.reviewCount > 0 ? (
                <p className="text-sm text-ink-secondary">
                  {p.reviewCount} pet owners have rated {p.name} an average of {p.rating.toFixed(1)} stars.
                </p>
              ) : (
                <p className="text-sm text-ink-secondary">No reviews yet — be the first to visit and leave one.</p>
              )}
            </section>

            <PawDivider className="mt-12" />
          </div>

          <div className="lg:sticky lg:top-24 lg:h-fit">
            <EnquiryForm
              profileId={p.id}
              providerName={p.name}
              providerCity={p.location.city}
              providerRegion={p.location.region}
              servicesOffered={p.servicesOffered}
            />
            <div className="mt-4 rounded-[20px] bg-sand-surface p-5 text-sm text-ink-secondary">
              <p className="font-semibold text-ink-primary">A note on contact details</p>
              <p className="mt-1">
                {p.name}&apos;s direct email and phone are shared by our care team once you send an enquiry and the
                provider is ready to reply.
              </p>
              {p.website && (
                <a
                  href={p.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 font-semibold text-coral-ink hover:underline"
                >
                  Visit website <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
