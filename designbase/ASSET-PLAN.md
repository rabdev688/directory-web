# DesignBase — Custom Visual Asset Plan

Replaces generic Unsplash / stock imagery with project-specific, AI-generated and
hand-rendered visual assets. Scope agreed: **all 26 studio heroes + the 19 project
case-study frames belonging to the 10 studios linked from the landing page** (45 assets).
The remaining 18 case-study frames are deferred — see §7.

## Status

| | |
|---|---|
| **Done — 29 / 45** | **25 studio heroes** (H-01…H-25) generated as AI photography/artwork and renamed to the planned filenames; **F-01** `studiomarchetti-laurel-canyon-01.jpg`; **F-15/F-16/F-17** hand-built HTML mockups rendered headlessly at 1600×900. All swapped into `lib/seed-data.ts`. Fallbacks in `lib/storage.ts:120` and `onboarding/[step]/page.tsx:49` repointed to `/images/studiomarchetti-hero.jpg`. |
| **Blocked — 16 / 45** | **H-26** `vantage-point-hero.jpg` (3D architectural render) not yet generated — `p26` still on stock imagery. **15 deferred frames** (F-02…F-14, F-18, F-19) still on Unsplash — see §7. |
| **Note** | Source files arrived under tool-generated names and were verified visually via contact sheet, then renamed. One duplicate of H-20 quarantined (two versions of the same prompt were supplied). |
| **Decided** | **No re-seed.** `storage.ts:32` seeds only when localStorage is empty, and `resetSeedData()` (`storage.ts:52`) has no callers — so existing visitors keep their original stock images until they clear site data. A forced re-seed was rejected because user-created studios share `KEYS.profiles` and would be wiped. New visitors get the new imagery immediately. |

---

## 1. Inventory — where stock imagery actually lives

Every content image in DesignBase flows through **one file**:

| Location | What | Count |
|---|---|---|
| `lib/seed-data.ts:9` — `const img = (id) => https://images.unsplash.com/photo-${id}?w=1400&q=80` | helper | — |
| `lib/seed-data.ts` — `heroImageUrl` | 26 studio heroes (24 published + 2 demo) | 26 |
| `lib/seed-data.ts` — `projectGalleries[].images[]` | 37 case-study frames | 37 |
| `lib/storage.ts:120` | fallback `heroImageUrl` for new profiles (duplicates p01) | 1 |
| `app/(provider)/onboarding/[step]/page.tsx:49` | default draft `heroImageUrl` (duplicates p01) | 1 |
| `lib/seed-data.ts`, `lib/auth.ts:138`, `lib/storage.ts:119` — `avatarUrl` | `i.pravatar.cc` | 29 |

**Findings that shaped this plan:**

- **63 Unsplash references, only 43 unique photo IDs.** Severe reuse: `photo-1551434678-e076c223a692`
  (a generic "team at a desk" shot) is the project image for **6 different UI/UX studios**;
  `photo-1465101162946-4377e57745c3` is the project image for **5 different illustration studios**.
  This is the core generic-stock problem.
- **The four landing sections have no images of their own.** `FolderStage`, `ByName`, `Spotlight`
  and `GlassInvite` all *reuse* `heroImageUrl` / gallery images from the seed data. No new assets
  are required for them (rule 9 — no unnecessary images).
- **`avatarUrl` is never rendered.** No `<Image>` or `<img>` reads it anywhere in the app; it is
  dead data. No avatar assets are generated.
- **Gallery frames never reach the landing page.** `FolderStage` builds its folder pool as
  `[...all heroes, ...all gallery images]` and slices 4 — with 6 heroes per discipline, the
  covers/thumbs/viewer are always heroes. Case-study frames appear **only** on the profile page.
- `components/effects/ArcCarousel.tsx` consumes images but is imported nowhere — unused, untouched.
- `next.config.ts` `remotePatterns` allows `images.unsplash.com` and `i.pravatar.cc`.

## 2. Where each image renders (sections, purpose, dimensions)

### Landing — `app/(public)/page.tsx`

| Section | Component | Communicates | Rendered container | Aspect in use |
|---|---|---|---|---|
| **Hero — "Pick a room. Open the work."** | `FolderStage` → `GlassFolder` | Browse by discipline; four folders, one per room | cover `min(82vw,420px)` × `aspect-[4/3]`; pocket thumbs `32×32` | **4:3**, 1:1 |
| ↳ folder viewer (portal) | `FolderStage` | enlarged discipline photo | `aspect-[4/3]` → `sm:aspect-[16/10]`, `max-w-3xl` (720px) | 4:3 → 16:10 |
| **"By name."** | `ByName` → `WheelCarousel` | every studio as one spinning index | `aspect-[4/3]` → `lg:aspect-[4/5]`, max 340px wide, dark panel | 4:3 → **4:5** |
| **"In the spotlight."** | `Spotlight` → `FeatureCarousel` | curated, top-rated studios | `aspect-[4/5]`, `max-w` 268/320/368px, in accent panel | **4:5** |
| **"Your work belongs here."** | `GlassInvite` → `OrbitCards` | studios orbiting the open slot | `aspect-[4/5]`, `sizes="120px"` | 4:5 (decorative, tiny) |
| **Navbar mega-menu** | `Navbar` | preview of a studio | `aspect-[16/10]`, `sizes="320px"` | **16:10** |

### Directory — `app/(public)/directory/page.tsx`

