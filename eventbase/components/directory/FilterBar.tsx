"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { Select } from "@/components/ui/Select";
import {
  AVAILABILITY_OPTIONS,
  CATEGORY_OPTIONS,
  OCCASION_OPTIONS,
  QUOTE_BASIS_OPTIONS,
  type AvailabilityStatus,
  type Category,
  type Occasion,
  type QuoteBasis,
} from "@/lib/types";
import { formatQuoteBasis, cn } from "@/lib/utils";

export type SortKey = "rating" | "name" | "price-low" | "price-high";
export type DirectoryView = "grid" | "list";

export interface DirectoryFilters {
  query: string;
  category: Category | "";
  region: string;
  occasion: Occasion | "";
  availability: AvailabilityStatus | "";
  quoteBasis: QuoteBasis | "";
  savedOnly: boolean;
  sort: SortKey;
  view: DirectoryView;
}

export const EMPTY_DIRECTORY_FILTERS: DirectoryFilters = {
  query: "",
  category: "",
  region: "",
  occasion: "",
  availability: "",
  quoteBasis: "",
  savedOnly: false,
  sort: "rating",
  view: "grid",
};

interface FilterBarProps {
  filters: DirectoryFilters;
  onChange: (patch: Partial<DirectoryFilters>) => void;
  onClear: () => void;
  regions: string[];
  categoryCounts: Record<Category, number>;
  savedCount: number;
  shown: number;
  total: number;
  loading: boolean;
}

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };
const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

