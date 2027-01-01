import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(name: string, id: string) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base}-${id.slice(-4)}`;
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomLatency() {
  return wait(150 + Math.random() * 350);
}

export function formatFollowers(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export function formatPercent(n: number) {
  return `${n.toFixed(1)}%`;
}

export function formatHours(hours: number) {
  if (hours <= 24) return `${hours} hours`;
  return `${Math.ceil(hours / 24)} days`;
}

export function parseMinRate(rateCard: { priceRange: string }[]) {
  const values = rateCard
    .map((r) => r.priceRange.match(/[\d,]+/)?.[0])
    .filter((v): v is string => Boolean(v))
    .map((v) => Number(v.replace(/,/g, "")));
  return values.length ? Math.min(...values) : 0;
}

export function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 60) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(days / 365) || 1}y ago`;
}
