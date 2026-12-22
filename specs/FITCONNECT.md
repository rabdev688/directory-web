# FITCONNECT.md — Design & Content Brief

**Niche:** Fitness & wellness professional directory — personal trainers, coaches, gyms, studios.
**Read `MASTER.md` first.** This file covers only what makes FitConnect visually and tonally unique.

## 1. Brand tone

Bold, kinetic, high-energy. The platform feels like it belongs backstage at a competition, not in a corporate SaaS dashboard. Confidence over politeness. Microcopy is short, punchy, imperative ("Find your trainer," "Lock in your session," "No excuses, just results").

## 2. Color palette

Dark-mode-first (dark is the default and primary experience; provide a light mode toggle but dark is what ships in screenshots/hero states).

| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#0A0A0F` | App background |
| `bg-surface` | `#15151C` | Cards, panels |
| `bg-surface-raised` | `#1E1E28` | Modals, elevated cards |
| `neon-lime` | `#C6FF3A` | Primary accent / CTA |
| `neon-magenta` | `#FF3AC6` | Secondary accent, tags/badges |
| `neon-cyan` | `#3AF0FF` | Tertiary accent, data viz / stats |
| `text-primary` | `#F5F5F7` | Headings, body on dark |
| `text-muted` | `#9A9AA8` | Secondary text |
| `border-subtle` | `#2A2A35` | Card borders, dividers |
| `success` | `#4ADE80` | Approved/published states |
| `danger` | `#FF4D4D` | Rejected/error states |

Gradients: use `neon-lime → neon-cyan` diagonal gradients sparingly on hero CTAs and featured-profile ribbon badges — never as full-section backgrounds (keeps it premium, not "gamer RGB").

## 3. Typography

- **Display/headings:** `Clash Display` (or `Space Grotesk` as a free fallback) — bold, geometric, slightly condensed. Weight 700 for H1–H3, all with tight letter-spacing (`-0.02em`).
- **Body:** `Inter` — weight 400/500, never below 15px for body copy.
- **Numerals/stats:** `JetBrains Mono` for anything metric-like (prices, rep counts, ratings) — gives a performance-tracker feel to pricing and stat chips.

## 4. Layout system

- **Grid:** 12-column, max-width 1440px, gutter 24px. Directory/landing grids use a **dense card-heavy masonry-style grid** (3–4 columns desktop, 2 tablet, 1 mobile) — cards are allowed slightly varied heights based on content (certifications count, number of specialties) rather than forcing uniform card height.
- **Spacing scale:** 4px base unit, but lean toward *tight* spacing overall (4/8/12/16/24/32/48/64) — sections feel packed and energetic, not airy.
- **Card style:** `bg-surface`, 12px radius (not fully rounded — slightly sharp/athletic), 1px `border-subtle`, on hover: lift 4px with a `neon-lime` glow shadow (`box-shadow: 0 0 24px rgba(198,255,58,0.25)`) and border brightens to lime.
- **Buttons:** Primary CTA = solid `neon-lime` background, `#0A0A0F` text, fully square corners with a small 4px radius, bold uppercase label, subtle skew/press animation on click (scale 0.97). Secondary = outlined, lime border, transparent fill.
- **Badges/chips:** Pill-shaped, small, used heavily for specialties/certifications ("Certified NASM," "Powerlifting," "Online Coaching") in alternating neon-magenta/cyan outlines on dark surface.

## 5. Imagery & illustration direction

- High-contrast, dynamic action photography: mid-lift, mid-sprint, coaching moments — never posed studio headshots as the hero treatment (profile avatars can be headshots, but hero/featured imagery should feel captured-in-motion).
- Duotone treatment option (lime/cyan duotone overlay) for featured category banners.
- No flat illustration/characters — this niche reads as photo-real and gritty, not cartoon-friendly.

## 6. Key screens — specific notes

- **Landing:** Full-bleed dark hero with a bold headline, a live-feeling stat strip ("1,240+ certified pros," "98% response rate") in `JetBrains Mono`, category tiles styled as bold icon tiles (Strength, Yoga, Nutrition, Group Classes, Online Coaching, Recovery) with neon icon strokes. Featured-trainer carousel uses horizontal snap-scroll cards, not a generic slider with dots.
- **Directory/search:** Filter rail on desktop is a sticky left sidebar styled like a "workout settings panel" — sliders for price range, toggle chips for specialties/delivery mode (in-person/online/hybrid), not plain checkboxes. Mobile: filters open as a full-screen bottom sheet with a lime "Apply Filters" sticky footer button.
- **Profile detail:** Hero banner image, stat chips row immediately under name (years experience, client count, rating, response time) in mono numerals, tabbed sections (Overview / Certifications / Pricing / Reviews), sticky "Enquire Now" CTA panel that follows scroll on desktop.
- **Profile builder (provider):** Multi-step feels like building a "fighter card" — step progress shown as a bold horizontal bar with neon fill, each step title in display font, step 1 basic info, step 2 certifications/specialties, step 3 pricing & delivery mode, step 4 photos, step 5 review & submit.
- **Provider dashboard:** Stat-card row up top (profile views, enquiries this week, response rate) styled like a performance dashboard, enquiry list below as a dense table/list with status pill badges.
- **Staff/Admin dashboard:** Pending-review queue as a card list with quick approve/reject/request-changes buttons inline (not requiring a modal for the common case), reject/request-changes opens a slide-over panel for notes.

## 7. Microcopy tone

Short, motivational, second-person, imperative. Examples: "Your next PR starts here." / "No profile yet — let's build one." (empty state) / "Session request sent. They'll be in touch within 24h." (enquiry confirmation) / "This trainer's fully booked right now — check back soon." (error/edge state), never "No data available."

## 8. Field set / content requirements

`Profile` entity extends the shared model with:

- `certifications: string[]` (e.g. "NASM-CPT", "RYT-200", "USAW Level 1")
- `specialties: string[]` (e.g. "Strength Training", "Prenatal Fitness", "Marathon Prep")
- `deliveryMode: "in-person" | "online" | "hybrid"`
- `pricing: { sessionType: string; price: number; unit: "session" | "month" | "package" }[]`
- `yearsExperience: number`
- `location: { city: string; region: string }` (for in-person/hybrid)
- `rating: number`, `reviewCount: number`
- `responseTimeHours: number`

Seed at least 24 providers across a realistic mix: personal trainers, yoga instructors, strength coaches, nutrition coaches, group-class studios, online-only coaches — spanning a range of specialties, price points ($25/session to $250/package), and at least 3 different cities plus several online-only.
