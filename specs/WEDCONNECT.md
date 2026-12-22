# WEDCONNECT.md — Design & Content Brief

**Niche:** Wedding vendor directory — venues, planners, photographers, makeup artists.
**Read `MASTER.md` first.** This file covers only what makes WedConnect visually and tonally unique.

## 1. Brand tone

Elegant, romantic, aspirational — feels like a luxury wedding publication or bridal magazine, not a utilitarian booking tool. Emotionally warm, a little dreamy, but still trustworthy and clear about logistics when it matters (pricing, capacity, availability). Microcopy leans celebratory and personal ("Say yes to the details." "Your day, beautifully planned.").

## 2. Color palette

Light-mode-first, soft and luminous with a muted metallic accent.

| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#FFFDFB` | App background (soft warm white) |
| `bg-surface` | `#FFFFFF` | Cards |
| `ink-primary` | `#2E2521` | Headings, primary text (warm espresso, not black) |
| `ink-secondary` | `#8C7B72` | Secondary/meta text |
| `blush-primary` | `#E8C4C4` | Primary soft accent — section backgrounds, badges |
| `champagne-accent` | `#C9A66B` | CTA/metallic accent — buttons, dividers, icon strokes |
| `sage-muted` | `#A9B49A` | Secondary accent for garden/outdoor-venue tags |
| `gradient-dawn` | `linear-gradient(135deg, #F7E7E1 0%, #EDD9CE 50%, #E4CFC0 100%)` | Hero backgrounds, featured section overlays |
| `success` | `#7C9473` | Approved/published |
| `danger` | `#B5786B` | Rejected/error (muted terracotta, never harsh red) |

The `gradient-dawn` soft gradient is WedConnect's signature device — used behind hero sections and featured-vendor spotlights, always subtle (never high-contrast or saturated).

## 3. Typography

- **Display/headings:** `Cormorant Garamond` or `Playfair Display` — high-contrast serif, elegant, used large for H1 (56–80px) with generous letter-spacing on smaller caps usage, weight 500–600 for headings, italic variant used for emotive pull-quotes/taglines.
- **Body/UI:** `Lato` or `Jost` — clean humanist sans, weight 300–400, 16px body, relaxed line-height (1.7) for a soft, unhurried reading feel.
- **Labels/eyebrow text:** Small caps or uppercase serif-adjacent sans, letter-spaced (`0.12em`), used above headings as "eyebrow" labels (e.g. "PHOTOGRAPHY" above a vendor name) — a distinctly editorial-bridal device.

## 4. Layout system

- **Grid:** 12-column, max-width 1400px, generous gutters (32px). Directory grid: 2–3 columns desktop, large imagery-forward cards — airy like DesignBase but warmer and more ornamented (soft shadows, rounded corners) rather than DesignBase's flush, borderless minimalism.
- **Spacing scale:** Generous — 8/16/24/40/64/96, with extra-large hero sections (min-height 80vh) and soft section transitions (gradient fades between sections rather than hard breaks).
- **Card style:** `bg-surface`, 16px radius (soft but not as extreme as PetConnect's 20–24px), soft diffused shadow (`0 8px 32px rgba(46,37,33,0.08)`), a thin `champagne-accent` hairline sometimes used as a top border accent on featured cards. On hover: image gently scales (1.03) with a soft shadow deepen — slow, elegant easing (400–600ms ease-out), never a snappy bounce (that's PetConnect's/FitConnect's language).
- **Buttons:** Primary = outlined with `champagne-accent` border and text on transparent/cream fill, filling to a soft solid champagne on hover (slow transition) — pill-shaped (9999px radius) but visually delicate (thin border weight, generous padding) rather than PetConnect's bold solid pill.
- **Dividers/ornamentation:** Thin ornamental dividers (a slim line with a small centered diamond or botanical glyph) between major sections — a tasteful nod to wedding-stationery design language, used sparingly.

## 5. Imagery & illustration direction

