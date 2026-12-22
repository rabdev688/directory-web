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

## Role switcher

A small utility control is pinned to the bottom-left corner of every page (never part of the product chrome). It lets you jump between the four demo roles without real authentication:

- **Visitor** — browses the public directory.
- **Customer** (Jordan Pierce) — same as visitor, for enquiry-flow context.
- **Provider** (Reyes Performance Coaching) — has a profile in `pending` status; visit `/dashboard` to see it, or `/onboarding/1` to edit it.
- **Staff / Admin** — visit `/admin` to review the pending queue (approve, reject, or request changes).

## Resetting seed data

Data lives under the `fitconnect:*` keys in `localStorage`. To reset to the original seed set, open the browser console and run:

```js
localStorage.removeItem("fitconnect:profiles");
localStorage.removeItem("fitconnect:enquiries");
localStorage.removeItem("fitconnect:users");
location.reload();
```

## Simulating an error state

`lib/storage.ts` exposes `setSimulateErrors(true)` — call it from the console to make every storage call reject, to exercise the error/retry UI, then `setSimulateErrors(false)` to restore normal behavior.
