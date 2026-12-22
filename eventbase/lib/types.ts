export type Role = "visitor" | "customer" | "provider" | "admin";

export type ProfileStatus = "draft" | "pending" | "published" | "rejected" | "changes_requested";

export type Category = "Venue" | "Catering" | "AV & Production" | "Entertainment" | "Rentals" | "Staffing";

export type QuoteBasis = "flat-rate" | "per-guest" | "custom-quote";

export type AvailabilityStatus = "available" | "limited" | "booked";

export interface EquipmentItem {
  item: string;
  quantity: number;
  specNotes?: string;
}

export interface PastEvent {
  title: string;
  location: string;
  year: number;
  headcount?: number;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
}

export interface Profile {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  bio: string;
  avatarUrl: string;
  heroImageUrl: string;
  category: Category;
  equipmentInventory: EquipmentItem[];
  crewSize: number;
  capabilitySummary: string;
  quoteBasis: QuoteBasis;
  capacity?: { min: number; max: number };
  region: string;
  pastEvents: PastEvent[];
  availabilityStatus: AvailabilityStatus;
  rating: number;
  reviewCount: number;
  status: ProfileStatus;
  ownerId?: string;
  rejectionReason?: string;
  reviewerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = "new" | "contacted" | "closed";

export interface Enquiry {
  id: string;
  profileId: string;
  customerName: string;
  customerEmail: string;
  eventDate: string;
  headcount: number;
  budgetRange: string;
  requirements: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const CATEGORY_OPTIONS: Category[] = ["Venue", "Catering", "AV & Production", "Entertainment", "Rentals", "Staffing"];

export const QUOTE_BASIS_OPTIONS: QuoteBasis[] = ["flat-rate", "per-guest", "custom-quote"];

export const AVAILABILITY_OPTIONS: AvailabilityStatus[] = ["available", "limited", "booked"];