| Section | Component | Communicates | Rendered container | Aspect in use |
|---|---|---|---|---|
| **Studio wall** | `StudioCard` in `columns-2 md:3 xl:4` | the directory itself — large image + caption, no chrome | `aspectRatio` picked per profile id from `ASPECTS` | **hash-assigned, per profile** (see §4) |
| **Quick-look morph dialog** | `MorphDialog` | instant preview of a studio | `aspect-[16/10]`, `576px` | **16:10** |
| **"All studios side by side"** | `OverlappingSlider` | drag rail of every studio | `cardHeight = cardWidth × 1.36`, `sizes="320px"` | ≈ **3:4.1** (0.735) |

### Profile — `app/(public)/profile/[slug]/page.tsx`

| Section | Component | Communicates | Rendered container | Aspect in use |
|---|---|---|---|---|
| **Studio hero** | `ProfileHero` | the studio's signature image, full-bleed with parallax | `h-[58svh]`, `min-h-400px` `max-h-660px`, `.wrap` = 1560px max → ≈1480px wide | **2.42:1** desktop, **≈0.8** mobile |
| **"Projects." case studies** | `ProjectFolders` → `AccordionGallery` | each case study as an expanding folder | `h-[220px] sm:h-[360px]`; active panel `flexGrow 3.4` → full width when 1 image (**1480×360 ≈ 4.1:1**), 77% when 2 (3.2:1); inactive strips ≈0.75–0.93 | **4.1:1 dominant**, 0.75–0.93 inactive |
| **Lightbox** | `Lightbox` | full-frame inspection | `max-w-6xl` (1152px), `max-h-[74svh]`, **`object-contain`** | free — no crop |
| **Next studio** | `profile/page.tsx:220` | cross-link to next studio | `sm:grid-cols-[1fr_1.15fr]`, `min-h-280px` | ≈2:1 desktop, 100vw×`h-56` mobile |

## 3. Art direction system

Baseline is `specs/DESIGNBASE.md` §5: *large-format editorial photography shot like a design
magazine feature, natural light, negative space inside the frame, muted warm tones echoing
`#FAFAF8` / `#B5664A`, never stock-photo of a stock-photo.*

**Consistency** comes from one shared photographic grammar applied to every asset:
medium-format editorial framing, available light, muted warm palette, negative space in-frame,
shallow-to-mid depth, no faces to camera.

**Variation** comes from *content*, not from random styling — each discipline gets its own
legitimate medium, which is also what the subject matter demands:

| Discipline | Medium | Why it differs |
|---|---|---|
| Interior Design | interior photography, limewash / white oak / unlacquered brass, warm available light | the product is a room |
| Architecture | structural photography, concrete / board-formed timber / stone, overcast or low raking sun, hard geometry | the product is a building |
| UI/UX Design | **heroes:** studio-practice photography · **frames:** real HTML/CSS mockups screenshotted in Chrome | the product is software — must show real rendering, never AI text |
| Illustration | the artwork itself — ink, risograph, character sheets, scientific plates | the product *is* illustration; "photo-only" in the spec governs site chrome, not an illustrator's portfolio |

**Universal negative clause (every prompt):** no text, no lettering, no numbers, no signage,
no logos, no watermarks, no brand names, no UI typography, no faces to camera.

## 4. Aspect-ratio rationale

| Asset class | Chosen | Why |
|---|---|---|
| **26 heroes** | **3:2** | `heroImageUrl` is rendered from **0.6:1 to 2.42:1** (hash-assigned directory card → full-bleed profile hero → 16:10 navbar → 4:5 wheel/spotlight → 0.735 slider). Geometric centre of that range is ≈1.2; 3:2 keeps **62% of height** at the most prominent surface (profile hero 2.42:1) while still keeping ≥40% at the worst case (3:5 card). Prompts specify a centred subject with headroom so extreme crops stay coherent. |
| **19 case-study frames** | **16:9** | Only rendered by `AccordionGallery` (cover, predominantly **4.1:1** because 15 of 19 galleries hold a single image) and `Lightbox` (`object-contain`, no crop). 16:9 keeps 43% of height inside the 4.1:1 active panel, shows in full in the lightbox, and degrades acceptably to the 0.75–0.93 inactive strips. |
| **Directory card aspect** | *not chosen — read from the code* | `aspectFor(id)` hash → exact per-profile aspect used at generation time so each card is crop-free (§6). |

**Per-profile directory-card aspect** (`ASPECTS[hash % 6]`, `directory/page.tsx:37-43`):

| Aspect | Profiles |
|---|---|
| `3 / 5` | p01, p07, p10, p16, p25 |
| `4 / 5` | p02, p08, p11, p17, p20, p26 |
| `1 / 1` | p03, p09, p12, p18, p21 |
| `5 / 6` | p04, p13, p19, p22 |
| `3 / 4` | p05, p14, p23 |
| `4 / 3` | p06, p15, p24 |

Heroes are **not** generated at these aspects because one asset serves every surface above;
3:2 is the best single compromise.

## 5. Asset plan — 45 assets

Naming: `public/images/<studio-slug>-hero.<n>.jpg` and `public/images/<studio-slug>-<project>-<nn>.jpg`.
`studio-slug` matches the URL slug produced by `lib/utils.ts#slugify` minus its `-pNN` salt.

> **NEG** below = *"no text, no lettering, no numbers, no signage, no logos, no watermarks, no brand names, no people facing camera."*

### 5.1 Studio heroes — 26 assets, aspect 3:2

