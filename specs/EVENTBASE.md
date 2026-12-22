# EVENTBASE.md — Design & Content Brief

**Niche:** Event services/supplier directory — AV production, catering, DJs/entertainment, venues, for corporate and professional event planners.
**Read `MASTER.md` first.** This file covers only what makes EventBase visually and tonally unique.

## 1. Brand tone

Structured, professional, B2B/corporate — feels like a procurement or vendor-management tool, not a consumer marketplace. The audience is event planners and procurement managers comparing suppliers on capability and logistics, not browsing for inspiration. Microcopy is precise and businesslike ("Request a quote." "Capacity: 450 guests. Setup time: 3 hrs.").

## 2. Color palette

Light-mode-first, muted and corporate, with a single confident blue as the operational accent.

| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#F4F5F7` | App background (cool neutral gray) |
| `bg-surface` | `#FFFFFF` | Cards, tables |
| `ink-primary` | `#1F2430` | Headings, primary text |
| `ink-secondary` | `#5B6472` | Secondary/meta text |
| `accent-blue` | `#2B4C8C` | Primary accent — CTAs, active nav, links |
| `accent-blue-light` | `#DCE4F2` | Tinted backgrounds for selected/active rows |
| `border-default` | `#D7DAE1` | Table/card borders — more visible than other projects' "subtle" borders, consistent with a data-table-heavy UI |
| `status-slate` | `#8A93A3` | Neutral status tags (draft, archived) |
| `success` | `#2E7D4F` | Approved/available |
| `danger` | `#B23A3A` | Rejected/unavailable |
| `warning` | `#B8860B` | Pending/limited availability |

No neon, no pastel, no gradients anywhere — flat, muted, and deliberately unexciting in the way enterprise procurement software is unexciting. This restraint is the point.

## 3. Typography

- **Display/headings:** `IBM Plex Sans` or `Source Sans 3` — workmanlike, slightly condensed, weight 600 for headings, no display flourishes.
- **Body/UI:** Same family, weight 400, 14–15px body — tables and dense data views can go to 13px for secondary columns.
- **Data/tabular:** `IBM Plex Mono` for all quantities, dimensions, and prices in tables (capacity figures, equipment counts, quote ranges) — tabular numerals, right-aligned in table columns.

## 4. Layout system

- **Grid:** 12-column, max-width 1480px (wider than most — this project leans into wide data-table layouts), tight-to-moderate gutters (16–20px). The directory view defaults to a **structured table/list view**, not a card grid — this is the one project among the six where list density and sortable columns are the primary browsing mode (a card-grid toggle can exist as a secondary view option, but table is default).
- **Spacing scale:** Compact and consistent — 4/8/12/16/24/32, favoring density appropriate to a B2B tool where planners compare many suppliers at once.
- **Card style (where cards are used — e.g. profile detail sections):** `bg-surface`, small radius (6px), 1px `border-default`, flat with no shadow — structure comes from borders and labeled sections, not elevation.
- **Table style:** Zebra-striped rows (very subtle, `#FAFBFC` alternate), sortable column headers with small caret indicators, sticky header row on scroll, row-hover highlight in `accent-blue-light`.
- **Buttons:** Rectangular, 4px radius, solid `accent-blue` fill for primary ("Request Quote"), outlined gray-bordered for secondary ("View Capability Sheet") — deliberately plain, consistent with enterprise tooling.
- **Badges/chips:** Rectangular (not pill) small tags with 4px radius for capability/category tags ("Full-Service Catering", "LED Wall", "Union Crew") in neutral gray-blue fills, status tags (Available/Limited/Booked) in the success/warning/danger colors as small solid-fill rectangular labels.

## 5. Imagery & illustration direction

