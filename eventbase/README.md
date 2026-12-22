# EventBase

A structured, procurement-style directory of event suppliers — venues, catering, AV & production, entertainment, rentals, and staffing. Built per `../specs/MASTER.md` and `../specs/EVENTBASE.md`.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, `react-hook-form` + `zod` for the quote request form, `lucide-react` for icons. No backend — all data lives in `localStorage` behind a typed adapter (`lib/storage.ts`), seeded from `lib/seed-data.ts` on first load.

> Tailwind v4 defines the theme in CSS (`app/globals.css`'s `@theme` block) rather than a separate `tailwind.config.ts` — the framework's current idiomatic approach, but it serves the same purpose MASTER.md describes.

## Running it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Role switcher ("Viewing as")

A small utility control is pinned to the bottom-left corner of every page:

- **Visitor** — browses the public directory.
- **Planner** (Priya Shah) — same browsing access, for the quote-request-flow context.
- **Supplier** (Spectrum Staging & Rigging) — has a capability profile in `pending` status; visit `/dashboard` to see it, or `/onboarding/1` to edit it.
- **Review Team** (admin) — visit `/admin` to review the pending queue.

## Resetting seed data

Data lives under the `eventbase:*` keys in `localStorage`. To reset:

```js
localStorage.removeItem("eventbase:profiles");
localStorage.removeItem("eventbase:enquiries");
localStorage.removeItem("eventbase:users");
location.reload();
```

## Simulating an error state

`lib/storage.ts` exposes `setSimulateErrors(true)` from the console to make every storage call reject, to exercise the error/retry UI, then `setSimulateErrors(false)` to restore normal behavior.