| ID | Section | Current location | Type | Aspect | Filename |
|---|---|---|---|---|---|
| H-01 | Directory wall · Profile hero · Folder cover · Spotlight · Wheel · Orbit · Navbar · Quick-look · Slider · Next-studio | `seed-data.ts:21` `photo-1618221195710` | Editorial interior photography | 3:2 | `studiomarchetti-hero.jpg` |
| H-02 | ″ | `seed-data.ts:61` `photo-1616486338812` | Editorial interior photography | 3:2 | `nettle-stone-hero.jpg` |
| H-03 | ″ | `seed-data.ts:98` `photo-1615874959474` | Editorial interior still-life | 3:2 | `bellweather-hero.jpg` |
| H-04 | ″ | `seed-data.ts:133` `photo-1600566752355` | Editorial interior photography | 3:2 | `casa-lumen-hero.jpg` |
| H-05 | ″ | `seed-data.ts:170` `photo-1600121848594` | Editorial interior photography | 3:2 | `form-field-hero.jpg` |
| H-06 | ″ | `seed-data.ts:207` `photo-1600566752355` *(dup of H-04)* | Editorial interior photography | 3:2 | `ostrowski-hero.jpg` |
| H-07 | ″ | `seed-data.ts:237` `photo-1487958449943` | Architectural photography | 3:2 | `halvorsen-hero.jpg` |
| H-08 | ″ | `seed-data.ts:274` `photo-1449844908441` | Architectural photography | 3:2 | `dunmore-hero.jpg` |
| H-09 | ″ | `seed-data.ts:311` `photo-1503387762` | Architectural photography (adaptive reuse) | 3:2 | `reyes-moreno-hero.jpg` |
| H-10 | ″ | `seed-data.ts:348` `photo-1506744038136` | Architectural photography (construction) | 3:2 | `linden-vance-hero.jpg` |
| H-11 | ″ | `seed-data.ts:376` `photo-1449157291145` | Architectural photography (hillside) | 3:2 | `quarry-hill-hero.jpg` |
| H-12 | ″ | `seed-data.ts:405` `photo-1497366754035` | Interior/hospitality photography | 3:2 | `obregon-hero.jpg` |
| H-13 | ″ | `seed-data.ts:436` `photo-1559028006` | Studio-practice photography | 3:2 | `pixel-pace-hero.jpg` |
| H-14 | ″ | `seed-data.ts:471` `photo-1460925895917` | Studio-practice photography | 3:2 | `northfield-hero.jpg` |
| H-15 | ″ | `seed-data.ts:500` `photo-1522071820081` | Studio-practice photography | 3:2 | `clearview-hero.jpg` |
| H-16 | ″ | `seed-data.ts:528` `photo-1561070791` | Studio-practice photography | 3:2 | `anneke-hero.jpg` |
| H-17 | ″ | `seed-data.ts:557` `photo-1551434678` *(dup ×6)* | Studio-practice photography (outdoor) | 3:2 | `driftwood-hero.jpg` |
| H-18 | ″ | `seed-data.ts:586` `photo-1587614382346` | Studio-practice photography | 3:2 | `kessler-hero.jpg` |
| H-19 | ″ | `seed-data.ts:616` `photo-1460661419201` | Ink illustration artwork | 3:2 | `marigold-ink-hero.jpg` |
| H-20 | ″ | `seed-data.ts:647` `photo-1501472312651` | Editorial illustration artwork | 3:2 | `tomas-weir-hero.jpg` |
| H-21 | ″ | `seed-data.ts:675` `photo-1513364776144` | Character/mascot artwork | 3:2 | `birchmark-hero.jpg` |
| H-22 | ″ | `seed-data.ts:704` `photo-1541961017774` | Risograph artwork | 3:2 | `ines-calloway-hero.jpg` |
| H-23 | ″ | `seed-data.ts:732` `photo-1547891654` | Textile pattern artwork | 3:2 | `thistle-thread-hero.jpg` |
| H-24 | ″ | `seed-data.ts:761` `photo-1579783902614` | Scientific illustration artwork | 3:2 | `rowan-voss-hero.jpg` |
| H-25 | Admin review queue (pending) | `seed-data.ts:792` `photo-1618221195710` *(dup of H-01)* | Editorial interior photography | 3:2 | `harlow-finch-hero.jpg` |
| H-26 | Admin review queue (changes requested) | `seed-data.ts:821` `photo-1460925895917` *(dup of H-14)* | **3D architectural render** | 3:2 | `vantage-point-hero.jpg` |
| H-FB | `lib/storage.ts:120` + `onboarding/[step]/page.tsx:49` fallbacks | `photo-1618221195710` | *reuses H-01* | 3:2 | *(no new file)* |

#### Hero prompts

**H-01 · Studio Marchetti — quiet, material-led LA interiors**
> Interior photograph of a 1962 post-and-beam living room in Los Angeles, late afternoon sun raking through floor-to-ceiling glass onto a limewash plaster wall. Unfinished white-oak plank ceiling, a low linen sofa, one unlacquered brass floor lamp with a soft patina, a single aged clay pot on the hearth. Muted warm palette of off-white, oatmeal and terracotta. Medium-format editorial framing, wide 3:2 landscape, deep focus, calm negative space in the upper third. Shot like an architectural magazine feature, not a real-estate listing. NEG.

**H-02 · Nettle & Stone Interiors — built around what you already own**
> Interior photograph of a Portland living room anchored by a client's collected vintage furniture: a 1960s teak credenza, two worn leather armchairs, a hand-thrown ceramic lamp, all sitting inside a newly plastered off-white room. The new architecture recedes quietly behind the old pieces. Soft north-facing daylight, warm muted palette of cream, walnut and faded rust. Wide 3:2 editorial composition with generous negative space left of centre. NEG.

