# PetConnect

A warm, friendly directory of pet-care providers — vets, groomers, boarders, trainers, walkers, sitters, photographers, transporters, stores, rescues, nutritionists, breeders and pet-friendly venues. Built per `../specs/MASTER.md`, `../specs/PETCONNECT.md` and `PetConnect_Developer_Specification.docx`.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, `react-hook-form` + `zod` for forms, `framer-motion` for motion, `lucide-react` for icons. No backend — all data lives in `localStorage` behind a typed adapter (`lib/storage.ts`), seeded from `lib/seed-data.ts` on first load. The developer spec describes a relational database and server-side auth; this build keeps the repo's localStorage architecture (per `MASTER.md`) and covers the same workflows, roles, pages and safeguards on the client.

Tailwind v4 defines the theme in CSS (`app/globals.css`'s `@theme` block) rather than a separate `tailwind.config.ts`.

## Running it

```
npm install
npm run dev
```

Then open http://localhost:3000. The app includes a web manifest (`/manifest.webmanifest`) so it can be installed as a standalone PWA.

## What's included

- **34 seeded providers** across all 12 care categories, with 10 seeded enquiries across every enquiry status.
- **Public pages:** landing, `/directory` (search, category, species, location, care setting, price, credentials, confirmed emergency care, sort; mobile filter bottom sheet), `/profile/[slug]` (full profile with trust strip, services, hours, facilities, species, pricing, photos, credentials, enquiry form), `/about`, `/contact`, `/faq`, `/privacy`, `/terms`.
- **Accounts:** `/register` (pet owner or provider), `/signin`. Passwords are stored as salted SHA-256 hashes in the browser. Seeded demo accounts use the password `demo1234`.
- **Provider area:** `/onboarding/[step]` (7-step builder with paw-print progress and draft saving), `/dashboard` (status and reviewer notes, completion indicator, enquiries with privacy rules, notifications, account settings and password change).
- **Pet owner area:** `/account` (overview, favourites, enquiry history, notifications, account settings).
- **Staff area:** `/admin` — overview stats, review queue with full profile preview (approve / request changes / reject with provider message + internal note), enquiry manager (status, assignment, contact sharing, internal notes), providers (feature / suspend / restore), platform (category toggles, editable email templates, contact messages), users (suspend / reactivate) and activity log.
- **Safeguards:** honeypot field, duplicate-submission guard (10 minutes), rate limit (5 enquiries per email per hour), zod validation on the storage write path, notifications deduplicated per status change, audit logging for staff actions, emergency badges only when provider-confirmed, extra safeguarding flag for rescue listings.

## Role switcher ("Viewing as")

A small utility control is pinned to the bottom-left corner of every page. It switches the current user without a password:

- **Visitor** — browses the public directory.
- **Pet Owner** (Jamie Alcott) — saved favourites and enquiry history.
- **Provider** (Happy Tails Home Daycare, pending) — profile in review; also **Second Leash Dog Walking Co.** (published) for a live provider view.
- **Care Team** (admin) — review queue and admin tools.
- Any new accounts you register also appear in this list.

## Resetting seed data

Data lives under the `petconnect:*` keys in `localStorage`. The seed data bumps to version 2 automatically on first load. To reset from the console:

```js
Object.keys(localStorage).filter((k) => k.startsWith("petconnect:")).forEach((k) => localStorage.removeItem(k));
location.reload();
```

## Simulating an error state

`lib/storage.ts` exposes `setSimulateErrors(true)` from the console to make every storage call reject, to exercise the error/retry UI, then `setSimulateErrors(false)` to restore normal behavior.
