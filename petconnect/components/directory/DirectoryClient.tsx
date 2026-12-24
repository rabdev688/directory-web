"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, MapPin, Search, ShieldCheck, SlidersHorizontal, Star, X } from "lucide-react";
import {
  getFavouriteIds,
  getInactiveCategories,
  getPublishedProfiles,
  toggleFavourite,
} from "@/lib/storage";
import type { Profile, ServiceType } from "@/lib/types";
import { SERVICE_TYPE_OPTIONS, SPECIES_OPTIONS } from "@/lib/types";
import { Pill, SpeciesPill } from "@/components/ui/Badge";
import { Chip } from "@/components/ui/Chip";
import { ProfileGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { SpotlightCard } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/ui/Toast";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { cn, formatPrice } from "@/lib/utils";

type Setting = "any" | "home" | "location";

interface DirectoryClientProps {
  initialQuery: string;
  initialService: string;
  initialSpecies: string;
}

export function DirectoryClient({ initialQuery, initialService, initialSpecies }: DirectoryClientProps) {
  const { user } = useCurrentUser();
  const { show } = useToast();

  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [inactive, setInactive] = useState<ServiceType[]>([]);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [query, setQuery] = useState(initialQuery);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>(() => {
    const valid = SERVICE_TYPE_OPTIONS.includes(initialService as ServiceType);
    return valid ? [initialService as ServiceType] : [];
  });
  const [species, setSpecies] = useState<string[]>(() =>
    SPECIES_OPTIONS.includes(initialSpecies as (typeof SPECIES_OPTIONS)[number]) ? [initialSpecies] : []
  );
  const [location, setLocation] = useState("");
  const [setting, setSetting] = useState<Setting>("any");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(300);
  const [sortBy, setSortBy] = useState<"recommended" | "rating" | "price">("recommended");

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let active = true;
    getPublishedProfiles()
      .then((p) => {
        if (!active) return;
        setProfiles(p);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });
    getInactiveCategories()
      .then((c) => {
        if (active) setInactive(c);
      })
      .catch(() => {
        if (active) setInactive([]);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;
    if (user?.role === "customer") {
      getFavouriteIds(user.id)
        .then((ids) => {
          if (active) setFavourites(ids);
        })
        .catch(() => {
          if (active) setFavourites([]);
        });
    } else {
      Promise.resolve().then(() => {
        if (active) setFavourites([]);
      });
    }
    return () => {
      active = false;
    };
  }, [user]);

  async function handleFavourite(profile: Profile) {
    if (!user || user.role !== "customer") {
      show("Sign in as a pet owner to save favourites.", "error");
      return;
    }
    try {
      const nowFav = await toggleFavourite(user.id, profile.id);
      setFavourites((prev) => (nowFav ? [...prev, profile.id] : prev.filter((id) => id !== profile.id)));
      show(nowFav ? `${profile.name} saved to your favourites.` : `${profile.name} removed from favourites.`);
    } catch {
      show("Couldn't update your favourites — try again.", "error");
    }
  }

  const activeCategories = useMemo(
    () => SERVICE_TYPE_OPTIONS.filter((s) => !inactive.includes(s)),
    [inactive]
  );

  function toggleServiceType(s: ServiceType) {
    setServiceTypes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }
  function toggleSpecies(s: string) {
    setSpecies((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }
  function clearFilters() {
    setQuery("");
    setServiceTypes([]);
    setSpecies([]);
    setLocation("");
    setSetting("any");
    setEmergencyOnly(false);
    setVerifiedOnly(false);
    setMaxPrice(300);
  }

  const filtered = useMemo(() => {
    if (!profiles) return [];
    const q = query.trim().toLowerCase();
    const loc = location.trim().toLowerCase();
    const result = profiles.filter((p) => {
      if (serviceTypes.length && !p.serviceTypes.some((s) => serviceTypes.includes(s))) return false;
      if (species.length && !p.speciesCovered.some((s) => species.includes(s))) return false;
      if (loc) {
        const haystack = `${p.location.city} ${p.location.region} ${p.serviceAreas.join(" ")} ${p.address}`.toLowerCase();
        if (!haystack.includes(loc)) return false;
      }
      if (setting === "home" && !p.homeVisits) return false;
      if (setting === "location" && p.homeVisits && p.providerType === "Solo provider") return false;
      if (emergencyOnly && !p.emergencyAvailable) return false;
      if (verifiedOnly && p.licenses.length === 0) return false;
      if (maxPrice < 300 && p.pricing.startingPrice > maxPrice) return false;
      if (q) {
        const haystack = [
          p.name,
          p.tagline,
          p.bio,
          p.location.city,
          p.location.region,
          ...p.serviceTypes,
          ...p.speciesCovered,
          ...p.servicesOffered,
          ...p.amenities,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return result.sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "price") return a.pricing.startingPrice - b.pricing.startingPrice;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.rating - a.rating;
    });
  }, [profiles, query, serviceTypes, species, location, setting, emergencyOnly, verifiedOnly, maxPrice, sortBy]);

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <p className="mb-3 text-sm font-semibold">Service category</p>
        <div className="flex flex-wrap gap-2">
          {activeCategories.map((s) => (
            <Chip key={s} active={serviceTypes.includes(s)} onClick={() => toggleServiceType(s)}>
              {s}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold">Species</p>
        <div className="flex flex-wrap gap-2">
          {SPECIES_OPTIONS.map((s) => (
            <Chip key={s} tone="sky" active={species.includes(s)} onClick={() => toggleSpecies(s)}>
              {s}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold">Care setting</p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "any", label: "Any setting" },
              { id: "home", label: "Home visits" },
              { id: "location", label: "At their place" },
            ] as const
          ).map((opt) => (
            <Chip key={opt.id} tone="sage" active={setting === opt.id} onClick={() => setSetting(opt.id)}>
              {opt.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold">Trust</p>
        <div className="flex flex-wrap gap-2">
          <Chip tone="sand" active={verifiedOnly} onClick={() => setVerifiedOnly((v) => !v)}>
            Credentials on file
          </Chip>
          <Chip tone="sand" active={emergencyOnly} onClick={() => setEmergencyOnly((v) => !v)}>
            Confirmed emergency care
          </Chip>
        </div>
        <p className="mt-2 text-xs text-ink-secondary">
          Emergency availability is shown only when the provider confirmed it and our care team reviewed it.
        </p>
      </div>

      <div>
        <label htmlFor="price-range" className="mb-2 block text-sm font-semibold">
          Starting price: {maxPrice >= 300 ? "Any" : `up to ${formatPrice(maxPrice)}`}
        </label>
        <input
          id="price-range"
          type="range"
          min={0}
          max={300}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-ink-secondary">
          <span>$0</span>
          <span>Any</span>
        </div>
      </div>

      <Button variant="ghost" size="sm" onClick={clearFilters}>
        Clear all filters
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Find Care Nearby</h1>
          <p className="mt-2 text-sm text-ink-secondary" aria-live="polite">
            {profiles === null
              ? "Fetching reviewed providers…"
              : `${filtered.length} great ${filtered.length === 1 ? "match" : "matches"}`}
            {serviceTypes.length === 1 ? ` in ${serviceTypes[0]}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="sr-only">
            Sort results
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-full border-2 border-sand-surface bg-bg-surface px-4 py-2.5 text-sm font-semibold outline-none focus:border-coral-deep"
          >
            <option value="recommended">Recommended</option>
            <option value="rating">Highest rated</option>
            <option value="price">Lowest starting price</option>
          </select>
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center gap-2 rounded-full bg-bg-surface px-4 py-2.5 text-sm font-semibold shadow-[0_4px_16px_rgba(59,46,42,0.08)] md:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2 rounded-full bg-bg-surface px-4 py-2.5 shadow-[0_4px_16px_rgba(59,46,42,0.06)]">
          <Search className="h-4 w-4 flex-shrink-0 text-ink-secondary" aria-hidden="true" />
          <label htmlFor="dir-search" className="sr-only">
            Search by name or service
          </label>
          <input
            id="dir-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, service or breed"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-secondary"
          />
        </div>
        <div className="flex items-center gap-2 rounded-full bg-bg-surface px-4 py-2.5 shadow-[0_4px_16px_rgba(59,46,42,0.06)]">
          <MapPin className="h-4 w-4 flex-shrink-0 text-ink-secondary" aria-hidden="true" />
          <label htmlFor="dir-location" className="sr-only">
            Filter by location
          </label>
          <input
            id="dir-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, region or service area"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-secondary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[270px_1fr]">
        <aside className="card-soft hidden h-fit bg-bg-surface p-6 md:block" aria-label="Filters">
          {filterPanel}
        </aside>

        <div>
          {error && <ErrorState onRetry={load} />}
          {!error && profiles === null && <ProfileGridSkeleton />}
          {!error && profiles !== null && filtered.length === 0 && (
            <EmptyState
              title="No matches yet — try widening your search area."
              description="Loosen a filter or two and we'll find someone great for your pet."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )}
          {!error && filtered.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.035, ease: "easeOut" }}
                >
                  <SpotlightCard className="card-soft group h-full bg-bg-surface">
                    <button
                      onClick={() => handleFavourite(p)}
                      aria-label={favourites.includes(p.id) ? `Remove ${p.name} from favourites` : `Save ${p.name} to favourites`}
                      aria-pressed={favourites.includes(p.id)}
                      className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-bg-surface/95 shadow-[0_4px_12px_rgba(59,46,42,0.15)] transition-transform hover:scale-110"
                    >
                      <Heart
                        className={cn(
                          "h-4.5 w-4.5 transition-colors",
                          favourites.includes(p.id) ? "fill-coral-deep text-coral-deep" : "text-ink-secondary"
                        )}
                      />
                    </button>
                    <Link href={`/profile/${p.slug}`} className="relative z-10 block">
                      <div className="relative h-44 w-full overflow-hidden">
                        <Image
                          src={p.heroImageUrl}
                          alt={`${p.name} — ${p.tagline}`}
                          fill
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        {p.featured && <Pill label="Featured" tone="coralSolid" className="absolute left-3 top-3" />}
                      </div>
                      <div className="p-5">
                        <div className="mb-1 flex items-start justify-between gap-2">
                          <p className="font-display text-lg font-semibold leading-snug">{p.name}</p>
                          {p.rating > 0 && (
                            <span className="flex flex-shrink-0 items-center gap-1 text-xs font-semibold text-ink-secondary">
                              <Star className="h-3.5 w-3.5 fill-coral-primary text-coral-primary" />
                              {p.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <p className="mb-3 flex items-center gap-1 text-xs text-ink-secondary">
                          <MapPin className="h-3.5 w-3.5" /> {p.location.city}, {p.location.region}
                          {p.licenses.length > 0 && (
                            <span className="ml-2 inline-flex items-center gap-1 text-success-ink">
                              <ShieldCheck className="h-3.5 w-3.5" /> Credentials
                            </span>
                          )}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {p.serviceTypes.slice(0, 2).map((s) => (
                            <Pill key={s} label={s} tone="coral" />
                          ))}
                          {p.speciesCovered.slice(0, 2).map((s) => (
                            <SpeciesPill key={s} label={s} />
                          ))}
                        </div>
                        <p className="mt-4 text-sm font-semibold text-ink-primary">
                          From {formatPrice(p.pricing.startingPrice)}{" "}
                          <span className="font-normal text-ink-secondary">{p.pricing.unit}</span>
                        </p>
                      </div>
                    </Link>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom sheet */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:hidden"
          >
            <div className="absolute inset-0 bg-ink-primary/30" onClick={() => setMobileFiltersOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-[32px] bg-bg-base p-6 pb-28"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-xl font-semibold">Filters</p>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-full p-1.5 hover:bg-sand-surface"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
              <div className="fixed inset-x-0 bottom-0 bg-bg-surface p-4 shadow-[0_-4px_16px_rgba(59,46,42,0.1)]">
                <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                  Show {filtered.length} {filtered.length === 1 ? "result" : "results"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
