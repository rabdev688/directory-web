# Directory Websites

Six independent, production-feel directory/marketplace apps, each covering a different niche. All six follow one shared architecture and content model ([`specs/MASTER.md`](specs/MASTER.md)) — roles, page types, data shape — but are deliberately styled with zero shared visual DNA: no two look or feel alike.

## The six apps

| App | Niche | Spec | Run it |
|---|---|---|---|
| [`fitconnect/`](fitconnect) | Fitness & wellness provider directory | [FITCONNECT.md](specs/FITCONNECT.md) | `cd fitconnect && npm run dev` |
| [`designbase/`](designbase) | Creative / design studio directory | [DESIGNBASE.md](specs/DESIGNBASE.md) | `cd designbase && npm run dev` |
| [`creatorbase/`](creatorbase) | Creator & influencer sourcing for brands | [CREATORBASE.md](specs/CREATORBASE.md) | `cd creatorbase && npm run dev` |
| [`petconnect/`](petconnect) | Pet care & services directory | [PETCONNECT.md](specs/PETCONNECT.md) | `cd petconnect && npm run dev` |
| [`eventbase/`](eventbase) | Event services/supplier directory (B2B) | [EVENTBASE.md](specs/EVENTBASE.md) | `cd eventbase && npm run dev` |
| [`wedconnect/`](wedconnect) | Wedding vendor directory | [WEDCONNECT.md](specs/WEDCONNECT.md) | `cd wedconnect && npm run dev` |

Each `npm run dev` starts on port 3000 (or the next free port if that's taken).

## Shared pattern

Every app is a standalone Next.js (App Router) + TypeScript + Tailwind CSS v4 project with no real backend: data lives in `localStorage`, seeded on first load from each app's `lib/seed-data.ts`. A **role switcher** pinned to the bottom-left corner of every page lets you demo the four roles without logging in or out — visitor, customer/provider-facing user, provider, and admin — each with its own routes and gated pages (directory & profile browsing, an enquiry/quote form, a provider dashboard and onboarding builder, and an admin review queue). See [`specs/MASTER.md`](specs/MASTER.md) for the full rules all six apps follow.
"# directory-web" 
