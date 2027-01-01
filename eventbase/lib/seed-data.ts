import type { Enquiry, Profile, User } from "./types";
import { avSeeds } from "./seed/profiles-av";
import { cateringSeeds } from "./seed/profiles-catering";
import { entertainmentSeeds } from "./seed/profiles-entertainment";
import { rentalSeeds } from "./seed/profiles-rentals";
import { staffingSeeds } from "./seed/profiles-staffing";
import { venueSeeds } from "./seed/profiles-venues";
import type { Seed } from "./seed/types";

const seeds: Seed[] = [
  ...venueSeeds,
  ...cateringSeeds,
  ...avSeeds,
  ...entertainmentSeeds,
  ...rentalSeeds,
  ...staffingSeeds,
];

function toProfile(s: Seed): Profile {
  return {
    id: s.id,
    slug: `${s.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${s.id.slice(-4)}`,
    name: s.name,
    tagline: s.tagline,
    bio: s.bio,
    heroImageUrl: s.heroImageUrl,
    category: s.category,
    equipmentInventory: s.equipmentInventory,
    crewSize: s.crewSize,
    capabilitySummary: s.capabilitySummary,
    quoteBasis: s.quoteBasis,
    startingPrice: s.startingPrice,
    priceUnit: s.priceUnit,
    responseTime: s.responseTime,
    capacity: s.capacity,
    region: s.region,
    pastEvents: s.pastEvents.map((ev, i) => ({ ...ev, id: `${s.id}-ev${i + 1}` })),
    availabilityStatus: s.availabilityStatus,
    rating: s.rating,
    reviewCount: s.reviewCount,
    reviews: s.reviews.map((r, i) => ({ ...r, id: `${s.id}-rv${i + 1}` })),
    verified: s.verified,
    verification: s.verification,
    occasions: s.occasions,
    highlights: s.highlights,
    status: s.status,
    ownerId: s.ownerId,
    rejectionReason: s.rejectionReason,
    reviewerNotes: s.reviewerNotes,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt ?? s.createdAt,
  };
}

export const seedProfiles: Profile[] = seeds.map(toProfile);

export const seedUsers: User[] = [
  { id: "user-customer-1", role: "customer", name: "Elena Rowe", email: "elena.rowe@northstar-events.example" },
  { id: "user-provider-1", role: "provider", name: "Spectrum Staging & Rigging", email: "hello@spectrumstaging.example" },
  { id: "user-admin-1", role: "admin", name: "EventBase Review Team", email: "team@eventbase.app" },
];

export const seedEnquiries: Enquiry[] = [
  {
    id: "enq-1",
    profileId: "p04",
    customerName: "Elena Rowe",
    customerEmail: "elena.rowe@northstar-events.example",
    eventDate: "2027-03-14",
    headcount: 350,
    occasion: "Product launch",
    budgetRange: "$15,000 – $30,000",
    requirements: "Plated dinner for a product launch, one vegetarian and one gluten-free option required.",
    status: "new",
    createdAt: "2026-12-10T00:00:00.000Z",
  },
  {
    id: "enq-2",
    profileId: "p07",
    customerName: "Daniel Okafor",
    customerEmail: "daniel.okafor@globexinc.example",
    eventDate: "2027-04-02",
    headcount: 500,
    occasion: "Corporate conference",
    budgetRange: "$30,000 – $60,000",
    requirements: "Hybrid general session with livestream to 2,000 remote attendees, need multi-camera coverage.",
    status: "contacted",
    createdAt: "2026-11-28T00:00:00.000Z",
  },
  {
    id: "enq-3",
    profileId: "p10",
    customerName: "Lena Marsh",
    customerEmail: "lena.marsh@brightfuture.example",
    eventDate: "2027-02-20",
    headcount: 220,
    occasion: "Private celebration",
    budgetRange: "$5,000 – $15,000",
    requirements: "Award dinner, need MC services for award announcements plus a dance set afterwards.",
    status: "new",
    createdAt: "2026-12-05T00:00:00.000Z",
  },
  {
    id: "enq-4",
    profileId: "p01",
    customerName: "Grace Liu",
    customerEmail: "grace.liu@northwindtech.example",
    eventDate: "2027-05-18",
    headcount: 400,
    occasion: "Corporate conference",
    budgetRange: "$30,000 – $60,000",
    requirements: "Two-day conference, need plenary hall plus four breakout rooms, in-house AV preferred.",
    status: "closed",
    createdAt: "2026-10-30T00:00:00.000Z",
  },
  {
    id: "enq-5",
    profileId: "p14",
    customerName: "Omar Haddad",
    customerEmail: "omar.haddad@retreatco.example",
    eventDate: "2027-06-05",
    headcount: 300,
    occasion: "Private celebration",
    budgetRange: "$5,000 – $15,000",
    requirements: "Outdoor retreat reception, tenting, 30 round tables, dance floor.",
    status: "new",
    createdAt: "2026-12-14T00:00:00.000Z",
  },
  {
    id: "enq-6",
    profileId: "p17",
    customerName: "Elena Rowe",
    customerEmail: "elena.rowe@northstar-events.example",
    eventDate: "2027-03-14",
    headcount: 350,
    occasion: "Product launch",
    budgetRange: "$5,000 – $15,000",
    requirements: "Need 10 registration staff and 6 ushers for the product launch, bilingual preferred.",
    status: "new",
    createdAt: "2026-12-11T00:00:00.000Z",
  },
  {
    id: "enq-7",
    profileId: "p09",
    customerName: "Marcus Flint",
    customerEmail: "marcus.flint@kernelsys.example",
    eventDate: "2027-02-10",
    headcount: 180,
    occasion: "Corporate conference",
    budgetRange: "Under $5,000",
    requirements: "Single-day sales kickoff, need 2 projectors, wireless mics and a technician on site.",
    status: "contacted",
    createdAt: "2026-11-20T00:00:00.000Z",
  },
];
