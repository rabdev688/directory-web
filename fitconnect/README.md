# FitConnect

A fitness & wellness professional directory — personal trainers, coaches, gyms, and studios. Built per `../specs/MASTER.md` and `../specs/FITCONNECT.md`.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, `react-hook-form` + `zod` for forms, `framer-motion` for motion, `lucide-react` for icons. No backend — all data lives in `localStorage` behind a typed adapter (`lib/storage.ts`), seeded from `lib/seed-data.ts` on first load.

> Tailwind v4 defines the theme in CSS (`app/globals.css`'s `@theme` block) rather than a separate `tailwind.config.ts` — this is the framework's current idiomatic approach, but it serves the same purpose MASTER.md describes: every color, font, radius and spacing value is centralized there, never hardcoded in a component.

## Running it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Signing in / switching accounts

There's no real backend yet, so `/sign-in` lists the available accounts to continue as instead of a password form:

- **Guest** — browses the public directory with no account.
- **Customer** (Jordan Pierce) — searches the directory and submits enquiries.
- **Provider** (Reyes Performance Coaching) — has a profile in `pending` status; visit `/dashboard` to see it, or `/onboarding/1` to edit it.
- **Staff** — visit `/admin` to review the pending queue (approve, reject, or request changes).

The account menu in the top-right of the nav lets you switch accounts or sign out at any time.

## Resetting seed data

Data lives under the `fitconnect:*` keys in `localStorage`. To reset to the original seed set, open the browser console and run:

```js
localStorage.removeItem("fitconnect:profiles");
localStorage.removeItem("fitconnect:enquiries");
localStorage.removeItem("fitconnect:users");
location.reload();
```

## Exercising the error state

`lib/storage.ts` exposes `setSimulateErrors(true)` — call it from the console to make every storage call reject, to exercise the error/retry UI, then `setSimulateErrors(false)` to restore normal behavior.