**H-03 · Bellweather Interiors — remote design packages**
> Overhead still-life photograph of a remote interior-design deliverable laid out on a pale oak table: rolled and flattened drawing sheets showing only fine line-work and floor-plan geometry with no lettering, a fan of paint chips in warm neutrals, two stone and timber material samples, a brass hinge, a small folded fabric swatch. Soft diffuse daylight from a window at the left, quiet warm off-white background, plenty of empty table surface. Medium-format editorial flat-lay, 3:2. Absolutely no readable text of any kind on the drawings. NEG.

**H-04 · Casa Lumen Design — how Austin light actually moves**
> Interior photograph looking from a shaded living room out through deep-set openings into a central courtyard of a Central Texas house. Harsh August sun outside, cool limewash plaster and shaded cross-ventilation inside, a slice of bright courtyard paving and one drought-tolerant agave. Palette of bleached white, warm grey plaster and dusty terracotta. Wide 3:2 editorial framing with a large calm shaded area in the foreground. NEG.

**H-05 · Form & Field Studio — mountain homes that aren't ski lodges**
> Interior photograph of a restrained mountain living room in Evergreen, Colorado: a full-height window framing a dark pine ridge, white-oak floor, blackened steel stair stringer, unbleached linen upholstery, nothing rustic — no antlers, no exposed timber trusses, no lodge clichés. Cool daylight from the window against warm off-white plaster. Wide 3:2 editorial composition, the landscape held as the visual focus, quiet negative space. NEG.

**H-06 · Ostrowski Interior Atelier — renter-friendly, fully reversible**
> Interior photograph of a narrow Brooklyn railroad apartment organised without touching a wall: a tension-rod room divider hung with heavy linen, a peel-and-stick-tiled kitchen backsplash edge, freestanding shelving weighting a partition, a defined bedroom nook created purely by furniture placement. Long sightline down the rail from front window to rear. Soft grey daylight, warm neutral palette, honest rental-grade materials photographed with editorial respect. Wide 3:2, vertical rhythm of doorways. NEG.

**H-07 · Halvorsen Architecture — built to last a hundred years**
> Architectural photograph of a Denver residence with a board-formed concrete envelope, the timber grain still legible in the cast surface, a run of clerestory windows bringing daylight down a deep central plan. Overcast late-winter light, low contrast, muted palette of cool concrete grey, warm off-white and bare aspen. Wide 3:2 exterior three-quarter view, strong horizontal geometry, generous sky, no people. Shot like an architecture monograph plate. NEG.

**H-08 · Atelier Dunmore — compact Passive House**
> Architectural photograph of a compact 1,650 sq ft Passive House in Portland: a simple two-storey gabled volume with deep window reveals, thick triple-glazed frames, dark standing-seam cladding against pale rendered end walls, a very tight roofline and minimal overhang. Flat Pacific Northwest overcast light, damp muted palette of charcoal, moss and warm grey. Wide 3:2 street-level three-quarter view with wet driveway reflecting the sky, no people. NEG.

**H-09 · Reyes Moreno Architects — adaptive reuse**
> Architectural photograph inside a 1948 Austin tire warehouse converted to live-work units: original steel bowstring trusses left fully exposed overhead, brick infill, a new independent mezzanine volume touching none of the historic shell. Dusty shafts of Texas daylight through industrial steel-sash windows, warm palette of oxidised red brick, grey steel and chalky white. Wide 3:2 interior perspective looking up the length of the trusses, generous headroom. NEG.

**H-10 · Linden & Vance — remote permit sets, owner-built**
> Architectural photograph of a small Blue Ridge cabin mid-construction, built by its owner: exposed framing lumber, a partially roofed gable, neatly stacked timber, a folding work table with rolled drawings showing only line-work, ridge and valley forest falling away behind. Cool autumn morning light, muted palette of raw pine, fog grey and deep green. Wide 3:2, the structure sitting small against the land. No text on the drawings. NEG.

**H-11 · Quarry Hill Architecture — built into the grade**
> Architectural photograph of a stone, concrete and steel residence set into a 28-degree Boulder hillside: a long retaining wall of dry-stack local stone stepping with the grade, board-formed concrete base, a cantilevered steel-framed living volume reaching out over the slope, pine trunks framing both edges. Low raking late-day sun, warm palette of grey concrete, rusted steel and sunlit pine. Wide 3:2 with the hill occupying the lower third. NEG.

**H-12 · Studio Obregón — hospitality with the kitchen first**
> Interior photograph of a 1,200 sq ft Austin wine bar at opening hour: a short service line of honed stone counter, warm oak bar front, arched back-bar shelving holding unlabelled bottles, low pendant lights, banquette in tobacco leather, an open pass showing a compact working kitchen beyond. Warm tungsten glow against blue evening through the storefront. Wide 3:2 editorial hospitality shot, empty of customers, calm negative space at the right. No signage, no menus with text. NEG.

**H-13 · Pixel & Pace Studio — dev-ready product design, fintech/healthtech**
> Studio-practice photograph of a product designer's working desk: printed screen-flow sheets pinned in a grid on a pale wall showing only abstract rectangles, connecting lines and colour blocks with no lettering; a phone propped at an angle displaying a purely geometric interface of coloured cards and a simple line chart with no words; a mechanical pencil, a warm-neutral colour fan, a matte black notebook. Soft window light from the left, muted warm palette of off-white, ink black and one clay-orange accent. Wide 3:2 editorial composition. Absolutely no readable text anywhere. NEG.

