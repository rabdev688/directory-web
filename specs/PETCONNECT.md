# PETCONNECT.md — Design & Content Brief

**Niche:** Pet care & services directory — vets, groomers, boarding facilities, trainers.
**Read `MASTER.md` first.** This file covers only what makes PetConnect visually and tonally unique.

## 1. Brand tone

Warm, friendly, reassuring — feels like a trusted neighborhood resource, not a clinical medical directory or a cold marketplace. Playful without being childish; a worried pet owner should feel calmed, not patronized. Microcopy is warm and conversational ("Let's find someone great for Luna." "Booked in — your pup's in good hands.").

## 2. Color palette

Light-mode-first, warm and soft (pastel, but grounded — not candy-colored).

| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#FFF9F2` | App background (warm cream) |
| `bg-surface` | `#FFFFFF` | Cards |
| `ink-primary` | `#3B2E2A` | Headings, primary text (warm brown-black, never pure black) |
| `ink-secondary` | `#8A7A72` | Secondary text |
| `coral-primary` | `#FF8A65` | Primary accent — CTAs, active states |
| `sage-secondary` | `#8FAE8B` | Secondary accent — success, nature-themed tags (e.g. "outdoor boarding") |
| `sky-tertiary` | `#A8D4E0` | Tertiary accent — info tags, vet/medical-related badges |
| `sand-surface` | `#FBEEE0` | Section backgrounds, hover tints |
| `success` | `#6FA86B` | Approved/published |
| `danger` | `#E07856` | Rejected/error (warm terracotta, not alarming red) |

Avoid true red anywhere in the UI (reads as alarming in a pet-health context) — use the warm terracotta `danger` tone even for destructive actions.

## 3. Typography

- **Display/headings:** `Fredoka` or `Baloo 2` (rounded, friendly sans, semi-bold) for H1/H2 — soft, approachable, slightly playful without being a novelty font.
- **Body/UI:** `Nunito Sans` — rounded terminals, weight 400/600, 16px body, generous line-height.
- **Labels/tags:** Same as body, medium weight, sentence case (not uppercase — uppercase reads too corporate/sharp for this tone).

## 4. Layout system

- **Grid:** 12-column, max-width 1320px, comfortable gutters (24px). Directory grid: 3 columns desktop, 2 tablet, 1 mobile — moderate density, friendlier and airier than FitConnect/CreatorBase but not as stark as DesignBase.
- **Spacing scale:** 4/8/16/24/32/48/64, rounded and generous — nothing should feel cramped or sharp.
- **Card style:** `bg-surface`, **large radius (20–24px)** — this is the roundest of all six projects, matching the "soft/rounded" brief. Soft drop shadow (`0 4px 16px rgba(59,46,42,0.08)`), no borders. On hover: gentle lift (2px) + shadow softens/expands, never a hard glow or color-shift border (too sharp for this tone).
- **Buttons:** Solid `coral-primary` fill, white text, fully pill-shaped (9999px radius) — the roundest button shape of all six, paired with a gentle bounce/scale micro-interaction on click (spring easing, not a linear snap).
- **Badges/chips:** Pill-shaped, soft pastel fills (sage/sky/sand backgrounds with darker text of the same hue) for species tags ("Dogs", "Cats", "Exotics") and amenity tags ("Outdoor Play Area", "Vet on Site", "Overnight Boarding").

## 5. Imagery & illustration direction

- Warm, candid pet + owner/provider photography — real-feeling, not overly staged; animals mid-interaction (being groomed, playing, at a checkup), soft natural lighting.
- **Custom rounded-line illustrations** (paw prints, simple animal silhouettes, leash/bowl icon motifs) used in empty states, onboarding, and as decorative section dividers — this is the only project among the six that should lean on illustration as a primary device, consistent with its playful brief.
- Icon set: rounded-stroke icons (2px stroke, rounded caps/joins) matching the friendly type treatment.

## 6. Key screens — specific notes

- **Landing:** Warm hero with a friendly illustrated or photographic scene (pet + owner), a simple search bar prominently placed ("What does your pet need today?"), category tiles for species/service type (Veterinary, Grooming, Boarding, Training, Pet Sitting, Daycare) shown as large rounded icon tiles with a soft pastel background per category. Featured providers shown as a warm, rounded carousel with large soft dots for pagination (not generic slider arrows).
- **Directory/search:** Filters shown as a friendly rounded panel — toggle chips for species, amenities, and licensing/certification badges, a simple price-range slider styled with rounded, chunky handles. Mobile: filters open as a rounded bottom sheet (large top radius) that slides up gently.
- **Profile detail:** Warm hero image, a prominent trust strip (license/certification badges, years in practice, review count) using soft pastel badge chips right under the name. Sections: About, Services & Amenities, Species/Breeds Covered, Licenses & Certifications, Reviews. Enquiry CTA is a large pill button, friendly label ("Book a Visit" / "Send a Message"), not a generic "Contact" label.
- **Profile builder (provider):** Framed warmly ("Tell pet owners about your practice"). Step 1 basic info, step 2 species/breed coverage + amenities, step 3 licenses/certifications upload, step 4 photos, step 5 review & submit. Progress shown as a row of paw-print icons that fill in as steps complete (a playful, on-brand progress device unique to this project).
- **Provider dashboard:** Friendly stat cards (profile views, new enquiries, response rate) with soft pastel backgrounds per stat, enquiry list shown as rounded list items with pet-type icon badges.
- **Staff/Admin dashboard:** Pending queue as rounded cards (not a stark table — keep the warmth even in the admin view), approve/reject/request-changes as clearly labeled pill buttons, request-changes opens a friendly rounded modal (not a cold slide-over) with a notes field.

## 7. Microcopy tone

Warm, reassuring, conversational, address the pet by name where contextually plausible in seed data ("Max is going to love this groomer"). Examples: "No matches yet — try widening your search area." (empty state) / "Your message is on its way! Most providers reply within a day." (enquiry confirmation) / "This provider's profile is still being reviewed — check back soon." (pending state).

## 8. Field set / content requirements

`Profile` entity extends the shared model with:

- `speciesCovered: string[]` (e.g. "Dogs", "Cats", "Birds", "Exotics", "Reptiles")
- `amenities: string[]` (e.g. "Outdoor Play Area", "Overnight Boarding", "Grooming Suite", "Vet on Site", "Pickup/Drop-off")
- `licenses: { name: string; issuer: string; year: number }[]` (e.g. "DVM License", "Certified Pet Groomer", "Fear Free Certified")
- `serviceTypes: ("Veterinary" | "Grooming" | "Boarding" | "Training" | "Pet Sitting" | "Daycare")[]`
- `location: { city: string; region: string }`
- `rating: number`, `reviewCount: number`

Seed at least 24 providers spanning all six service types, with realistic license/certification data, varied species coverage (some general-practice, some exotic-specialist), and a healthy mix of solo providers and multi-staff facilities.
