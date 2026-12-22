export type Role = "visitor" | "customer" | "provider" | "admin";

export type ProfileStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "changes_requested";

export type DeliveryMode = "in-person" | "online" | "hybrid";

export interface PricingOption {
  sessionType: string;
  price: number;
  unit: "session" | "month" | "package";
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  avatarUrl?: string;
  /** Only present when role is "provider" — links to their Profile. */
  profileId?: string;
}

export interface Profile {
  id: string;
  slug: string;
  ownerId: string;
  status: ProfileStatus;
  name: string;
  tagline: string;
  bio: string;
  avatarUrl: string;
  heroImageUrl: string;
  certifications: string[];
  specialties: string[];
  deliveryMode: DeliveryMode;
  pricing: PricingOption[];
  yearsExperience: number;
  location: { city: string; region: string } | null;
  rating: number;
  reviewCount: number;
  responseTimeHours: number;
  reviewerNotes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = "new" | "contacted" | "closed";

export interface Enquiry {
  id: string;
  profileId: string;
  customerName: string;
  customerEmail: string;
  message: string;
  goal?: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const SPECIALTY_OPTIONS = [
  "Strength Training",
  "Prenatal Fitness",
  "Marathon Prep",
  "Weight Loss",
  "Powerlifting",
  "Mobility & Recovery",
  "Yoga",
  "Nutrition Coaching",
  "HIIT",
  "Bodybuilding",
  "Senior Fitness",
  "Youth Athletics",
] as const;

export const CERTIFICATION_OPTIONS = [
  "NASM-CPT",
  "ACE-CPT",
  "RYT-200",
  "USAW Level 1",
  "CSCS",
  "Precision Nutrition L1",
  "Pn1",
  "CPR/AED",
  "ISSA-CPT",
  "Fascial Stretch Therapist",
] as const;
