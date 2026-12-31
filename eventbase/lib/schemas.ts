import { z } from "zod";
import {
  AVAILABILITY_OPTIONS,
  CATEGORY_OPTIONS,
  OCCASION_LABELS,
  PRICE_UNIT_OPTIONS,
  QUOTE_BASIS_OPTIONS,
} from "./types";

/** Account access — shared by the login/signup forms and the local auth adapter. */
export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters."),
  role: z.enum(["customer", "provider"]),
});

export type SignUpInput = z.input<typeof signUpSchema>;

/** Quote request validation — shared by the enquiry form and the storage write path. */
export const enquirySchema = z.object({
  profileId: z.string().min(1),
  customerName: z.string().trim().min(2, "Enter your full name."),
  customerEmail: z.string().trim().email("Enter a valid email address."),
  eventDate: z.string().min(1, "Choose an event date."),
  headcount: z.coerce
    .number()
    .int("Use a whole number.")
    .min(1, "Enter an expected headcount.")
    .max(250000, "That headcount looks too high."),
  occasion: z.union([z.enum(OCCASION_LABELS), z.literal("")]).optional(),
  budgetRange: z.string().trim().min(1, "Choose a budget range."),
  requirements: z.string().trim().min(10, "Describe your requirements (at least 10 characters)."),
});

const pastEventSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  location: z.string(),
  year: z.number(),
  headcount: z.number().optional(),
  summary: z.string(),
  images: z.array(z.string()),
});

const reviewSchema = z.object({
  id: z.string(),
  author: z.string(),
  role: z.string(),
  company: z.string(),
  rating: z.number(),
  date: z.string(),
  quote: z.string(),
  verifiedBooking: z.boolean(),
});

/** Capability profile validation — runs on every draft save and submission. */
export const profileDraftSchema = z.object({
  name: z.string().trim().min(1, "Company name is required."),
  tagline: z.string(),
  bio: z.string(),
  heroImageUrl: z.string().min(1),
  category: z.enum(CATEGORY_OPTIONS),
  equipmentInventory: z.array(
    z.object({
      item: z.string(),
      quantity: z.number().min(0),
      specNotes: z.string().optional(),
    })
  ),
  crewSize: z.number().min(0).max(100000),
  capabilitySummary: z.string(),
  quoteBasis: z.enum(QUOTE_BASIS_OPTIONS),
  startingPrice: z.number().min(0),
  priceUnit: z.enum(PRICE_UNIT_OPTIONS),
  responseTime: z.string().min(1),
  capacity: z.object({ min: z.number().min(0), max: z.number().min(0) }).optional(),
  region: z.string(),
  pastEvents: z.array(pastEventSchema),
  availabilityStatus: z.enum(AVAILABILITY_OPTIONS),
  rating: z.number(),
  reviewCount: z.number(),
  reviews: z.array(reviewSchema),
  verified: z.boolean(),
  verification: z
    .object({
      insuranceOnFile: z.boolean(),
      licensingVerified: z.boolean(),
      documentsChecked: z.string(),
    })
    .optional(),
  occasions: z.array(z.enum(OCCASION_LABELS)),
  highlights: z.array(z.string()),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryValues = z.output<typeof enquirySchema>;

/** Form-side schema — the profile id comes from the page, not a form field. */
export const enquiryFormSchema = enquirySchema.omit({ profileId: true });
export type EnquiryFormInput = z.input<typeof enquiryFormSchema>;
export type EnquiryFormOutput = z.output<typeof enquiryFormSchema>;