- Large, romantic, editorial wedding photography — soft natural light, golden-hour tones, real couples/venues/details (florals, table settings, dresses) shot like a wedding magazine feature. Favor warm, slightly desaturated color grading consistent with the palette.
- No flat illustration or iconography-heavy treatment — imagery carries the emotional weight here, similar in spirit to DesignBase but warmer/softer rather than stark.
- Where icons are needed (nav, filters), use a thin-line, slightly ornamental icon set (hairline stroke with small decorative flourishes on category icons) rather than a plain geometric set.

## 6. Key screens — specific notes

- **Landing:** Full-bleed, large romantic hero image with a soft `gradient-dawn` overlay, an italic serif tagline, and a simple elegant search/start-planning CTA. Category tiles (Venues, Photography, Planning, Beauty & Makeup, Florals, Entertainment) shown as soft rounded image tiles with an eyebrow label overlay, not icon-only tiles. Featured vendors shown in a large editorial spotlight section — 1–2 at a time with generous imagery, rotating slowly, not a dense multi-item carousel.
- **Directory/search:** Filters presented softly — a horizontal pill-filter row (category, region, budget range, guest capacity) above the grid, expanding into a gentle dropdown panel, never a dense sidebar form. Grid below uses large, warm imagery per card with an eyebrow category label, vendor name in serif, and a soft price-range/capacity chip — restrained metadata, not a data-dense card.
- **Profile detail:** This is the emotional centerpiece — treat it like a **wedding magazine feature page**. Large hero gallery (can be a soft auto-advancing showreel of images), an italic serif pull-quote tagline from the vendor, sections for Packages & Pricing (presented elegantly, not as a bare table — styled package cards), Capacity & Logistics (for venues), Showreel/Gallery, and **Testimonials** styled as elegant blockquotes with couple names and wedding dates. Enquiry CTA reads "Check Availability" or "Request Details," styled as the signature champagne pill button, present in a soft sticky footer bar on mobile.
- **Profile builder (provider):** Framed romantically but still clear ("Share your story with couples"). Step 1 vendor info & category, step 2 packages & pricing, step 3 capacity/logistics (for venue-type vendors) or service details (for others), step 4 showreel/gallery upload + testimonials, step 5 review & submit. Progress shown as a slim elegant line with small diamond markers per step (echoing the ornamental divider motif), filling in champagne as steps complete.
- **Provider dashboard:** Warm, calm stat presentation — profile views and enquiries shown in soft rounded stat cards with gentle color, enquiry list shown as elegant list rows with couple name, wedding date, and status, sorted by upcoming wedding date where relevant.
- **Staff/Admin dashboard:** Pending-review queue as soft cards (not a cold table, keeping warmth even here, similar in spirit to PetConnect's approach but with the serif/champagne treatment), approve/reject/request-changes as clearly labeled pill buttons, request-changes opens an elegant modal with a notes field styled consistently with the rest of the brand.

## 7. Microcopy tone

Warm, celebratory, personal, occasionally addressing "couples" directly in copy. Examples: "No vendors match yet — try adjusting your search." (empty state) / "Your enquiry is on its way — most vendors respond within 48 hours." (enquiry confirmation) / "This vendor's profile is being finalized and isn't public yet." (pending state).

## 8. Field set / content requirements

`Profile` entity extends the shared model with:

- `category: "Venue" | "Photography" | "Planning" | "Beauty & Makeup" | "Florals" | "Entertainment"`
- `packages: { name: string; priceFrom: number; inclusions: string[] }[]`
- `capacity: { min: number; max: number }` (venues primarily; optional for others)
- `showreelImages: string[]` (gallery)
- `testimonials: { coupleNames: string; weddingDate: string; quote: string }[]` (at least 2–3 per profile)
- `region: string`
- `rating: number`, `reviewCount: number`

Seed at least 24 vendors spanning all six categories, with elegant, specific package descriptions (not generic "Package A/B/C" — named, described packages with realistic inclusions and pricing), varied capacity ranges for venues, and genuinely warm, specific testimonial quotes attributed to named couples with plausible wedding dates.