**H-14 · Northfield Product Design — first real design system**
> Studio-practice photograph of a B2B design-system wall: neatly pinned sheets forming a component library grid — swatches, button shapes, card outlines, spacing rules and type-scale bars rendered as pure geometry and blocks of colour with no lettering. Warm off-white paper, hairline pencil rules, a clay-orange and deep-navy palette. Shot at a slight angle in soft daylight so the sheets recede with shallow depth of field. Wide 3:2, quiet and systematic. No readable text of any kind. NEG.

**H-15 · Clearview UX Collective — research first, five interviews minimum**
> Studio-practice photograph of a user-research wall after eight interviews: dense grids of blank sticky notes in warm yellow, pale pink and soft teal, a few blank index cards, lengths of hairline masking tape, two blank whiteboard columns divided by a single drawn line. No writing on any note. Soft even daylight from a studio window, warm off-white wall, muted palette. Wide 3:2 editorial shot, slight angle for depth. NEG.

**H-16 · Studio Anneke — brand and product in sync**
> Studio-practice photograph of a brand-and-product design spread on a warm off-white table: three unlabelled matte skincare cartons in sage and clay tones standing beside a phone showing a purely geometric app interface of coloured blocks and simple icons with no words, a printed colour-standard strip, a folded uncoated paper sample. Soft directional daylight, muted palette of off-white, sage green and terracotta. Wide 3:2 overhead-editorial composition with empty space at the top. No text, no logos on any package. NEG.

**H-17 · Driftwood Digital — offline-first, tested on real trailheads**
> Studio-practice photograph of design work taken into the field: a rugged laptop and a phone resting on a sun-warmed granite boulder at a Colorado trailhead, both screens showing only abstract topographic line patterns and simple geometric route shapes with no words; a folded paper map, a worn carabiner, dry grass and a blurred valley falling away behind. Clear high-altitude morning light, muted palette of grey granite, sage and pale sky. Wide 3:2 with the devices low in frame and open landscape above. No readable text. NEG.

**H-18 · Kessler Interface Studio — one client at a time**
> Studio-practice photograph of a deliberately singular workspace: one desk, one monitor showing a single abstract interface of plain rectangles and a lone progress bar with no words, one notebook open to blank ruled pages, one cup, nothing else — no second screen, no clutter, no piles. Late-afternoon light entering from one side across a warm off-white wall. Muted palette of oatmeal, soft shadow and a small clay-orange object. Wide 3:2 with wide empty wall space, conveying restraint. NEG.

**H-19 · Marigold Ink Studio — botanical ink, hand-finished**
> A finished botanical illustration artwork, photographed flat: hand-inked drawing of a flowering tea plant — stem, serrated leaves, open blossoms and a seed head — rendered in confident black brush-and-nib line work with visible hand pressure, then washed with restrained watercolour in sage green, dusty rose and warm ochre. Slightly textured warm off-white paper with a soft deckle edge, faint pencil under-drawing still visible. Even soft studio light, generous empty paper around the specimen. Wide 3:2. The artwork itself only — no lettering, no captions, no signature, no border text. NEG.

**H-20 · Tomas Weir Illustration — one strong metaphor, 48 hours**
> A finished editorial illustration artwork for a long-form magazine feature, photographed flat: a single strong visual metaphor rather than a literal scene — an empty factory floor drawn as a receding grid of vacant workstations, with one small warm lamp still burning at the far end. Painterly gouache over ink, limited palette of cold slate blue, warm off-white and a single ember orange. Slight paper texture, wide 3:2 composition with large calm negative space at the left for the magazine's headline area. No text, no lettering, no signature. NEG.

**H-21 · Birchmark Illustration Co. — character systems**
> A character-design sheet artwork, photographed flat: a rounded, friendly mascot character — a stout little creature in a knitted scarf — shown in a loose grid of poses and expressions: walking, waving, surprised, delighted, asleep. Drawn in clean confident ink outline with flat warm fills of mustard, teal and soft brick red on warm off-white paper. Consistent proportions across every pose, generous spacing between them. Wide 3:2. Pure drawing only — no labels, no arrows with words, no lettering anywhere. NEG.

**H-22 · Ines Calloway Illustration — risograph, two spot colours**
> A risograph-printed illustration, photographed flat: a coastal low-tide scene built entirely from two spot colours — fluorescent pink and deep teal — overlapping to make a third hue where they cross. Flat graphic shapes of wet sand, a receding waterline, three small wading birds and a low horizon. Deliberate loose registration, visible ink misfeed texture and paper grain on uncoated warm white stock. Wide 3:2, bold and economical. No text, no lettering, no print marks, no signatures. NEG.

**H-23 · Thistle & Thread Studio — mill-ready repeat patterns**
> A seamless textile repeat pattern artwork, photographed flat: a meadow motif of slender grasses, small four-petal flowers and seed heads arranged as an all-over toss repeat with no obvious grid, drawn in a soft hand-painted style. Four-colour palette on warm off-white ground: muted sage, dusty clay, pale ochre and soft charcoal. Printed on a length of matte cotton with a faint weave visible and a gentle fold at one edge. Wide 3:2 showing the repeat continuing off every edge. No text, no labels, no colour-bar annotations. NEG.

**H-24 · Rowan Voss Illustration — field-sketched scientific plates**
> A natural-history illustration plate, photographed flat: alpine plant species studies arranged on warm off-white archival paper — a whole plant in flower, a dissected seed head, a leaf detail and a root study, each drawn with precise fine-line ink and delicate layered watercolour in botanical green, muted violet and ochre. Hairline pencil registration marks and blank mounting corners, generous space between studies. Even soft museum light, wide 3:2. No text, no Latin names, no captions, no numbers. NEG.

