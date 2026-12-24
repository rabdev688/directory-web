import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { EnquiryStatus, ProfileStatus } from "./types";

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

export function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function formatPrice(value: number) {
  return value >= 1000 ? `$${value.toLocaleString("en-US")}` : `$${value}`;
}

export const STATUS_LABELS: Record<ProfileStatus, string> = {
  draft: "Draft",
  pending: "Pending review",
  published: "Published",
  rejected: "Rejected",
  changes_requested: "Changes requested",
  suspended: "Suspended",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  in_review: "In review",
  contacted: "Contacted",
  qualified: "Qualified",
  closed: "Closed",
  spam: "Spam",
};

export function profileCompletion(p: {
  name: string;
  tagline: string;
  bio: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  openingHours: string;
  serviceTypes: string[];
  servicesOffered: string[];
  speciesCovered: string[];
  amenities: string[];
  licenses: unknown[];
  gallery: string[];
  pricing: { startingPrice: number };
}) {
  const checks = [
    Boolean(p.name && p.tagline),
    p.bio.length > 80,
    Boolean(p.contactPerson && p.email && p.phone),
    Boolean(p.address && p.openingHours),
    p.serviceTypes.length > 0,
    p.servicesOffered.length > 0,
    p.speciesCovered.length > 0,
    p.amenities.length > 0,
    p.licenses.length > 0,
    p.gallery.length > 0,
    p.pricing.startingPrice > 0,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}