export function FilterBar({
  filters,
  onChange,
  onClear,
  regions,
  categoryCounts,
  savedCount,
  shown,
  total,
  loading,
}: FilterBarProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const reduce = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);

  const advancedActive = [filters.region, filters.occasion, filters.availability, filters.quoteBasis].filter(
    Boolean
  ).length;
  const anyActive =
    !!filters.query ||
    !!filters.category ||
    !!filters.region ||
    !!filters.occasion ||
    !!filters.availability ||
    !!filters.quoteBasis ||
    filters.savedOnly;

  useEffect(() => {
    const focus = () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    const onHotkey = () => focus();
    window.addEventListener("eb:focus-search", onHotkey);
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("focus") === "search") {
      focus();
    }
    return () => window.removeEventListener("eb:focus-search", onHotkey);
  }, []);

  const pillBase =
    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[12.5px] font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]";
  const pillOff = "border-ink/12 bg-transparent text-ink-dim hover:border-ink/30 hover:text-ink";
  const pillOn = "border-signal bg-signal text-signal-ink";

  return (
    <div className="border-y border-ink/12 py-5">
      {/* Row 1 — search, sort, layout */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search suppliers</span>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Search suppliers, capability or equipment…"
            className="h-11 w-full rounded-full border border-ink/12 bg-surface/65 pl-11 pr-16 text-[13.5px] text-ink outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-ink-mute hover:border-ink/25 focus:border-ink/35 focus:bg-surface focus:shadow-[0_0_0_3px_rgba(169,119,63,0.16)]"
          />
          {filters.query ? (
            <button
              type="button"
              onClick={() => onChange({ query: "" })}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-ink/[0.05] hover:text-ink"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded-full border border-ink/12 px-2 py-0.5 font-mono text-[9.5px] text-ink-mute sm:block">
              ⌘K
            </kbd>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Sort suppliers"
            className="h-11 min-w-0 flex-1 sm:w-44 sm:flex-none"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortKey })}
          >
            <option value="rating">Sort: Top rated</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </Select>

          <div
            className="flex h-11 shrink-0 items-center gap-0.5 rounded-full border border-ink/12 bg-ink/[0.035] p-1"
            role="group"
            aria-label="Result layout"
          >
            {(["grid", "list"] as const).map((v) => {
              const active = filters.view === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChange({ view: v })}
                  aria-pressed={active}
                  aria-label={v === "grid" ? "Grid view" : "List view"}
                  className={cn(
                    "relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 active:scale-[0.94]",
                    active ? "text-ink" : "text-ink-mute hover:text-ink"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="view-pill"
                      className="absolute inset-0 rounded-full bg-surface shadow-[0_2px_8px_rgba(48,34,18,0.12)]"
                      transition={reduce ? { duration: 0 } : SPRING}
                      aria-hidden="true"
                    />
                  )}
                  {v === "grid" ? (
                    <LayoutGrid className="relative z-[1] h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                  ) : (
                    <List className="relative z-[1] h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onChange({ savedOnly: !filters.savedOnly })}
            aria-pressed={filters.savedOnly}
            aria-label={`Saved suppliers (${savedCount})`}
            className={cn(
              "inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-[12.5px] font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]",
              filters.savedOnly
                ? "border-signal bg-signal text-signal-ink"
                : "border-ink/12 bg-surface/65 text-ink-dim hover:border-ink/25 hover:text-ink"
            )}
          >
            <Heart
              className={cn("h-3.5 w-3.5", filters.savedOnly && "fill-bronze-soft text-bronze-soft")}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="tabular font-mono text-[11px]">{savedCount}</span>
            <span className="hidden sm:inline">Saved</span>
          </button>
        </div>
      </div>

      {/* Row 2 — disciplines, filters, count */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="no-scrollbar -mx-1 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-1 py-0.5">
          <button
            type="button"
            onClick={() => onChange({ category: "" })}
            aria-pressed={filters.category === ""}
            className={cn(pillBase, filters.category === "" ? pillOn : pillOff)}
          >
            All
            <span className="tabular font-mono text-[10px] opacity-60">{total || "—"}</span>
          </button>
          {CATEGORY_OPTIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange({ category: filters.category === c ? "" : c })}
              aria-pressed={filters.category === c}
              className={cn(pillBase, filters.category === c ? pillOn : pillOff)}
            >
              {c}
              <span className="tabular font-mono text-[10px] opacity-60">{categoryCounts[c] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdvancedOpen((o) => !o)}
            aria-expanded={advancedOpen}
            className={cn(
              pillBase,
              advancedOpen || advancedActive > 0
                ? "border-ink/25 bg-surface text-ink"
                : "border-ink/12 bg-transparent text-ink-dim hover:border-ink/30 hover:text-ink"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
            {filters.region || filters.occasion ? "Filters" : "More filters"}
            {advancedActive > 0 && (
              <span className="tabular inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-signal px-1 font-mono text-[9.5px] font-semibold text-signal-ink">
                {advancedActive}
              </span>
            )}
          </button>

          {anyActive && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-[12.5px] font-medium text-ink-dim transition-colors duration-150 hover:bg-ink/[0.05] hover:text-ink active:scale-[0.98]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Clear
            </button>
          )}

          <p
            className="tabular hidden font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute xl:block"
            aria-live="polite"
          >
            {loading ? "Loading suppliers…" : `${shown} / ${total} suppliers`}
          </p>
        </div>
      </div>

      <p className="tabular mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute xl:hidden" aria-live="polite">
        {loading ? "Loading suppliers…" : `${shown} / ${total} suppliers`}
      </p>

      <AnimatePresence initial={false}>
        {advancedOpen && (
          <motion.div
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.32, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid gap-3 rounded-[22px] border border-ink/10 bg-surface/65 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-mute">
                  Region
                </span>
                <Select
                  aria-label="Filter by region"
                  className="h-10 w-full"
                  value={filters.region}
                  onChange={(e) => onChange({ region: e.target.value })}
                >
                  <option value="">All regions</option>
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-mute">
                  Occasion
                </span>
                <Select
                  aria-label="Filter by occasion"
                  className="h-10 w-full"
                  value={filters.occasion}
                  onChange={(e) => onChange({ occasion: e.target.value as Occasion | "" })}
                >
                  <option value="">All occasions</option>
                  {OCCASION_OPTIONS.map((o) => (
                    <option key={o.label} value={o.label}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-mute">
                  Availability
                </span>
                <Select
                  aria-label="Filter by availability"
                  className="h-10 w-full"
                  value={filters.availability}
                  onChange={(e) => onChange({ availability: e.target.value as AvailabilityStatus | "" })}
                >
                  <option value="">Any availability</option>
                  {AVAILABILITY_OPTIONS.map((a) => (
                    <option key={a} value={a}>
                      {a.charAt(0).toUpperCase() + a.slice(1)}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-mute">
                  Quote basis
                </span>
                <Select
                  aria-label="Filter by quote basis"
                  className="h-10 w-full"
                  value={filters.quoteBasis}
                  onChange={(e) => onChange({ quoteBasis: e.target.value as QuoteBasis | "" })}
                >
                  <option value="">Any quote basis</option>
                  {QUOTE_BASIS_OPTIONS.map((q) => (
                    <option key={q} value={q}>
                      {formatQuoteBasis(q)}
                    </option>
                  ))}
                </Select>
              </label>
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute sm:col-span-2 lg:col-span-4">
                Filters apply as you choose them.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
