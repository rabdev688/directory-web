export type Role = "customer" | "provider" | "admin";

export const ROLE_LABELS: Record<Role, string> = {
  customer: "Planner",
  provider: "Supplier",
  admin: "Review Team",
};

export function roleLabel(role: Role): string {
  return ROLE_LABELS[role];
}

export type ProfileStatus = "draft" | "pending" | "published" | "rejected" | "changes_requested";

export const CATEGORY_OPTIONS = ["Venue", "Catering", "AV & Production", "Entertainment", "Rentals", "Staffing"] as const;
export type Category = (typeof CATEGORY_OPTIONS)[number];

export const QUOTE_BASIS_OPTIONS = ["flat-rate", "per-guest", "custom-quote"] as const;
export type QuoteBasis = (typeof QUOTE_BASIS_OPTIONS)[number];

export const PRICE_UNIT_OPTIONS = ["per event", "per guest", "per day", "per crew member"] as const;
export type PriceUnit = (typeof PRICE_UNIT_OPTIONS)[number];

export const AVAILABILITY_OPTIONS = ["available", "limited", "booked"] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_OPTIONS)[number];

export const OCCASION_LABELS = [
  "Corporate conference",
  "Wedding",
  "Exhibition",
  "Festival",
  "Private celebration",
  "Product launch",
] as const;
export type Occasion = (typeof OCCASION_LABELS)[number];

export interface OccasionMeta {
  label: Occasion;
  index: string;
  blurb: string;
  image: string;
  categories: Category[];
  note: string;
}

export const OCCASION_OPTIONS: OccasionMeta[] = [
  {
    label: "Corporate conference",
    index: "01",
    blurb: "General sessions, breakouts and multi-day delegate programmes that run to the minute.",
    image: "/images/occasion-corporate-conference.jpg",
    categories: ["Venue", "AV & Production", "Catering", "Staffing"],
    note: "Plenary room, breakout space, crew and catering under one brief.",
  },
  {
    label: "Wedding",
    index: "02",
    blurb: "Ceremonies and receptions where every detail arrives on time and looks effortless.",
    image: "/images/occasion-wedding.jpg",
    categories: ["Venue", "Catering", "Entertainment", "Rentals"],
    note: "Venue, menu, music and tables set to a single timeline.",
  },
  {
    label: "Exhibition",
    index: "03",
    blurb: "Trade halls, stands and load-in schedules that hold under pressure.",
    image: "/images/occasion-exhibition.jpg",
    categories: ["Venue", "Rentals", "Staffing", "AV & Production"],
    note: "Dock access, rigging, stand build and floor staff in one place.",
  },
  {
    label: "Festival",
    index: "04",
    blurb: "Outdoor stages, crowd flow and long production days with no second takes.",
    image: "/images/occasion-festival.jpg",
    categories: ["Entertainment", "AV & Production", "Rentals", "Staffing"],
    note: "Stage, power, structures and crowd management at scale.",
  },
  {
    label: "Private celebration",
    index: "05",
    blurb: "Milestones, dinners and evenings made for a guest list you know by name.",
    image: "/images/occasion-private-celebration.jpg",
    categories: ["Venue", "Catering", "Entertainment", "Rentals"],
    note: "An intimate room, a bespoke menu and music that fits the mood.",
  },
  {
    label: "Product launch",
    index: "06",
    blurb: "Reveals, press moments and brand environments built to land in the room.",
    image: "/images/occasion-product-launch.jpg",
    categories: ["AV & Production", "Venue", "Catering", "Rentals"],
    note: "A reveal moment, broadcast-ready AV and staging built to brief.",
  },
];

export interface EquipmentItem {
  item: string;
  quantity: number;
  specNotes?: string;
}

export interface PastEvent {
  id: string;
  title: string;
  location: string;
  year: number;
  headcount?: number;
  summary: string;
  images: string[];
}

export interface Review {
  id: string;
  author: string;
  role: string;
  company: string;
  rating: number;
  date: string;
  quote: string;
  verifiedBooking: boolean;
}

export interface Verification {
  insuranceOnFile: boolean;
  licensingVerified: boolean;
  documentsChecked: string;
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
  heroImageUrl: string;
  category: Category;
  equipmentInventory: EquipmentItem[];
  crewSize: number;
  capabilitySummary: string;
  quoteBasis: QuoteBasis;
  startingPrice: number;
  priceUnit: PriceUnit;
  responseTime: string;
  capacity?: { min: number; max: number };
  region: string;
  pastEvents: PastEvent[];
  availabilityStatus: AvailabilityStatus;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  verified: boolean;
  verification?: Verification;
  occasions: Occasion[];
  highlights: string[];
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
  occasion?: Occasion | "";
  budgetRange: string;
  requirements: string;
  status: EnquiryStatus;
  createdAt: string;
}

export const REGION_OPTIONS = [
  "Atlanta, GA",
  "Austin, TX",
  "Boston, MA",
  "Charlotte, NC",
  "Chicago, IL",
  "Columbus, OH",
  "Dallas, TX",
  "Denver, CO",
  "Los Angeles, CA",
  "Miami, FL",
  "Minneapolis, MN",
  "Napa, CA",
  "Nashville, TN",
  "New Orleans, LA",
  "Phoenix, AZ",
  "Portland, OR",
  "Raleigh, NC",
  "Remote / Nationwide",
  "Seattle, WA",
  "Sonoma, CA",
  "Tampa, FL",
  "Washington, DC",
];

export const BUDGET_RANGES = [
  "Under $5,000",
  "$5,000 – $15,000",
  "$15,000 – $30,000",
  "$30,000 – $60,000",
  "$60,000 – $100,000",
  "Over $100,000",
  "To be discussed",
] as const;
