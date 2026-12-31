# EventBase — Design Guide

The visual direction is **"Lumière"**: a sunlit editorial gallery in warm ivory, taupe and espresso, lit by photographs of the rooms and tables themselves. It is documented here so new screens stay consistent.

## 1. Idea

EventBase should feel like a beautifully printed magazine you can browse: calm, spacious, confident enough to leave things out. Warm paper carries the page, a full-bleed photograph does the talking, and a single espresso-black pill tells you where to go next.

- **90/10 palette.** Warm ivory and taupe carry almost every surface; espresso ink and burnished bronze appear only where a decision, number or cue lives.
- **Photography is the colour.** Imagery sits in generous rounded frames; everything around it stays quiet so the rooms, plates and crews read clearly.
- **One signal action.** The espresso pill (deep ink with ivory text) marks the primary action, active filter and live accent — never decoration.
- **Tactile, weighted motion.** Spring physicality (feature stages, accordion galleries, sticky stacks, hover previews) explains hierarchy; nothing loops for show.

## 2. Tokens (`app/globals.css`)

| Token | Value | Use |
| --- | --- | --- |
| `canvas` / `canvas-deep` | `#f3eee5` / `#e8e0d2` | Page background and deeper paper bands |
| `surface` / `surface-2` / `surface-3` | `#fbf8f2` / `#efe8dc` / `#e3d8c7` | Cards, floating panels and quiet fills |
| `ink` / `ink-dim` / `ink-mute` | `#1e1914` / `#5c5145` / `#8c7f6f` | Primary, secondary and muted text on light paper |
| `line` / `line-strong` | `#ded4c4` / `#cfc2ae` | Hairline dividers, field borders, image frames |
| `signal` / `signal-bright` | `#241d16` / `#3b2f24` | Espresso pill: primary actions and active states |
| `signal-deep` / `bronze` / `bronze-soft` | `#8a5a2b` / `#a9773f` / `#c9a878` | Small accent text, eyebrows, rules and highlights |
| `signal-ink` | `#f8f3ea` | Text sitting on an espresso fill |
| `taupe` / `taupe-deep` | `#c9baa4` / `#b3a188` | Atmospheric washes in hero, menu and surfaces |
| `success` / `warning` / `danger` / `danger-deep` / `info` | `#3e7a55` / `#966a20` / `#a6432f` / `#8b3423` / `#3f6288` | Badges, alerts, validation and review states |

Legacy token names (`midnight`, `slate`, `champagne`, `porcelain`, `pearl`, `mist`, `bone`, `paper`, `graphite`, …) are remapped onto the warm palette so every route inherits the direction without rewrites. Avoid literal `white/[…]` and dark-only classes; on photo overlays use ivory (`#f8f3ea`) or `text-signal-ink`.

Utility classes (`.wrap` max 1320px, `.section`, `.eyebrow`, `.mono`, `.meta`, `.tabular`, `.link-underline`, `.no-scrollbar`, `.text-balance`, `.text-pretty`) plus the Lumière surfaces:

- **Atmosphere** — `.hero-panel` (taupe-grained cream panel used on profile, project and auth panels), `.hero-grain` (fine film grain laid over the hero photograph), `.menu-surface` (grain + radial taupe wash for the full-screen menu), `.espresso-surface` (the one deep espresso block for the supplier invitation band), body grain + fixed radial lights.
- **Surfaces** — `.panel` (soft ivory card with layered shadow), `.bevel`, `.bevel-soft`, `.veil` (translucent cream glass), `.veil-strong` (opaque cream popover for dropdowns and dialogs), `.champagne-rule`.
- **Actions** — `.pill-primary` (espresso pill, hover lift, active press), `.pill-outline` (hairline pill with cream hover fill). Keep them `inline-flex`; never pair with `hidden` since these are unlayered.
- **Fields & media** — `.field` (cream input with bronze focus ring), `.media-frame` (rounded image window with slow zoom on group hover).