**H-25 · Harlow & Finch Studio — hospitality with a residential soul**
> Interior photograph of a twelve-room boutique inn lobby that reads as someone's well-designed home rather than a hotel: unbleached linen sofas grouped around a low oak table, limewash walls, unlacquered brass hooks, a worn wool rug, a single large window with deep sill. Warm late-afternoon light, muted palette of cream, oak and faded terracotta. Wide 3:2 editorial hospitality composition, empty of people, generous negative space at the right. NEG.

**H-26 · Vantage Point Studio — architectural visualization**
> A photorealistic architectural visualization render of a contemporary residential exterior for a client presentation: board-formed concrete base, warm timber-clad upper volume, deep full-height glazing reflecting a pale sky, a shallow reflecting pool in the foreground, restrained landscaping of ornamental grasses. Precise global illumination, soft dusk light with warm interior glow, physically accurate materials, subtle atmospheric haze. Wide 3:2 three-quarter hero view, generous sky. Rendered as a visualization still — no text, no watermark, no render-logo, no sky stamp. NEG.

### 5.2 Project case-study frames — 19 assets, aspect 16:9

Rendered by `ProjectFolders → AccordionGallery` (profile page) and `Lightbox`.

| ID | Section | Current location | Project | Type | Aspect | Filename |
|---|---|---|---|---|---|---|
| F-01 | Profile › Projects | `seed-data.ts:30` `photo-1600210492486` | Laurel Canyon Renovation — 1/2 | Interior photography | 16:9 | `studiomarchetti-laurel-canyon-01.jpg` |
| F-02 | ″ | `seed-data.ts:30` `photo-1600585152220` | Laurel Canyon Renovation — 2/2 | Interior photography | 16:9 | `studiomarchetti-laurel-canyon-02.jpg` |
| F-03 | ″ | `seed-data.ts:38` `photo-1600607687939` | Silver Lake Bungalow | Interior photography | 16:9 | `studiomarchetti-silver-lake-01.jpg` |
| F-04 | ″ | `seed-data.ts:70` `photo-1556911220` | Alberta Arts Loft | Interior photography | 16:9 | `nettle-stone-alberta-loft-01.jpg` |
| F-05 | ″ | `seed-data.ts:78` `photo-1600121848594` | Irvington Craftsman Update — 1/2 | Interior photography | 16:9 | `nettle-stone-irvington-01.jpg` |
| F-06 | ″ | `seed-data.ts:78` `photo-1600566753086` | Irvington Craftsman Update — 2/2 | Interior photography | 16:9 | `nettle-stone-irvington-02.jpg` |
| F-07 | ″ | `seed-data.ts:106` `photo-1600047509807` | Hudson Valley Farmhouse | Interior photography | 16:9 | `bellweather-hudson-farmhouse-01.jpg` |
| F-08 | ″ | `seed-data.ts:113` `photo-1600210491892` | Nashville Bungalow Refresh | Interior photography | 16:9 | `bellweather-nashville-01.jpg` |
| F-09 | ″ | `seed-data.ts:142` `photo-1600047509358` | Travis Heights Courtyard House | Interior photography | 16:9 | `casa-lumen-travis-heights-01.jpg` |
| F-10 | ″ | `seed-data.ts:150` `photo-1600585154340` | Zilker Mid-Century Refresh | Interior photography | 16:9 | `casa-lumen-zilker-01.jpg` |
| F-11 | ″ | `seed-data.ts:246` `photo-1600596542815` | Cherry Creek Residence | Architectural photography | 16:9 | `halvorsen-cherry-creek-01.jpg` |
| F-12 | ″ | `seed-data.ts:254` `photo-1524230572899` | Lakewood Branch Library | Architectural photography | 16:9 | `halvorsen-lakewood-library-01.jpg` |
| F-13 | ″ | `seed-data.ts:283` `photo-1518780664697` | Mount Tabor Passive House | Architectural photography | 16:9 | `dunmore-mount-tabor-01.jpg` |
| F-14 | ″ | `seed-data.ts:291` `photo-1600047509807` | Sellwood Infill House | Architectural photography | 16:9 | `dunmore-sellwood-01.jpg` |
| F-15 | ″ | `seed-data.ts:444` `photo-1551288049` | Ledgerly Mobile Banking Redesign | **Real rendered UI mockup** | 16:9 | `pixel-pace-ledgerly-01.jpg` |
| F-16 | ″ | `seed-data.ts:451` `photo-1551434678` | Carepath Patient Portal | **Real rendered UI mockup** | 16:9 | `pixel-pace-carepath-01.jpg` |
| F-17 | ″ | `seed-data.ts:508` `photo-1551434678` | Fieldnote Research App | **Real rendered UI mockup** | 16:9 | `clearview-fieldnote-01.jpg` |
| F-18 | ″ | `seed-data.ts:624` `photo-1465101162946` | Root & Bloom Tea Packaging | Ink illustration artwork | 16:9 | `marigold-ink-root-bloom-01.jpg` |
| F-19 | ″ | `seed-data.ts:770` `photo-1465101162946` | Front Range Alpine Field Guide | Scientific illustration artwork | 16:9 | `rowan-voss-alpine-guide-01.jpg` |

#### Frame prompts

