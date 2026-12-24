export type Role = "visitor" | "customer" | "provider" | "admin";

export type ProfileStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "changes_requested"
  | "suspended";

export const SERVICE_TYPE_OPTIONS = [
  "Veterinary",
  "Grooming & Spa",
  "Boarding & Daycare",
  "Training & Behaviour",
  "Walking & Sitting",
  "Photography",
  "Transport",
  "Supplies & Stores",
  "Adoption & Rescue",
  "Nutrition",
  "Breeding",
  "Pet-Friendly Venues",
] as const;

export type ServiceType = (typeof SERVICE_TYPE_OPTIONS)[number];

export interface CategoryMeta {
  name: ServiceType;
  slug: string;
  blurb: string;
  tone: "sky" | "coral" | "sage" | "sand";
}

export function categorySlug(name: ServiceType) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const CATEGORY_META: CategoryMeta[] = [
  { name: "Veterinary", slug: "veterinary", blurb: "Clinics, hospitals and house-call vets", tone: "sky" },
  { name: "Grooming & Spa", slug: "grooming-spa", blurb: "Salons, mobile groomers and spa days", tone: "coral" },
  { name: "Boarding & Daycare", slug: "boarding-daycare", blurb: "Overnight stays and supervised play", tone: "sage" },
  { name: "Training & Behaviour", slug: "training-behaviour", blurb: "Puppy classes, obedience and rehab", tone: "sand" },
  { name: "Walking & Sitting", slug: "walking-sitting", blurb: "Daily walks, drop-ins and house sitting", tone: "coral" },
  { name: "Photography", slug: "photography", blurb: "Portraits, mini sessions and adoption days", tone: "sky" },
  { name: "Transport", slug: "transport", blurb: "Pet taxi, vet runs and flight nannies", tone: "sage" },
  { name: "Supplies & Stores", slug: "supplies-stores", blurb: "Food, gear and speciality pet shops", tone: "sand" },
  { name: "Adoption & Rescue", slug: "adoption-rescue", blurb: "Rescues and adoption organisations", tone: "coral" },
  { name: "Nutrition", slug: "nutrition", blurb: "Diet plans and feeding consults", tone: "sage" },
  { name: "Breeding", slug: "breeding", blurb: "Health-tested, responsible breeders", tone: "sky" },
  { name: "Pet-Friendly Venues", slug: "pet-friendly-venues", blurb: "Cafés, patios and places pets can join", tone: "sand" },
];

export function isCategoryActive(name: ServiceType, active?: string[]) {
  return !active || active.includes(name);
}

export const MEDICAL_CATEGORIES: ServiceType[] = ["Veterinary"];

export interface License {
  name: string;
  issuer: string;
  year: number;
}

export interface Location {
  city: string;
  region: string;
}

export interface PricePackage {
  name: string;
  price: number;
  note: string;
}

export interface Pricing {
  startingPrice: number;
  unit: string;
  packages: PricePackage[];
}