- Clean, well-lit venue/equipment/setup photography (event floor plans, AV rigs, catering spreads, venue interiors shot wide to show capacity/layout) — functional and informative rather than aspirational/lifestyle.
- Include **spec-sheet style visual elements** where relevant: simple floor-plan/capacity diagrams or equipment-list icons, reinforcing the procurement/capability-comparison tone.
- Icon set: simple geometric line icons (1.5px stroke), no rounded playful treatment, no neon — functional signage-style icons (truck for logistics, speaker for AV, fork/knife for catering).

## 6. Key screens — specific notes

- **Landing:** Businesslike hero ("Source event suppliers with confidence") with a simple, clear search bar and category filters shown as a horizontal row of rectangular category tabs (Venues, Catering, AV & Production, Entertainment, Rentals, Staffing) rather than icon tiles. Below: a "browse by capacity" or "browse by region" quick-filter row, and a compact table preview of a few top-rated suppliers rather than a glossy carousel.
- **Directory/search:** Default view is a **dense sortable table**: columns for Supplier Name, Category, Capacity/Crew Size, Region, Starting Price/Quote Basis, Availability Status, Rating. Filter panel sits above the table as a horizontal filter bar (category, region, capacity range, crew size range) with an explicit "Apply" action — not live-filtering-as-you-type, consistent with a deliberate procurement workflow. A toggle lets users switch to a card view for a more visual browse, but table is the default.
- **Profile detail:** Structured like a **capability sheet / spec document**. Top: supplier name, category, region, availability status badge. Below, clearly labeled sections in bordered panels: Equipment Inventory (table: item, quantity, spec notes), Crew Size & Roles, Capability Summary, Quote Basis (flat-rate/per-guest/custom-quote), Past Events/Case Studies (brief, factual — "350-person product launch, Austin TX, 2025"), Reviews. Enquiry CTA is a clearly labeled "Request a Quote" button opening a structured form (event date, headcount, budget range, requirements) — not a generic free-text contact box.
- **Profile builder (provider):** Framed as "completing your capability profile." Step 1 company info & category, step 2 equipment inventory / crew size / capabilities (structured repeatable field groups, add/remove rows), step 3 quote basis & pricing structure, step 4 past events/case studies, step 5 review & submit. Progress shown as a simple numbered step list in a sidebar (1. Company Info, 2. Capabilities, ...) with checkmarks, not a gamified bar — consistent with enterprise form UX.
- **Provider dashboard:** A straightforward operations view — profile status, an availability calendar/toggle (mark availability by date range, even if mocked), and a table of incoming quote requests (event date, client, headcount, status) sortable by column.
- **Staff/Admin dashboard:** Pending-review queue as a sortable table (submitted date, company, category, reviewer assigned), review action opens a structured side panel showing the full capability sheet for review with explicit approve/reject/request-changes buttons and a required notes field for reject/request-changes (consistent with a formal procurement review process).

## 7. Microcopy tone

Precise, businesslike, specific about logistics and numbers. Examples: "No suppliers match this capacity/region combination — adjust your filters." (empty state) / "Quote request sent. Suppliers typically respond within 2 business days." (enquiry confirmation) / "This supplier's capability sheet is pending internal review." (pending state).

## 8. Field set / content requirements

`Profile` entity extends the shared model with:

- `category: "Venue" | "Catering" | "AV & Production" | "Entertainment" | "Rentals" | "Staffing"`
- `equipmentInventory: { item: string; quantity: number; specNotes?: string }[]`
- `crewSize: number`
- `capabilitySummary: string` (concise, factual — 2–3 sentences)
- `quoteBasis: "flat-rate" | "per-guest" | "custom-quote"`
- `capacity: { min: number; max: number }` (for venues/entertainment where relevant)
- `region: string`
- `pastEvents: { title: string; location: string; year: number; headcount?: number }[]`
- `availabilityStatus: "available" | "limited" | "booked"`

Seed at least 24 suppliers spanning all six categories, with realistic equipment lists and crew sizes appropriate to scale (a 2-person DJ outfit vs. a 40-person full-service catering company), varied regions, and a spread of availability statuses so the table view shows realistic variety.