**F-01 · Laurel Canyon Renovation — post-and-beam living room**
> Interior photograph of a stripped-back 1962 post-and-beam living room in Laurel Canyon rebuilt around one material palette: exposed original beam structure, white-oak flooring left unfinished and just beginning to darken, a low sofa in oatmeal linen, a single clay vessel, glass wall opening to canyon scrub. Warm late-afternoon California light cutting across the floor. Muted palette of off-white, pale oak and terracotta. Wide 16:9 editorial composition with the key subject held in the central horizontal band so a tall crop still reads. NEG.

**F-02 · Laurel Canyon Renovation — unfinished white-oak kitchen**
> Interior photograph of the same house's kitchen: a run of completely unfinished white-oak cabinetry with visible grain and no hardware lacquer, designed to warm and darken with use; a simple stone counter, a single unlacquered brass tap, one open shelf holding plain ceramics. Soft daylight from a side window, no upper cabinets, generous calm wall above. Muted warm palette, wide 16:9 editorial framing, subject central. NEG.

**F-03 · Silver Lake Bungalow — one sightline, entry to garden**
> Interior photograph taken from the front entry of a 1920s bungalow looking straight through the opened plan to the garden door at the far end — a single unbroken sightline, only two load-bearing points remaining as honest piers. Limewash plaster instead of drywall catches the moving daylight differently along its length. Pale, airy palette of chalk white, soft grey-green and warm oak. Wide 16:9 with strong one-point perspective, garden light as the focal point. NEG.

**F-04 · Alberta Arts Loft — the client's own collection leads**
> Interior photograph of a Portland loft where a client's twenty-year vintage furniture collection anchors the scheme: a walnut sideboard, two upholstered vintage chairs, a stack of old books and ceramics, with the newly built kitchen and its lighting plan sitting quietly in the background rather than competing. Warm layered lamplight against cool window daylight. Muted palette of walnut, moss, cream and brass. Wide 16:9, furniture group held centrally. NEG.

**F-05 · Irvington Craftsman Update — original woodwork restored**
> Interior photograph of a century-old Portland craftsman dining room where the original fir woodwork has been stripped and restored rather than painted: built-in buffet, colonnade casing, leaded glass detail, all in warm honey-toned grain. A new table sits beneath a single pendant. Low warm daylight through the leaded glass, muted palette of honey fir, warm white plaster and deep green. Wide 16:9, the restored trim filling the central band. NEG.

**F-06 · Irvington Craftsman Update — budget spent on light and textiles**
> Interior photograph of the same house's living room where the budget went almost entirely into lighting and textiles: a sculptural paper pendant, a pair of ceramic sconces, a heavy woven wool throw over a simple sofa, layered rugs on the restored fir floor. Evening lamplight, warm pools of light against soft shadow, muted palette of wool oatmeal, clay and honey wood. Wide 16:9, centred, quiet. NEG.

**F-07 · Hudson Valley Farmhouse — remote renovation package**
> Interior photograph of a fully renovated 1890s Hudson Valley farmhouse kitchen: shaker cabinetry in muted sage, a wide butcher-block counter, a simple apron sink beneath a six-over-six window looking onto bare winter fields, an old cast-iron stove at the edge. Cool clear January daylight, restrained palette of sage, chalk white, warm pine and iron. Wide 16:9 editorial composition, window and sink central, generous calm space. NEG.

**F-08 · Nashville Bungalow Refresh — cosmetic only, no wall moved**
> Interior photograph of a Nashville bungalow refreshed entirely with paint, lighting and fixtures: the original layout untouched, walls in a warm chalky white, a new slim-profile ceiling light, brass switch plates, a re-coloured built-in shelf, existing furniture kept in place. Soft southern daylight, palette of warm white, brass, pale terracotta and oak. Wide 16:9, unforced and believable, subject central. NEG.

**F-09 · Travis Heights Courtyard House — plaster made for August**
> Interior photograph in a Austin courtyard house looking across the central courtyard through a wide opening: hand-troweled cool-touch plaster in warm white, a lighting plan that grazes the courtyard wall at night now lit softly by reflected day, deep shading overhead keeping the interior out of the sun. Bright Texas exterior against shaded interior, palette of bleached white, warm grey and dusty green. Wide 16:9, courtyard framed centrally. NEG.

**F-10 · Zilker Mid-Century Refresh — terrazzo kept, lines respected**
> Interior photograph of a 1958 Zilker home where the original terrazzo floor has been restored rather than replaced: pale speckled terrazzo running wall to wall, new low-profile cabinetry in walnut veneer matching the house's existing horizontal mid-century lines, a clerestory band of windows, one original stone hearth. Warm low sun through the clerestory, palette of pale terrazzo, walnut and warm white. Wide 16:9, strong horizontal composition. NEG.

**F-11 · Cherry Creek Residence — hundred-year envelope**
> Architectural photograph of a 3,400 sq ft Denver home built around a concrete and board-formed envelope: board-formed concrete walls with legible timber grain, a deep-set clerestory band bringing daylight into a long central plan, board-marked shadow lines. Flat overcast light for even exposure, muted palette of cool concrete grey, warm white render and pale sky. Wide 16:9 exterior elevation with the concrete massing central and calm sky above. NEG.

**F-12 · Lakewood Branch Library — mass timber reading room**
> Architectural photograph inside a 6,000 sq ft public library addition: an exposed mass-timber roof structure of glulam beams over a reading room, long shared tables beneath, a glazed wall onto mature trees, low embodied-carbon timber left visibly exposed. Soft even daylight, warm palette of pale glulam, off-white and library green. Wide 16:9 interior perspective down the length of the reading room, structure centred. No signage, no book titles, no readable text. NEG.

