"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DRESS_CATEGORIES, DRESS_ITEMS, type DressCategory } from "@/lib/dress-data";

function DressesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = (searchParams.get("category") as DressCategory | null) ?? null;
  const [category, setCategory] = useState<DressCategory | null>(
    initialCategory && (DRESS_CATEGORIES as readonly string[]).includes(initialCategory) ? initialCategory : null,
  );

  const items = useMemo(
    () => (category ? DRESS_ITEMS.filter((i) => i.category === category) : DRESS_ITEMS),
    [category],
  );

  const selectCategory = (cat: DressCategory | null) => {
    setCategory(cat);
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    router.replace(`/dresses${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-12">
      <nav className="mb-4 text-xs text-ink-secondary">
        <Link href="/" className="hover:text-champagne-accent">Home</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-primary">Dress catalogue</span>
      </nav>

      <h1 className="font-display text-4xl font-medium text-ink-primary sm:text-5xl">
        {category ?? "Dress catalogue"}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
        A look at the styles couples and their wedding parties are choosing, organised by category. Browse by style, then find vendors in the directory who can bring it to life.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => selectCategory(null)}
          className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
            category === null
              ? "border-champagne-accent bg-champagne-tint text-ink-primary"
              : "border-border-input bg-bg-surface text-ink-secondary hover:border-champagne-accent"
          }`}
        >
          All
        </button>
        {DRESS_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => selectCategory(cat)}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              category === cat
                ? "border-champagne-accent bg-champagne-tint text-ink-primary"
                : "border-border-input bg-bg-surface text-ink-secondary hover:border-champagne-accent"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {items.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl border border-border-card bg-white shadow-sm">
              <div className="h-[200px] w-full" style={{ background: item.gradient }} aria-hidden />
              <div className="px-3 py-3">
                <p className="text-xs uppercase tracking-wide text-ink-secondary/70">{item.category}</p>
                <p className="mt-0.5 text-sm font-medium text-ink-primary">{item.style}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-border-card bg-bg-surface px-6 py-12 text-center">
          <p className="text-sm text-ink-secondary">No looks catalogued in this category yet — check back soon.</p>
        </div>
      )}

      <div className="mt-12 rounded-2xl border border-callout-border bg-callout-bg px-6 py-6 text-center">
        <p className="text-sm text-ink-secondary">Looking for a vendor to bring your look to life?</p>
        <Link
          href="/directory"
          className="mt-3 inline-block rounded-full bg-champagne-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-champagne-accent-hover"
        >
          Browse the directory
        </Link>
      </div>
    </div>
  );
}

export default function DressesPage() {
  return (
    <Suspense>
      <DressesContent />
    </Suspense>
  );
}