export interface UserPrefs {
  emailUpdates: boolean;
  providerReplies: boolean;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone?: string;
  status: "active" | "suspended";
  /** Seeded demo accounts have no hash and accept the demo password. */
  passwordHash?: string;
  salt?: string;
  profileId?: string;
  communicationPrefs?: UserPrefs;
  createdAt?: string;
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
  providerType: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  location: Location;
  serviceAreas: string[];
  openingHours: string;
  website?: string;
  instagram?: string;
  speciesCovered: string[];
  breedsServed?: string;
  ageGroups: string[];
  specialCare: string[];
  emergencyAvailable: boolean;
  serviceTypes: ServiceType[];
  servicesOffered: string[];
  amenities: string[];
  appointmentRequired: boolean;
  homeVisits: boolean;
  boardingCapacity?: number;
  daycareCapacity?: number;
  transportOptions: string[];
  vaccinationRequirements?: string;
  dropOffPickup?: string;
  licenses: License[];
  pricing: Pricing;
  introVideoUrl?: string;
  gallery: string[];
  isRescue: boolean;
  featured: boolean;
  rating: number;
  reviewCount: number;
  yearsInPractice: number;
  teamSize: number;
  rejectionReason?: string;
  reviewerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileInput
  extends Omit<Profile, "id" | "slug" | "ownerId" | "status" | "createdAt" | "updatedAt" | "featured"> {
  featured?: boolean;
}

export const SPECIES_OPTIONS = ["Dogs", "Cats", "Birds", "Reptiles", "Exotics", "Small Mammals", "Farm Animals"] as const;

export const AMENITY_OPTIONS = [
  "Outdoor Play Area",
  "Indoor Play Area",
  "Overnight Boarding",
  "Grooming Suite",
  "Vet on Site",
  "Pickup/Drop-off",
  "Home Visits",
  "Webcam Access",
  "Climate-Controlled Suites",
  "On-site Parking",
  "Quiet Cat Room",
  "Adoption Meet & Greets",
];

export const AGE_GROUP_OPTIONS = ["Puppies & Kittens", "Adults", "Seniors", "Special Needs"];

export const SPECIAL_CARE_OPTIONS = [
  "Anxiety-aware handling",
  "Medication administration",
  "Senior mobility support",
  "Post-surgery care",
  "Reactive-dog experience",
  "Insulin & injections",
];

export const TRANSPORT_OPTIONS = ["Pickup & drop-off", "Pet taxi", "Flight nanny", "Home visits", "Long-distance relocation"];

export const PROVIDER_TYPE_OPTIONS = ["Solo provider", "Small team", "Multi-staff facility"];

export const SERVICES_BY_CATEGORY: Record<ServiceType, string[]> = {
  Veterinary: ["Wellness exams & vaccines", "Dental cleanings", "In-house bloodwork", "Minor surgery", "Senior pet health checks", "House-call visits"],
  "Grooming & Spa": ["Full groom & trim", "Bath & de-shedding", "Nail & ear care", "Anxious-dog handling", "Cat grooming", "Show cuts"],
  "Boarding & Daycare": ["Overnight boarding", "Cage-free daycare", "Supervised playgroups", "Daily photo updates", "Trial daycare days", "Holiday stays"],
  "Training & Behaviour": ["Obedience training", "Reactivity consults", "Puppy socialisation", "In-home sessions", "Scent work & agility", "Behaviour rehab"],
  "Walking & Sitting": ["Daily dog walks", "Drop-in visits", "Overnight house sitting", "Medication visits", "Cat sitting", "Group walks"],
  Photography: ["Mini sessions", "Full portrait sessions", "Adoption-day photos", "Studio & outdoor shoots", "Senior pet portraits"],
  Transport: ["Vet-run transport", "Pet taxi", "Flight nanny", "Long-distance relocation", "Airport pickup"],
  "Supplies & Stores": ["Food & treat sourcing", "Harness & coat fittings", "Special-order items", "Nutrition aisle", "Self-wash station"],
  "Adoption & Rescue": ["Adoption counselling", "Foster network", "Meet-and-greet visits", "Post-adoption support", "Foster-to-adopt"],
  Nutrition: ["Custom diet plans", "Weight-management programs", "Home-cooked diet reviews", "Video consults", "Puppy feeding plans"],
  Breeding: ["Health-tested litters", "Buyer screening", "Puppy socialisation", "Lifetime breeder support", "Waitlist visits"],
  "Pet-Friendly Venues": ["Shaded pet patio", "Dog menu & water bowls", "Off-leash hours", "Pet-friendly events", "Indoor pet corner"],
};

export type EnquiryStatus = "new" | "in_review" | "contacted" | "qualified" | "closed" | "spam";

export const ENQUIRY_STATUS_OPTIONS: { value: EnquiryStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "in_review", label: "In review" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "closed", label: "Closed" },
  { value: "spam", label: "Spam" },
];

export interface Enquiry {
  id: string;
  profileId: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  petName?: string;
  petSpecies: string;
  petAge: string;
  serviceRequired: string;
  preferredDate?: string;
  location: string;
  message: string;
  status: EnquiryStatus;
  assignedTo?: string;
  internalNotes?: string;
  contactShared: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Favourite {
  id: string;
  userId: string;
  profileId: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  audience: "customer" | "provider" | "admin";
  userId?: string;
  event: string;
  title: string;
  body: string;
  read: boolean;
  dedupeKey: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  actorRole: Role;
  action: string;
  targetType: "profile" | "enquiry" | "user" | "category" | "template";
  targetName: string;
  previousStatus?: string;
  newStatus?: string;
  note?: string;
  createdAt: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  event: string;
  subject: string;
  body: string;
  enabled: boolean;
}

export interface PlatformMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}
