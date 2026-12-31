import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Profile } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(name: string, id: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base}-${id.slice(-4)}`;
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function randomLatency(): Promise<void> {
  const ms = 150 + Math.random() * 350;
  await wait(ms);
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 1) return "today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 30) return `${diffDays} days ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths} mo ago`;
  return `${Math.floor(diffMonths / 12)} yr ago`;
}

export function formatQuoteBasis(basis: string): string {
  switch (basis) {
    case "flat-rate":
      return "Flat rate";
    case "per-guest":
      return "Per guest";
    case "custom-quote":
      return "Custom quote";
    default:
      return basis;
  }
}

/** Short quotation context for cards and headers, e.g. "From $6,500 per event". */
export function quoteContext(profile: Pick<Profile, "startingPrice" | "priceUnit" | "quoteBasis">): string {
  if (profile.startingPrice > 0) {
    return `From $${profile.startingPrice.toLocaleString("en-US")} ${profile.priceUnit}`;
  }
  if (profile.quoteBasis === "per-guest") return "Priced per guest";
  if (profile.quoteBasis === "flat-rate") return "Flat-rate packages";
  return "Custom quote";
}

/** "Sep 2026" for review dates and other month-level stamps. */
export function formatMonth(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

/** "14 Mar 2026" for event dates stored as YYYY-MM-DD. */
export function formatDay(value: string): string {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Deterministic 0–1 hash so editorial layouts stay stable between renders. */
export function hashRatio(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return (hash % 1000) / 1000;
}
