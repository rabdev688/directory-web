# EventBase

A curated, editorial directory of event suppliers — venues, catering, AV & production, entertainment, rentals and staffing. Built on the architecture in `../specs/MASTER.md` and `../specs/EVENTBASE.md`, with the visual direction documented in `DESIGN-GUIDE.md` ("Lumière": warm ivory, taupe and espresso, editorial photography, restrained bronze accents and weighted motion).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** — theme tokens live in `app/globals.css` under `@theme`
- **framer-motion** for reveals, layout transitions, album lightbox and review drawer
- **react-hook-form** + **zod** for the quote request form; **zod** also validates every storage write
- **lucide-react** icons, **Cormorant Garamond**, **Satoshi** and **JetBrains Mono** local fonts (`app/fonts/`, loaded with `next/font/local`)
- No backend. All data lives in `localStorage` behind a typed adapter (`lib/storage.ts`), seeded from `lib/seed-data.ts` on first load with simulated latency.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. Production check: `npm run build`. Lint: `npm run lint`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page: viewport-fit centered hero with slow-zoom photograph slideshow and discipline + region search, full-bleed split-panel occasion staircase driven by a single requestAnimationFrame loop, featured suppliers, disciplines, process, "Anatomy of an event" |
| `/login` | Sign in with a planner, supplier or review-team account; viewport-fit screen with prototype-account popover (accepts `?next=` for return routes) |
| `/signup` | Create a planner or supplier account on a viewport-fit screen (accepts `?role=supplier` and `?next=`) |
| `/directory` | Searchable, filterable supplier directory (grid / list). URL params: `q`, `category`, `region`, `occasion`, `saved=1` |
| `/profile/[slug]` | Supplier capability sheet: capability summary, equipment inventory, crew / capacity / quote basis, past-event albums with lightbox gallery, reviews, verification, quote request form, related suppliers |
| `/dashboard` | Supplier workspace (role: Supplier): listing status, availability control, incoming quote requests with status transitions |
| `/onboarding/[step]` | Five-step capability profile builder (`1`–`5`), saves drafts and submits for review |
| `/admin` | Review team workspace (role: Review Team): queue, review drawer (approve / request changes / reject with required notes), recent quote requests |

Unknown or unpublished profile slugs show the branded not-found page.

## Accounts and access

Visitors browse freely. **Log in** and **Sign up** live in the hero, the floating dock and the full-screen menu. Accounts are local to the browser (no server): `signIn`, `signUp` and `signOut` in `lib/storage.ts` store a hashed local credential alongside each user.

`/login` and `/signup` are pinned to the visible viewport (`100svh`) and need no scrolling at desktop or phone sizes, including validation errors. Prototype accounts sit behind the **Prototype accounts** row on `/login`, which opens an upward popover inside the card (password `demo1234` for all three):

- **Planner** — `elena.rowe@northstar-events.example`. Browses, saves suppliers and sends quote requests.
- **Supplier** — `hello@spectrumstaging.example` (Spectrum Staging & Rigging). Owns one listing in `pending` status; `/dashboard` shows its state, `/onboarding/1` edits and resubmits it. Approving it from `/admin` publishes it.
- **Review team** — `team@eventbase.app`. Opens `/admin` to review the pending queue.

Signing up as a **Supplier** creates a fresh account (no listing yet) and takes you to the profile builder; signing up as a **Planner** returns you to the directory. `/dashboard` and `/onboarding/*` are wrapped in `RoleGate allow={["provider"]}`; `/admin` in `RoleGate allow={["admin"]}`. Signed-out visitors are invited to log in or create a supplier account; a signed-in user with the wrong role is offered "Use another account".

## Data and state

Storage keys (all prefixed `eventbase:`):

| Key | Contents |
| --- | --- |
| `eventbase:profiles` | 26 supplier profiles (24 published, 1 pending, 1 changes requested) |
| `eventbase:enquiries` | Seeded quote requests with 2027 event dates |
| `eventbase:users` | Seeded planner, supplier and admin users plus accounts created at signup |
| `eventbase:credentials` | Local hashed credentials keyed by user id (prototype only) |
| `eventbase:authVersion` | Seed version used to migrate old passwordless demo data |
| `eventbase:currentUser` | Signed-in user id (absent when logged out) |
| `eventbase:favorites` | Saved supplier ids for the shortlist (heart button, "Saved" filter) |
| `eventbase:simulateErrors` | `"true"` makes storage calls reject, to exercise error and retry states |

Reset from the browser console:

```js
["profiles", "enquiries", "users", "credentials", "authVersion", "currentUser", "favorites", "simulateErrors"].forEach((k) =>
  localStorage.removeItem(`eventbase:${k}`)
);
location.reload();
```

Simulate errors: run `localStorage.setItem("eventbase:simulateErrors", "true")` and reload to test error states. A failed quote request keeps every entered value; press "Try again" to resubmit.

## Validation

`lib/schemas.ts` defines `enquirySchema` (quote requests) and `profileDraftSchema` (profile drafts). Both run in the UI and again inside the storage write paths, so bad data cannot be persisted.

## Project map

```
app/
  (public)/            landing, directory, profile/[slug]
  (provider)/          dashboard, onboarding/[step]
  (admin)/             admin
  (auth)/              login, signup
  layout.tsx           fonts, metadata, ToastProvider
  globals.css          "Lumière" theme tokens, surfaces, utilities
components/
  auth/                AuthScreen (login + signup forms, prototype accounts)
  brand/               LogoMark + Wordmark
  landing/             Hero, HeroSearch, Occasions, FeaturedSuppliers, Categories, Process, Story
  directory/           SupplierCard, SupplierRow, FilterBar, categoryMeta
  profile/             ProfileHero, ProjectAlbums, Reviews
  features/            QuoteRequestForm
  layout/              Navbar (floating dock + account menu), MenuOverlay, Footer
  effects/             Reveal
  ui/                  Button, Badge, Card, Input, Select, Skeleton, EmptyState, Modal, SidePanel, Tabs, Toast
lib/
  types.ts             domain types + option constants
  schemas.ts           zod validation
  storage.ts           localStorage adapter (async, seeded, validated, local auth)
  demo-accounts.ts     prototype account list + default demo password
  seed/ + seed-data.ts seed profiles, users and enquiries
  utils.ts             formatting + helpers
  useCurrentUser.ts    signed-in user hook
  useFavorites.ts      shortlist hook (useSyncExternalStore)
public/images/         editorial photography used across the app
```

## Notes

- Supplier generated hero images are large JPGs; `next/image` serves them optimised.
- Without JavaScript the pages render their static shells only — the data layer is entirely client-side.
- Data is per browser and per device. Nothing is sent to a server.
