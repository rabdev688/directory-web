# DESIGNBASE.md — Design & Content Brief

**Niche:** Creative/design studio directory — interior designers, architects, UI/UX designers, illustrators.
**Read `MASTER.md` first.** This file covers only what makes DesignBase visually and tonally unique.

## 1. Brand tone

Minimal, editorial, gallery-like. The platform behaves like a curated portfolio publication, not a marketplace. Quiet confidence — let the work speak, let whitespace breathe. Microcopy is restrained, lowercase-leaning, almost art-direction in tone ("Browse the work." "A studio worth meeting.").

## 2. Color palette

Light-mode-first, near-monochrome with one restrained accent.

| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#FAFAF8` | App background (warm off-white, not pure white) |
| `bg-surface` | `#FFFFFF` | Cards |
| `ink-primary` | `#1A1A18` | Headings, primary text (warm near-black) |
| `ink-secondary` | `#6B6B64` | Secondary/caption text |
| `accent-clay` | `#B5664A` | Single accent — CTAs, active states, link underline |
| `line-hairline` | `#E3E1DB` | Hairline dividers/borders, 1px only |
| `surface-tint` | `#F1EFE9` | Section backgrounds, hover states |
| `success` | `#5B7A5E` | Muted sage, approved state |
| `danger` | `#A6453A` | Muted brick, error/rejected state |

No gradients. No drop shadows beyond the faintest (`0 1px 2px rgba(0,0,0,0.04)`) — depth comes from whitespace and hairline borders, not elevation.

## 3. Typography

- **Display/headings:** `Canela` or `Fraunces` (serif, high-contrast, editorial) — used large (H1 48–72px), weight 400–500, generous negative tracking on display sizes only.
- **Body/UI:** `Neue Haas Grotesk` or `Inter` as fallback — weight 400, 16–17px body, generous line-height (1.6+).
- **Captions/labels:** Same sans, but uppercase, letter-spaced (`0.08em`), 11–12px, used for category labels and metadata (e.g. "INTERIOR DESIGN — LOS ANGELES").

Pairing a serif display against a clean grotesk body is the signature move — never swap to a single-family system like FitConnect's.

## 4. Layout system

- **Grid:** 12-column, generous max-width (1600px), large gutters (32–40px). This is the airiest of all six projects — directory grid is **2–3 columns max**, large imagery, lots of negative space, never a dense card wall.
- **Spacing scale:** Looser than the shared default — use 8/16/24/40/64/96/128 as the practical rhythm; sections get large vertical breathing room (96–160px between major sections).
- **Card style:** No visible card chrome by default — profile "cards" in the directory are essentially large image + caption blocks with no border/shadow/radius (0px radius, flush imagery), separated only by whitespace and a hairline rule beneath the caption. On hover: image very subtly scales (1.02) and the accent-clay underline animates in beneath the title.
- **Buttons:** Text-based with an animated underline (accent-clay), or a minimal outlined rectangle button (0px radius, 1px ink border) for primary actions like "Enquire" — never a filled, rounded, shadowed button; that would look like every other SaaS site.
- **Portfolio galleries:** Full-width or large two-up image galleries with generous captions beneath each (project name, year, location) — treat these like a design magazine's project spread.

## 5. Imagery & illustration direction

- Large-format, editorial architectural/interior/graphic photography — shot like a design magazine feature, not stock photography. Favor natural light, negative space within the photos themselves, muted warm tones that echo the palette.
- No icons where avoidable; where icons are necessary (nav, filters) use a single-weight hairline icon set (1px stroke), extremely minimal.
- No illustration/cartoon treatment anywhere — this niche is photo-and-type only.

## 6. Key screens — specific notes

- **Landing:** Full-bleed single large hero image (a striking interior/architecture shot) with an oversized serif headline overlaid minimally, no busy hero UI. Category navigation is a simple horizontal text list (Interior Design / Architecture / UI-UX / Illustration), not icon tiles. Featured studios shown as a large editorial "spread" — 2–3 large project images with studio name/caption, not a carousel with controls.
- **Directory/search:** Filters live in a slim top bar (not a sidebar) — a row of understated dropdown/text filters (location, discipline, budget range) that expand downward as a simple panel, styled like a magazine's table of contents, not a form. Grid below is 2–3 columns, large square/portrait imagery, caption-only metadata beneath each (no price chips, no star ratings cluttering the grid — save ratings for the detail page).
- **Profile detail:** This is the centerpiece — treat it as a **portfolio/case-study page**. Large hero project image, studio intro (serif pull-quote style for the tagline), then a vertical scroll of project case studies, each with a title, a short editorial write-up, and a 2–4 image gallery. Enquiry CTA is a simple text link/button at the bottom and in a slim sticky header once scrolled, not a persistent floating panel.
- **Profile builder (provider):** Framed as "building your portfolio page," step labels in serif, step 1 studio info & discipline, step 2 upload project galleries + case study write-ups, step 3 portfolio links (Behance/personal site), step 4 pricing/availability basis, step 5 review & submit. Minimal progress indicator — a thin line that fills, with step numbers in caption style, not a bold gamified bar.
- **Provider dashboard:** Calm, list-based — profile status at top as a simple status line ("Published · Last updated 3 days ago"), enquiries listed as a simple reverse-chronological list with hairline dividers, no dense stat-card dashboard feel.
- **Staff/Admin dashboard:** Pending queue as a clean table/list, review action opens a generous side panel (not a cramped modal) showing the full case-study content for review, with simple text-link-style approve/reject/request-changes actions.

## 7. Microcopy tone

Quiet, editorial, lowercase-leaning for secondary copy, sentence case throughout (never uppercase except caption labels). Examples: "No studios match yet — try widening your search." (empty state) / "Your message has been sent to the studio." (enquiry confirmation) / "This portfolio hasn't been published yet." (profile not found).

## 8. Field set / content requirements

`Profile` entity extends the shared model with:

- `discipline: "Interior Design" | "Architecture" | "UI/UX Design" | "Illustration"`
- `projectGalleries: { title: string; year: number; location?: string; description: string; images: string[] }[]` (case studies — at least 2–4 per profile)
- `portfolioLinks: { label: string; url: string }[]` (Behance, personal site, Instagram)
- `pricingBasis: "project-based" | "hourly" | "retainer"`
- `location: { city: string; region: string }`
- `foundedYear: number`
- `teamSize: number`

Seed at least 24 studios/individuals spanning all four disciplines, with real-feeling project case studies (not single-line descriptions — 2–4 sentences of specific, niche-appropriate narrative per project) and varied scales (solo illustrators up to 15-person architecture firms).