## 3. Type

- **Section eyebrows** — short `.eyebrow` labels, optionally numbered with a middle dot (`01 · Occasions`, `02 · Featured`); never prefixed with a dash or hairline rule. Plain eyebrows (`In their words`, `The planner's path`, `For suppliers`) carry no decoration.
- **Cormorant Garamond** (`font-display`, variable 300–700 + true italic) — display headlines, card titles and big numerals. Light leading (`0.8–1.0`), gentle negative tracking (`-0.01` to `-0.025em`); weight 500 for hero and card titles, 400–500 for section headlines, italic as the one editorial accent (e.g. the hero's "the occasion.").
- **Satoshi** (`font-sans`) — interface, body copy, buttons, forms. Base 15px, 1.6 line height; body copy sits at 13.5–14px with relaxed leading.
- **JetBrains Mono** (`font-mono`) — sparse eyebrows, labels, indices and tabular metadata (9.5–11px, uppercase, wide tracking).
- Numbers (prices, ratings, counts, dates) always use `.tabular`.

Headline pattern: a short declarative sentence in Cormorant on two lines, centred; the second line can be italic as the one editorial accent (the hero's "The art of" / "the occasion."). Italic is reserved for that accent and pull quotes; no gradient text.

## 4. Surfaces and imagery

- **Background:** canvas with a fixed film-grain layer and three faint radial washes (taupe top-left, warm white top-right, bronze-tinted warmth at the floor) so no section reads flat.
- **Panels:** cream cards use `.panel` / `.bevel`; popovers and menus use `.veil-strong`; the single dark moment on a page is an espresso surface (`.espresso-surface`).
- **Imagery:** warm, candle-lit, event-focused photographs in rounded frames (20–28px radius). Large lead images pair with generous whitespace; small thumbnails are rounded squares.
- **Depth:** shadows are soft, directional and warm-tinted (rgba(48,36,22,…)); no glows, no neon, no heavy borders.

## 5. Components

- **Navbar** — on `/` it renders only the full-screen `MenuOverlay`, opened by the hamburger in the hero frame (`window` event `eb:open-menu`); the hero carries its own wordmark, auth links and account workspace link. Other routes keep a compact floating cream-glass pill dock (brand, primary links, search `⌘K`, and auth controls: "Log in" + espresso "Sign up" pill for guests, or an account pill with initials and a popover holding workspace links, saved suppliers and "Sign out"). No full-width top strip.
- **MenuOverlay** — full-screen `.menu-surface`: Cormorant numbered links, auth actions (Sign up / Log in, or workspace + Sign out for signed-in users), search pill, and a tall rounded photograph with caption; closes on Esc, backdrop and link click with scroll lock.
- **Auth screens** (`/login`, `/signup`) — viewport-fit framed split layout outside the public chrome, pinned to `100svh` so the whole screen fits without page scroll at desktop and mobile sizes (including validation errors): a grained `.hero-panel` form column with wordmark, concise Cormorant headline that scales with viewport height, a compact segmented Planner / Supplier toggle on signup, show/hide password, inline validation, loading and error states, and a "Prototype accounts" row on login that opens an upward popover inside the card (three seeded accounts, password `demo1234`, click to fill; closes on fill, outside click or Esc, never changes page height); a full-height editorial photograph with italic caption on the right at `lg+`. Below `700px` tall on desktop, name and email pair into two columns to keep everything on one screen; the directory footnote (`.auth-footnote`) appears only when the card is at least 780px tall. Guests are redirected to `/` or their workspace, with safe `?next=` returns; supplier signup continues to `/onboarding/1`.
- **RoleGate** — wraps private routes (`/dashboard`, `/onboarding/*` for providers; `/admin` for the review team). Signed-out users are invited to log in or create a supplier account; a signed-in user with the wrong role sees who they are signed in as and can switch account.
- **Hero** — full-viewport editorial frame (`.hero-frame`) that fits the visible screen without scrolling: full-bleed three-photograph slideshow (candlelit gala hall, vineyard table at dusk, champagne toast) with layered warm veils, `.hero-grain`, `.hero-light-drift` and an inset hairline; top bar with ivory wordmark, auth controls (Log in / Sign up or workspace pill) and hamburger; centred bronze eyebrow, two-line Cormorant headline ("The art of" in ivory, italic "the occasion." in warm ivory), one short subline, frosted-glass `HeroSearch`; bottom rail with a compact featured-supplier thumbnail link on the left and a quiet supplier count on the right; a compact glass capsule of hairline slide indicators + pause/play (centred above the rail on mobile, inline with the rail on desktop). Slides auto-advance every 7s with a 2.2s zoom-dissolve: the incoming photograph fades in on top while zooming steadily from scale 1.03 → 1.17 over 9.2s, and the outgoing photograph holds full opacity underneath until covered. No blur, no pointer parallax and no hover zoom on hero imagery. Reduced motion keeps the active photograph static, disables autoplay, and hides the pause control while keeping manual slide indicators.
  - **HeroSearch** — frosted dark-glass pill over the hero with discipline + region triggers and an ivory circular arrow submit; `.veil-strong` listboxes measure the viewport and open downward or upward with a computed `max-h` so options stay visible without page scroll; dispatches/consumes `eb:focus-search`, routes to `/directory?category=…&region=…`.
- **Occasions** — full-viewport (`100vh`, `min-height: 600px`, `overflow: hidden`) full-bleed staircase. A stage absolutely inset behind the top-left copy (eyebrow `01 · Occasions`, Cormorant "Start with the occasion." and one short subline) and the bottom footer at `z-index: 5` carries eight split blocks (Corporate conference, Wedding, Exhibition, Festival, twice each): each block is `3s × s` with `s = clamp(100px, 14% of stage width, 190px)`, a `flex: 2` photograph and a `flex: 1` colour panel (espresso, terracotta, ochre, deep green) with a 45° warm stripe that widens from 13% to 24% when active and a Cormorant label top-left. A single `requestAnimationFrame` loop writes `translate3d(x, y, 0)` and size directly to the DOM refs — no CSS keyframes, transform transitions or positions in React state — advancing `t` by `dt / 2.8` per step so neighbouring steps meet edge to edge and climb bottom-left → top-right. On stages wide or tall enough that a wrap would be visible, the staircase grows to 12/16/20/24 blocks and shifts `t` so the centre stays fixed. Hover eases the pace to 0.2; the Pause/Play pill eases it to 0; reduced motion starts paused. The block with the smallest `|p|` (nearest centre) is active and updates the footer's brief, discipline pills, metadata (`01 / 04 · 19 suppliers`), espresso "Explore {occasion}" link to `/directory?occasion=…` and Pause state only when it changes. A paper scrim keeps the footer legible over passing blocks. Below 820px the layout stacks in flow: heading first, then the stage, then the footer.
- **FeaturedSuppliers** — editorial stacked list with Cormorant names and hairline rules alongside a sticky preview panel that crossfades imagery, tagline, meta and "View profile" pill on hover/focus.
- **Categories** — horizontal accordion gallery of six tall image panels; the open panel widens with title, blurb and "Explore" pill while the others collapse to numbered vertical labels.
- **Process** — sticky stacked step cards (Set the scene / Read the room / Send one brief) with small supporting imagery, followed by the espresso supplier invitation band with checklist and ivory "List your business" pill.
- **Story** — large rounded launch photograph with caption + hairline credits beside the "One night. Five suppliers." story and a compact testimonial switcher with prev/next controls.
- **Directory** — airy header with count eyebrow, Cormorant "The directory." and right-aligned note; calm borderless filter row (search, sort, grid/list toggle, saved); category chips and collapsible "More filters" panel; lead pair of uniform large cards (wide image, caption below, floating heart, circular arrow) followed by a three-column grid. `SupplierCard` / `SupplierRow` share hover zoom, availability and quote context.
- **FilterBar** — search, sort, grid/list toggle, category chips with counts, region, occasion, advanced filters, saved-only, clear all, live result count; consumes `eb:focus-search` / `?focus=search`.
- **SidePanel** — right-hand cream drawer for quick view and admin review; slides in on spring, locks scroll, closes on Esc or backdrop.
- **Profile** — Nocturne split `ProfileHero` (cream facts panel + rounded photo with verification badges) above a two-column body: `.panel` sections for capability summary, equipment inventory, crew/capacity/quote basis, gallery-style `ProjectAlbums` (two-up cards opening a keyboard/swipe lightbox) and light `Reviews`, beside a sticky `.panel` `QuoteRequestForm` and verification card.
- **QuoteRequestForm** — structured brief on a cream panel: fields with bronze focus ring, inline validation, sending → error (values kept) → "Brief delivered / Quote request sent." receipt with numbered next steps and "Send another request", plus a toast confirmation.
- **ProjectAlbums** — case-study cards open a modal lightbox with keyboard (← → Esc), swipe, thumbnails and counter.
- **States** — skeletons while loading, `EmptyState` for no results, `ErrorState` with retry, `InboxEmptyState` for empty tables, toasts for confirmations and failures.

## 6. Motion

- Easing `--ease-stage: cubic-bezier(0.22, 1, 0.36, 1)` and `--ease-soft: cubic-bezier(0.32, 0.72, 0, 1)` for entrances; spring (`stiffness ≈ 260–320`, `damping ≈ 30–34`) for decks, accordions, drawers and hover layout shifts.
- Reveals rise 12–20px and fade once in view (`Reveal`); filtering uses layout animation so cards glide to new positions.
- Hero slideshow relies on a continuous slow zoom (the Ken Burns effect) with cross-dissolve: every photograph enters at `scale 1.03` and eases to `1.17` over 9.2s, while a 2.2s opacity fade brings the next photograph in on top of the outgoing one, so there is never a dark gap. No blur on entry, no pointer parallax, no hover zoom on the hero photographs or featured thumbnail. A 26s roaming light bloom (`hero-light-drift`) warms the top of the frame; reduced motion renders a single static photograph at `scale 1` with no autoplay or pause control. Hovers drift images 1.03–1.10 and arrows nudge; Occasions blocks are positioned by one `requestAnimationFrame` loop that writes `translate3d` directly (no CSS keyframes or transform transitions): one step every 2.8s, eased to 0.2 speed on hover and 0 when paused, with reduced motion starting paused while the active stripe and footer copy swap in the same commit. Category cards respond to weight, not bounce.
- All motion respects `prefers-reduced-motion` (via hydration-safe `useSyncExternalStore` preference hooks in `Hero` and `Occasions`, or CSS), including the global transition-duration reset.

## 7. Accessibility

- Bronze 2px focus ring on light surfaces (`:focus-visible`); every control has a visible or screen-reader label.
- Filter chips use `aria-pressed`, listboxes expose `role="listbox"`/`option` with `aria-expanded`, dialogs use `role="dialog"` + `aria-modal`, and live result counts use `aria-live`.
- Menu overlay, lightbox and side panel close on Esc and lock background scroll; the overlay focuses its close button on open.
- Text contrast: ink on canvas, ink-dim for body, ink-mute only for labels; ivory (`text-signal-ink`) on espresso fills; bronze text (`signal-deep`) only at small sizes on light paper.

## 8. Voice

Plain, concrete, planner-facing English with an editorial calm — "supplier", "rooms and crews", "quote request", "shortlist". Say what a supplier does, where, for how many, at what quote basis. No "demo", no exclamation marks, no filler. Copy blocks are short: one idea per sentence, references to capability and fit rather than production jargon.
