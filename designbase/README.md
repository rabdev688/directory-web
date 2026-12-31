# DesignBase

A creative/design studio directory — interior designers, architects, UI/UX designers, and illustrators. Built per `../specs/MASTER.md` and `../specs/DESIGNBASE.md`.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, `react-hook-form` + `zod` for forms, `framer-motion` for motion, `lucide-react` for icons. No backend — all data lives in `localStorage` behind a typed adapter (`lib/storage.ts`), seeded from `lib/seed-data.ts` on first load.

> Tailwind v4 defines the theme in CSS (`app/globals.css`'s `@theme` block) rather than a separate `tailwind.config.ts` — the framework's current idiomatic approach, but it serves the same purpose MASTER.md describes: colors, fonts and spacing are centralized there, never hardcoded in a component.

## Docs

- **[DESIGN-GUIDE.md](./DESIGN-GUIDE.md)** — user-facing guide: login credentials, every page, and how the design, theme, type and motion come together

## Running it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Role switcher

A small utility control is pinned to the bottom-left corner of every page. It lets you switch between the four demo roles without real authentication:

- **Visitor** — browses the public directory.
- **Customer** (Priya Nandakumar) — same as visitor, for enquiry-flow context.
- **Provider** (Harlow & Finch Studio) — has a profile in `pending` status; visit `/dashboard` to see it, or `/onboarding/1` to edit it.
- **Editorial Review** (admin) — visit `/admin` to review the pending queue.

## Resetting seed data

Data lives under the `designbase:*` keys in `localStorage`. To reset:

```js
localStorage.removeItem("designbase:profiles");
localStorage.removeItem("designbase:enquiries");
localStorage.removeItem("designbase:users");
location.reload();
```

## Simulating an error state

`lib/storage.ts` exposes `setSimulateErrors(true)` from the console to make every storage call reject, to exercise the error/retry UI, then `setSimulateErrors(false)` to restore normal behavior.