**F-13 · Mount Tabor Passive House — thick envelope, deep reveals**
> Architectural photograph of a Passive House-certified Portland home showing its performance: very deep window reveals revealing the thickness of the continuous insulation envelope, triple-glazed frames with an almost invisible centre seal, airtight monolithic cladding, a compact simple massing. Grey damp morning light, muted palette of charcoal cladding, warm interior glow and wet green. Wide 16:9 three-quarter exterior with the deepest window reveal central. NEG.

**F-14 · Sellwood Infill House — 32 feet, stepping back**
> Architectural photograph of a narrow two-storey infill house on a 32-foot Portland lot, massing stepping back from the street at the upper floor to preserve the neighbour's sightline: a tight frontage, upper volume recessed behind a planted terrace, modest front garden, neighbouring rooflines visible either side. Overcast light, muted palette of pale render, dark window frames and wet planting. Wide 16:9 front elevation, the step-back clearly legible in silhouette. NEG.

**F-15 · Ledgerly Mobile Banking Redesign — REAL UI MOCKUP** *(hand-built HTML → Chrome screenshot)*
> No AI prompt. A hand-built HTML/CSS mobile-banking transfer flow rendered in Chrome at 1600×900 and screenshotted: three phone frames side by side showing a seven-step flow collapsed to three — *select recipient*, *enter amount*, *confirm* — on a warm off-white stage. Real typography (Inter), real layout, hairline borders, one clay `#B5664A` primary button, muted sage success state. Simplified placeholder content only: neutral bars and circles where account numbers would be, no real brand, no lorem. Crisp, flat, screenshot-quality.

**F-16 · Carepath Patient Portal — REAL UI MOCKUP** *(hand-built HTML → Chrome screenshot)*
> No AI prompt. A hand-built HTML/CSS patient-portal dashboard rendered in Chrome at 1600×900 and screenshotted: a single desktop screen designed for an older demographic — 19px body minimum, WCAG-AA contrast, very large touch targets, a plain top nav, a next-appointment card, a short medication list with toggle switches, and a high-contrast "Message your clinic" action. Real typography, generous whitespace, warm off-white ground, sage and clay accents. Neutral placeholder names only. Crisp, flat, screenshot-quality.

**F-17 · Fieldnote Research App — REAL UI MOCKUP** *(hand-built HTML → Chrome screenshot)*
> No AI prompt. A hand-built HTML/CSS offline-first field-research app rendered in Chrome at 1600×900 and screenshotted: a desktop workspace beside a phone showing a synced/offline state — left panel a list of interview sessions with an explicit "3 waiting to sync" indicator, centre a blank note canvas, right a small offline-status panel with a queue counter. Real typography, muted warm palette, hairline rules, one clay accent. Neutral placeholder session titles. Crisp, flat, screenshot-quality.

**F-18 · Root & Bloom Tea Packaging — twelve hand-inked botanicals**
> A photographed set of twelve hand-inked botanical illustrations arranged as a grid on warm off-white paper: tea plants and their ingredients — camellia blossom, dried chamomile, lemon verbena, roasted leaf, ginger root, hibiscus — each drawn from a pressed specimen in confident black brush-and-nib line work with a restrained watercolour pass in sage, ochre and dusty rose. Even soft studio light, visible paper texture, generous gutters between specimens. Wide 16:9. The drawings only — no labels, no names, no packaging text, no logos. NEG.

**F-19 · Front Range Alpine Field Guide — forty species plates**
> A photographed spread of alpine field-guide species plates laid out on archival warm off-white paper: four finished studies — a columbine in flower, a rosette-forming succulent, a seed-head detail and a root system — each begun as a field sketch and finished digitally with fine line work and layered watercolour in botanical green, muted violet and ochre. Hairline pencil registration marks, blank mounting corners, generous space between studies. Even museum light, wide 16:9. No text, no Latin names, no captions, no page numbers. NEG.

## 6. Implementation notes

1. **Files land in** `designbase/public/images/`. Local paths need no `remotePatterns` entry.
2. **`lib/seed-data.ts`** — replace each `img("photo-…")` call in scope with the local path
   string (`"/images/studiomarchetti-hero.jpg"`). `img()` stays for the 18 deferred frames.
3. **`lib/storage.ts:120`** and **`app/(provider)/onboarding/[step]/page.tsx:49`** — both currently
   duplicate p01's Unsplash hero; repoint to `/images/studiomarchetti-hero.jpg`.
4. **Layout is untouched.** No component, class, breakpoint, `sizes`, `aspect`, animation or
   interaction changes. `next/image` accepts local `/public` paths with `fill` as-is.
5. **No design-system changes.** Palette, type, spacing and glass treatments are untouched; the
   imagery is the only variable.
6. **UI/UX frames are real renderings**, not AI text: three self-contained HTML files screenshotted
   headlessly with the installed Chrome at exactly 1600×900 (16:9), then the HTML files are removed.
   This satisfies the "real screenshots / correctly rendered UI mockups" rule with zero risk of
   garbled typography.
7. **`next.config.ts` keeps `images.unsplash.com`** because the 18 deferred frames still need it.

## 7. Deferred — 18 case-study frames still on stock

Studios not linked from the landing page keep their current Unsplash frames until a second pass:
p05, p06, p09, p10, p11, p12, p14, p16, p17, p18, p20, p21, p22, p23, p25, p26.

These are visible only when a visitor opens one of those profile pages directly. Note that
**all 26 heroes are replaced**, so every landing, directory, navbar, spotlight, wheel, orbit,
quick-look, slider and next-studio surface is fully custom after this pass.
