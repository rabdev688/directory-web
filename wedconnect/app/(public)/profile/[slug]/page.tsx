"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FadeInImage } from "@/components/ui/FadeInImage";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Heart, X, ChevronLeft, ChevronRight } from "lucide-react";
import { getProfileBySlug, isVendorSaved, toggleSavedVendor } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { CategoryTag, PriceChip } from "@/components/ui/Badge";
import { OrnamentDivider } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { EnquiryForm } from "@/components/features/EnquiryForm";
import { cn, formatPrice, formatWeddingDate } from "@/lib/utils";

function Gallery({ images, name }: { images: string[]; name: string }) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  function openLightbox(idx: number) {
    triggerRef.current = document.activeElement as HTMLElement;
    setLightboxIdx(idx);
  }

  function closeLightbox() {
    setLightboxIdx(null);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (lightboxIdx === null) return;
    closeButtonRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? i : (i + 1) % images.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, images.length]);

  if (images.length === 0) return null;

  const showGrid = images.length >= 5;
  const visible = showGrid ? images.slice(0, 5) : images;

  const sideImages = visible.slice(1, showGrid ? 5 : 2);
  const singleSideImage = !showGrid && sideImages.length === 1;

  return (
    <>
      <div
        className={cn(
          "relative grid h-[452px] gap-3 overflow-hidden rounded-[24px]",
          visible.length === 1 ? "grid-cols-1" : "grid-cols-3",
        )}
      >
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className={cn(
            "relative h-full overflow-hidden",
            visible.length === 1 ? "col-span-1 rounded-[24px]" : "col-span-2 rounded-l-[24px] rounded-r-[4px]",
          )}
        >
          <FadeInImage src={visible[0]} alt={name} fill priority className="object-cover" />
        </button>
        {visible.length > 1 && (
          <div className={cn("grid h-full gap-3", showGrid ? "grid-cols-2 grid-rows-2" : singleSideImage ? "" : "grid-rows-2")}>
            {sideImages.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => openLightbox(i + 1)}
                className={cn(
                  "relative h-full overflow-hidden",
                  !showGrid && "rounded-r-[24px] rounded-l-[4px]",
                  showGrid && i === 1 && "rounded-tr-[24px] rounded-l-[4px]",
                  showGrid && i === 3 && "rounded-br-[24px] rounded-l-[4px]",
                  showGrid && (i === 0 || i === 2) && "rounded-[4px]",
                )}
              >
                <FadeInImage src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="absolute bottom-4 right-4 rounded-full bg-white px-4 py-2 text-xs font-medium text-ink-primary shadow-md hover:bg-champagne-tint"
          >
            Show all {images.length} photos
          </button>
        )}
      </div>

      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${name} photo gallery`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-primary/95 p-6"
            onClick={closeLightbox}
          >
            <button
              ref={closeButtonRef}
              aria-label="Close gallery"
              onClick={closeLightbox}
              className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  aria-label="Previous photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i === null ? i : (i - 1 + images.length) % images.length));
                  }}
                  className="absolute left-6 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  aria-label="Next photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i === null ? i : (i + 1) % images.length));
                  }}
                  className="absolute right-6 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <div className="relative h-[80vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <Image src={images[lightboxIdx]} alt={`${name} photo ${lightboxIdx + 1}`} fill className="object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [saved, setSaved] = useState(false);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    getProfileBySlug(params.slug)
      .then((p) => {
        setProfile(p);
        setError(false);
        if (p) setSaved(isVendorSaved(p.id));
      })
      .catch(() => setError(true));
  }, [params.slug, reloadKey]);

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-[1232px] px-6 py-10">
        <Skeleton className="mb-6 h-[452px] w-full rounded-[24px]" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile as Profile;

  return (
    <div className="mx-auto max-w-[1232px] px-6 py-10">
      <p className="mb-4 text-xs text-ink-secondary">
        <Link href="/" className="hover:text-champagne-accent">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/directory?category=${encodeURIComponent(p.category)}`} className="hover:text-champagne-accent">
          {p.category}
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/directory?region=${encodeURIComponent(p.region)}`} className="hover:text-champagne-accent">
          {p.region}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink-primary">{p.name}</span>
      </p>

      <Gallery images={p.showreelImages} name={p.name} />

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_300px]">
        <div className="space-y-14">
          <section>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <CategoryTag category={p.category} />
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[2.6rem] font-medium leading-tight sm:text-[4rem]">{p.name}</h1>
                <p className="mt-2 font-display text-xl italic text-champagne-accent">{p.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setSaved(toggleSavedVendor(p.id))}
                aria-pressed={saved}
                className="flex items-center gap-2 rounded-full border border-border-input bg-bg-surface px-5 py-2.5 text-sm font-medium text-ink-primary hover:border-champagne-accent"
              >
                <Heart className={cn("h-4 w-4", saved && "fill-champagne-accent text-champagne-accent")} />
                {saved ? "Saved" : "Save"}
              </button>
            </div>

            {p.rating > 0 && (
              <Link href="#testimonials" className="mt-3 inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-champagne-accent">
                <Star className="h-3.5 w-3.5 fill-champagne-accent text-champagne-accent" />
                {p.rating.toFixed(1)} ({p.reviewCount} reviews)
              </Link>
            )}

            <div className="my-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-divider py-5 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-secondary">Region</p>
                <p className="mt-1 font-medium text-ink-primary">{p.region}</p>
              </div>
              {p.capacity && (
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-secondary">Capacity</p>
                  <p className="mt-1 font-medium text-ink-primary">
                    {p.capacity.min}–{p.capacity.max} guests
                  </p>
                </div>
              )}
              {p.packages[0] && (
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-secondary">Starting from</p>
                  <p className="mt-1 font-medium text-ink-primary">{formatPrice(p.packages[0].priceFrom)}</p>
                </div>
              )}
            </div>

            <h2 className="mb-3 font-display text-2xl font-medium">About</h2>
            <p className="text-base leading-relaxed text-ink-secondary">{p.bio}</p>
          </section>

          <section>
            <OrnamentDivider className="mb-8" />
            <h2 className="mb-6 font-display text-2xl font-medium">Packages &amp; Pricing</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {p.packages.map((pkg, i) => (
                <motion.div
                  key={pkg.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.08 }}
                  className="card-elegant card-elegant-hover p-6"
                >
                  <h3 className="font-display text-lg font-medium">{pkg.name}</h3>
                  <PriceChip label={`From ${formatPrice(pkg.priceFrom)}`} className="my-3" />
                  <ul className="space-y-1.5 text-sm text-ink-secondary">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc}>— {inc}</li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </section>

          {p.capacity && (
            <section>
              <OrnamentDivider className="mb-8" />
              <h2 className="mb-4 font-display text-2xl font-medium">Capacity &amp; Logistics</h2>
              <p className="text-sm text-ink-secondary">
                Comfortably hosts <span className="font-medium text-ink-primary">{p.capacity.min}–{p.capacity.max} guests</span>.
              </p>
            </section>
          )}

          <section>
            <OrnamentDivider className="mb-8" />
            <h2 className="mb-6 font-display text-2xl font-medium">Showreel</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {p.showreelImages.map((img, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, ease: "easeOut", delay: i * 0.06 }}
                  className="group relative h-36 overflow-hidden rounded-2xl"
                >
                  <Image src={img} alt="" fill className="object-cover transition-transform duration-500 ease-out group-hover:scale-110" />
                </motion.div>
              ))}
            </div>
          </section>

          <section id="testimonials">
            <OrnamentDivider className="mb-8" />
            <h2 className="mb-6 font-display text-2xl font-medium">Testimonials</h2>
            {p.testimonials.length === 0 ? (
              <p className="text-sm text-ink-secondary">This vendor is still gathering their first testimonials.</p>
            ) : (
              <div className="space-y-8">
                {p.testimonials.map((t, i) => (
                  <motion.blockquote
                    key={t.coupleNames}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.1 }}
                    className="border-l-2 border-champagne-accent/40 pl-6"
                  >
                    <p className="font-display text-xl italic leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                    <footer className="mt-2 text-sm text-ink-secondary">
                      — {t.coupleNames}, married {formatWeddingDate(t.weddingDate)}
                    </footer>
                  </motion.blockquote>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-28 lg:h-fit" id="enquiry">
          <EnquiryForm profileId={p.id} vendorName={p.name} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-divider bg-bg-surface p-4 shadow-lg sm:hidden">
        <a
          href="#enquiry"
          className="flex w-full items-center justify-center rounded-full border border-champagne-accent bg-champagne-accent px-6 py-3 text-sm font-medium text-white hover:bg-champagne-accent-hover"
        >
          Request Details
        </a>
      </div>
    </div>
  );
}
