# CREATORBASE.md — Design & Content Brief

**Niche:** Content creator / influencer discovery platform for brands sourcing talent.
**Read `MASTER.md` first.** This file covers only what makes CreatorBase visually and tonally unique.

## 1. Brand tone

Sharp, data-forward, confident — feels like a growth/analytics SaaS tool built for media buyers, not a fan-facing social app. The brand voice talks to brand managers and agencies: direct, metrics-literate, zero fluff. ("Vet creators by the numbers." "See the audience behind the following.")

## 2. Color palette

Light-mode-first, cool and techy with a single vivid signal color for key metrics/CTAs.

| Token | Hex | Use |
|---|---|---|
| `bg-base` | `#F6F7FB` | App background (cool light gray) |
| `bg-surface` | `#FFFFFF` | Cards, panels |
| `bg-dark-panel` | `#111827` | Stat-dense panels (e.g. audience demo breakdowns), used sparingly for contrast sections |
| `ink-primary` | `#0F1222` | Headings |
| `ink-secondary` | `#6B7280` | Secondary text |
| `signal-violet` | `#6D5EF8` | Primary accent — CTAs, active tab, primary chart series |
| `signal-teal` | `#14C9B5` | Secondary metric color (engagement/growth-positive) |
| `signal-amber` | `#F5A623` | Tertiary metric color, warnings |
| `border-subtle` | `#E4E6ED` | Card borders |
| `success` | `#17B26A` | Published/positive delta |
| `danger` | `#F04438` | Rejected/negative delta |

Use `signal-violet` and `signal-teal` together in data visualizations (bar/line charts, follower-growth sparklines) — this pairing is CreatorBase's visual signature.

## 3. Typography

- **Display/headings:** `Söhne` or `General Sans` as free fallback — clean grotesk, weight 600–700, tight tracking, no serif anywhere (serif reads as "editorial," which is DesignBase/WedConnect territory, not this).
- **Body/UI:** Same family, weight 400–500, 14–15px body (slightly smaller/denser than other projects, consistent with a data-tool feel).
- **Metrics/numerals:** `IBM Plex Mono` or `Space Mono` for all stats (follower counts, engagement %, reach figures) — tabular numerals required so columns of numbers align.

## 4. Layout system

- **Grid:** 12-column, max-width 1400px, moderate gutters (20px). Directory/search view is **dense, metric-chip-heavy card grid**, 4 columns desktop, 2 tablet — closer to FitConnect's density than DesignBase's airiness, but the density here comes from *data chips*, not photography.
- **Spacing scale:** Standard 4/8/12/16/24/32/48, leaning compact — this should feel like a dashboard, not a lifestyle brand site.
- **Card style:** `bg-surface`, 10px radius, 1px `border-subtle`, flat (no shadow at rest); on hover, border shifts to `signal-violet` and a thin top accent bar (3px, violet) animates in — no lift/glow effect (that's FitConnect's language). Cards are structured in zones: avatar+name row, platform/niche tags row, a 3-up metric strip (followers / engagement rate / avg. views) in mono numerals, then a CTA.
- **Buttons:** Solid `signal-violet` fill, white text, 8px radius (moderate, not sharp, not pill) — a middle-ground button shape distinct from FitConnect's sharp squares and DesignBase's borderless text links.
- **Badges/chips:** Square-ish rounded-rect chips (6px radius) for platform tags (Instagram/TikTok/YouTube/X) color-coded by platform, plus small "delta" chips (▲12% in teal / ▼3% in amber) next to growth metrics.

## 5. Imagery & illustration direction

- Creator avatars/profile photos should look like real content-creator headshots/selfies — approachable, not overly polished studio photography (distinct from FitConnect's action shots and DesignBase's architectural photography).
- Use abstract geometric data-viz motifs (dot grids, subtle line charts as background texture) in empty states and marketing sections — no literal illustration of people.
- Platform icons (Instagram/TikTok/YouTube/X) used consistently as small badges on avatars and chips.

## 6. Key screens — specific notes

- **Landing:** Hero speaks to brands directly ("Find creators brands can actually measure"), with a live-feeling animated stat strip (total creators, avg. engagement rate across platform, campaigns matched) in mono type. Category tiles are platform/niche based (Beauty, Tech, Fitness, Gaming, Lifestyle, Finance) shown as compact tiles with a small sparkline per tile. Featured creators shown in a horizontal scroll of dense metric cards, not a photo-forward carousel.
- **Directory/search:** This is the most filter-heavy of all six projects. Sidebar filter rail (desktop) includes: platform, follower-range slider, engagement-rate-range slider, niche/category multiselect, audience-location multiselect, price-range (media kit rate) — styled as a dense "query builder," with an always-visible result count that updates live. Mobile: filters as a full-screen sheet with a tabbed layout (Platform / Audience / Rate) rather than one long scroll.
- **Profile detail:** Structured like a media kit / one-pager. Top: avatar, name, platform badges, headline metric strip (followers, avg. engagement, avg. views) in large mono numerals. Below: tabbed sections — Overview, Audience Demographics (age/gender/location breakdown as horizontal bar charts in violet/teal), Media Kit (downloadable-feeling summary card), Rate Card / collaboration types. Enquiry CTA labeled "Request Media Kit" or "Start Collaboration," sticky on desktop.
- **Profile builder (provider = creator):** Framed as "building your media kit." Step 1 basic info & platforms, step 2 connect/enter follower & engagement stats per platform, step 3 audience demographics input, step 4 media kit upload + collaboration rates, step 5 review & submit. Progress shown as a slim stepped bar with violet fill and small check icons per completed step.
- **Provider dashboard (creator):** Stat-card row (profile views, media kit requests this week, response rate) with small sparklines under each number. Enquiry/request list as a dense table with platform tag, brand name, status, and date columns.
- **Staff/Admin dashboard:** Pending-review queue as a table (not cards) — sortable columns (creator name, platform, followers, submitted date) consistent with the data-tool feel, row-level approve/reject/request-changes via an inline action menu, opening a side panel pre-filled with the submitted media kit data for review.

## 7. Microcopy tone

Direct, metrics-literate, addressed to brand/agency users. Examples: "No creators match this query — widen your filters." (empty state) / "Media kit request sent. Average response time: 18h." (enquiry confirmation) / "This creator's profile is under review and not yet public." (pending state), avoid any fan-facing or casual-influencer tone — this is a B2B sourcing tool.

## 8. Field set / content requirements

`Profile` entity extends the shared model with:

- `platforms: { platform: "Instagram" | "TikTok" | "YouTube" | "X"; handle: string; followers: number; engagementRate: number; avgViews: number }[]`
- `niche: string[]` (e.g. "Beauty", "Tech Reviews", "Gaming")
- `audienceDemographics: { ageRanges: { range: string; percent: number }[]; genderSplit: { label: string; percent: number }[]; topLocations: { location: string; percent: number }[] }`
- `mediaKitUrl: string` (mock link/summary)
- `collaborationTypes: string[]` (e.g. "Sponsored Post", "UGC", "Brand Ambassador")
- `rateCard: { type: string; priceRange: string }[]`

Seed at least 24 creators spanning all four platforms and at least 6 niches, with realistic follower counts across a range (5K micro-creators up to 500K+ macro-creators) and internally consistent demographic/engagement data (e.g. higher engagement rate for smaller accounts, as is realistic).
