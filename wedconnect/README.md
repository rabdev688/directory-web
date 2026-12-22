# WedConnect

An elegant, editorial directory of wedding vendors — venues, photography, planning, beauty & makeup, florals, and entertainment. Built per `../specs/MASTER.md` and `../specs/WEDCONNECT.md`.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, `react-hook-form` + `zod` for the enquiry form, `lucide-react` for icons, Cormorant Garamond + Lato via `next/font/google`. No backend — all data lives in `localStorage` behind a typed adapter (`lib/storage.ts`), seeded from `lib/seed-data.ts` on first load.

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
- **Couple** (Harper & Jules Okonkwo-Reyes) — same browsing access, for the enquiry-flow context.
- **Vendor** (Lantern & Lace Events) — has a profile in `pending` status; visit `/dashboard` to see it, or `/onboarding/1` to edit it.
- **Review Team** (admin) — visit `/admin` to review the pending queue.

## Resetting seed data

Data lives under the `wedconnect:*` keys in `localStorage`. To reset:

```js
localStorage.removeItem("wedconnect:profiles");
localStorage.removeItem("wedconnect:enquiries");
localStorage.removeItem("wedconnect:users");
location.reload();
```

## Simulating an error state

`lib/storage.ts` exposes `setSimulateErrors(true)` from the console to make every storage call reject, to exercise the error/retry UI, then `setSimulateErrors(false)` to restore normal behavior.
