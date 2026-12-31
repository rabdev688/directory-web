import type { Category, Profile, QuoteBasis, Review } from "../types";

export interface Seed {
  id: string;
  name: string;
  tagline: string;
  bio: string;
  heroImageUrl: string;
  category: Category;
  equipmentInventory: Profile["equipmentInventory"];
  crewSize: number;
  capabilitySummary: string;
  quoteBasis: QuoteBasis;
  startingPrice: number;
  priceUnit: Profile["priceUnit"];
  responseTime: string;
  capacity?: { min: number; max: number };
  region: string;
  pastEvents: PastEventSeed[];
  availabilityStatus: Profile["availabilityStatus"];
  rating: number;
  reviewCount: number;
  reviews: ReviewSeed[];
  verified: boolean;
  verification?: Profile["verification"];
  occasions: Profile["occasions"];
  highlights: string[];
  status: Profile["status"];
  ownerId?: string;
  rejectionReason?: string;
  reviewerNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PastEventSeed {
  title: string;
  location: string;
  year: number;
  headcount?: number;
  summary: string;
  images: string[];
}

export interface ReviewSeed {
  author: string;
  role: string;
  company: string;
  rating: number;
  date: string;
  quote: string;
  verifiedBooking: boolean;
}

/** Review helper — ids are assigned when the seed is converted to a Profile. */
export function rv(
  author: string,
  role: string,
  company: string,
  rating: number,
  date: string,
  quote: string
): ReviewSeed {
  return { author, role, company, rating, date, quote, verifiedBooking: true };
}

/** Fallbacks keep every seeded profile pointing at an image file that exists. */
const ASSET_FALLBACK: Record<string, string> = {
  "circuit-streaming-hero": "clearcast-av-hero",
  "encore-orchestra-hero": "lumen-collective-hero",
  "groundwork-logistics-hero": "vanguard-staffing-hero",
  "modular-decor-hero": "lattice-rentals-hero",
  "precision-security-hero": "vanguard-staffing-hero",
  "sonora-dj-hero": "dj-marcus-reyes-hero",
  "spectrum-staging-hero": "frame-av-rig",
};

export const asset = (name: string) => `/images/${ASSET_FALLBACK[name] ?? name}.jpg`;

export const CHECKED = "Certificate of insurance, business registration, two client references";

export type ReviewRecord = Review;
