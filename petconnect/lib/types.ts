export type Role = "visitor" | "customer" | "provider" | "admin";

export type ProfileStatus = "draft" | "pending" | "published" | "rejected" | "changes_requested";

export type ServiceType = "Veterinary" | "Grooming" | "Boarding" | "Training" | "Pet Sitting" | "Daycare";

export interface License {
  name: string;
  issuer: string;
  year: number;
}

export interface Location {
  city: string;
  region: string;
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
  heroImageUrl: string;
  speciesCovered: string[];
  amenities: string[];
  licenses: License[];
  serviceTypes: ServiceType[];
  location: Location;
  rating: number;
  reviewCount: number;
  yearsInPractice: number;
  teamSize: number;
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
  petName?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const SPECIES_OPTIONS = ["Dogs", "Cats", "Birds", "Exotics", "Reptiles", "Small Mammals"] as const;

export const AMENITY_OPTIONS = [
  "Outdoor Play Area",
  "Overnight Boarding",
  "Grooming Suite",
  "Vet on Site",
  "Pickup/Drop-off",
  "Webcam Access",
  "Climate-Controlled Suites",
];

export const SERVICE_TYPE_OPTIONS: ServiceType[] = [
  "Veterinary",
  "Grooming",
  "Boarding",
  "Training",
  "Pet Sitting",
  "Daycare",
];
