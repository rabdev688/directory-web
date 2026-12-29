export type Role = "visitor" | "customer" | "provider" | "admin";

export type ProfileStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "changes_requested";

export type Discipline = "Interior Design" | "Architecture" | "UI/UX Design" | "Illustration";

export type PricingBasis = "project-based" | "hourly" | "retainer";

export interface ProjectGallery {
  title: string;
  year: number;
  location?: string;
  description: string;
  images: string[];
}

export interface PortfolioLink {
  label: string;
  url: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  avatarUrl?: string;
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
  discipline: Discipline;
  projectGalleries: ProjectGallery[];
  portfolioLinks: PortfolioLink[];
  pricingBasis: PricingBasis;
  location: { city: string; region: string } | null;
  foundedYear: number;
  teamSize: number;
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
  budgetRange?: string;
  deadline?: string;
  location?: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const DISCIPLINE_OPTIONS: Discipline[] = [
  "Interior Design",
  "Architecture",
  "UI/UX Design",
  "Illustration",
];
