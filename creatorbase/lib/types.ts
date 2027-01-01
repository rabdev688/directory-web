export type Role = "visitor" | "customer" | "provider" | "admin";

export type ProfileStatus = "draft" | "pending" | "published" | "rejected" | "changes_requested";

export type Platform = "Instagram" | "TikTok" | "YouTube" | "X";

export interface PlatformStats {
  platform: Platform;
  handle: string;
  followers: number;
  engagementRate: number;
  avgViews: number;
}

export interface AgeRange {
  range: string;
  percent: number;
}

export interface GenderSplit {
  label: string;
  percent: number;
}

export interface LocationShare {
  location: string;
  percent: number;
}

export interface AudienceDemographics {
  ageRanges: AgeRange[];
  genderSplit: GenderSplit[];
  topLocations: LocationShare[];
}

export interface RateCardItem {
  type: string;
  priceRange: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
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
  niche: string[];
  platforms: PlatformStats[];
  audienceDemographics: AudienceDemographics;
  mediaKitUrl: string;
  collaborationTypes: string[];
  rateCard: RateCardItem[];
  location: string;
  /** Median hours to a first reply. Unset until the creator has answered requests. */
  replyHours?: number;
  rejectionReason?: string;
  reviewerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = "new" | "contacted" | "closed";

export interface Enquiry {
  id: string;
  profileId: string;
  brandName: string;
  customerEmail: string;
  campaignType?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const NICHE_OPTIONS = [
  "Beauty",
  "Tech Reviews",
  "Gaming",
  "Fitness",
  "Lifestyle",
  "Finance",
  "Food",
  "Travel",
] as const;

export const PLATFORM_OPTIONS: Platform[] = ["Instagram", "TikTok", "YouTube", "X"];

export const COLLABORATION_TYPE_OPTIONS = [
  "Sponsored Post",
  "UGC",
  "Brand Ambassador",
  "Product Seeding",
  "Affiliate",
  "Event Appearance",
];
