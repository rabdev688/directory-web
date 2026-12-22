export type Role = "visitor" | "customer" | "provider" | "admin";
export type ProfileStatus = "draft" | "pending" | "published" | "rejected" | "changes_requested";
export type Category = "Venue" | "Photography" | "Planning" | "Beauty & Makeup" | "Florals" | "Entertainment";

export interface Package {
  name: string;
  priceFrom: number;
  inclusions: string[];
}

export interface Testimonial {
  coupleNames: string;
  weddingDate: string;
  quote: string;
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
  packages: Package[];
  capacity?: { min: number; max: number };
  showreelImages: string[];
  testimonials: Testimonial[];
  region: string;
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
  coupleNames: string;
  customerEmail: string;
  weddingDate: string;
  guestCount: number;
  budgetRange: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const CATEGORY_OPTIONS: Category[] = ["Venue", "Photography", "Planning", "Beauty & Makeup", "Florals", "Entertainment"];
