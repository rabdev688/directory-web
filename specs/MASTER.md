# MASTER.md — Directory Websites: Shared Build Rules

This document defines the rules, architecture, and quality bar that apply to **all six** projects in the Directory Websites program:

- FitConnect (`FITCONNECT.md`)
- DesignBase (`DESIGNBASE.md`)
- CreatorBase (`CREATORBASE.md`)
- PetConnect (`PETCONNECT.md`)
- EventBase (`EVENTBASE.md`)
- WedConnect (`WEDCONNECT.md`)

Any coding agent building one of these six projects **must read this file first**, then the matching per-project spec. This file is the contract that keeps all six projects structurally consistent while the per-project files make them visually and tonally unrelated to each other. Where the two conflict, the per-project file wins on anything visual/thematic; this file wins on anything architectural/structural.

---

## 1. Tech Stack

Use the same stack for all six projects, so the pattern is portable and an agent builds all six the same way:

- **Framework:** Next.js 14+ (App Router), TypeScript strict mode.
- **Styling:** Tailwind CSS, configured per-project with a custom theme (colors, fonts, radii, shadows defined in `tailwind.config.ts` — never hardcode hex values in components).
- **Components:** Build a local `components/ui` primitive layer per project (Button, Card, Input, Select, Badge, Modal, Tabs, Toast, Skeleton, EmptyState). Do not import a generic UI kit (shadcn/mui/chakra) wholesale and leave it unstyled — if you scaffold from shadcn, re-skin every primitive per the project's design brief. The goal is that no two projects' buttons, cards, or inputs look alike.
- **State / data:** No real backend required. Use `localStorage` as the persistence layer, wrapped behind a small typed data-access module (see §3). A lightweight backend (e.g. a single Next.js route handler + SQLite/JSON file) is acceptable only if the project explicitly benefits from server-side search/filter at scale — localStorage is the default and preferred choice.
- **Forms:** `react-hook-form` + `zod` for the multi-step profile builder and enquiry form.
- **Icons:** `lucide-react` as the base icon set, but per-project icon usage (weight, size, which icons) should follow that project's tone — do not let every project end up with the same icon rhythm.
- **Animation:** `framer-motion` for micro-interactions (allowed and expected — see §5). Use restraint: motion should feel native to each project's tone (e.g. snappy/bold for FitConnect vs. slow/elegant for WedConnect), not identical easing curves everywhere.
- **Images:** Use `next/image`. Source real-feeling imagery from Unsplash/Pexels-style placeholder services (e.g. `picsum.photos`, `images.unsplash.com` source URLs scoped to relevant queries) or generated illustration — never gray boxes with "image" text, and never obviously-fake stock-photo-of-a-stock-photo vibes.

## 2. Shared Architecture (conceptual pattern, not shared visuals)

All six projects implement the **same underlying workflow** and **same page types**, because they all model a directory/marketplace with roles: **Visitor → Customer/Buyer, Provider, Staff/Admin**.

### 2.1 Roles

- **Visitor** — unauthenticated, browses landing + directory + public profiles.
- **Customer/Buyer** — authenticated, searches/filters, views profiles, submits enquiries, tracks their own enquiries.
- **Provider** — authenticated, builds a multi-step profile (draft → pending → published/rejected/changes-requested), manages their own dashboard, sees incoming enquiries.
- **Staff/Admin** — authenticated, reviews pending profiles (approve/reject/request changes), sees platform-wide enquiry and provider stats.

### 2.2 Workflow (identical across all six)

1. Provider registers and signs in.
2. Provider completes a multi-step profile builder. Each step saves as a draft (`status: "draft"`).
3. Provider submits the profile → `status: "pending"`.
4. Staff reviews the pending queue → approve (`status: "published"`), reject (`status: "rejected"`, with reason), or request changes (`status: "changes_requested"`, with reviewer notes, which routes the provider back into the builder).
5. Published profiles appear in the public searchable directory.
6. Customer searches/filters the directory, opens a profile detail page.
7. Customer submits an enquiry (contact form) against that profile.
8. The enquiry appears in both the Provider's dashboard (as a lead) and the Staff dashboard (as a tracked interaction), with status (`new → contacted → closed`, or similar per-project terms).

### 2.3 Shared page types

Every project implements these seven page types. Names, routes, and visual treatment are project-specific; the page's *job* is not:

| Page type | Route convention | Job |
|---|---|---|
| Landing | `/` | Hero, value prop, category tiles, featured/published profiles, social proof |
| Directory listing | `/directory` or `/[category]` | Searchable, filterable grid/list of published profiles |
| Profile detail | `/profile/[slug]` or `/[entity]/[slug]` | Full public profile: all published fields, enquiry CTA |
| Profile builder (multi-step) | `/provider/onboarding/[step]` or `/dashboard/profile/edit` | Multi-step form, draft autosave, submit for review |
| Enquiry / contact form | Embedded in profile detail, or `/profile/[slug]/enquire` | Customer → provider contact, validated, stored |
| Provider dashboard | `/dashboard` (provider role) | Profile status, leads/enquiries, edit profile, analytics stub |
| Staff/Admin dashboard | `/admin` | Pending review queue, approve/reject/request-changes actions, enquiry oversight, basic platform stats |

### 2.4 Routing conventions

- Use route groups to separate concerns: `(public)` for landing/directory/profile, `(provider)` for the provider dashboard, `(admin)` for staff.
- Protect `(provider)` and `(admin)` routes with a simple client-side role gate reading the mock "current user" from the data layer (no real auth provider needed — see §3.3). Do not skip the gate "because there's no real backend" — the gate itself is part of what makes this feel production-grade.
- Use slugs for profiles (`/profile/jane-doe-studio`), not raw IDs, generated at creation time from the display name + a short hash for uniqueness.

### 2.5 Mock-data-via-localStorage pattern

Every project ships with:

1. **A typed data model** (`lib/types.ts`): `Provider`, `Profile` (with a `status` union), `Enquiry`, `User` (role-tagged), plus project-specific entity fields from the per-project spec.
2. **A seed dataset** (`lib/seed-data.ts`): realistic, hand-written seed content (see §4.1 on volume and quality) — never `lorem ipsum`, never "Provider 1", "Provider 2".
3. **A storage adapter** (`lib/storage.ts`): a thin, typed wrapper around `localStorage` (`getProviders()`, `saveProfile()`, `createEnquiry()`, etc.) that:
   - Seeds `localStorage` from `seed-data.ts` on first load if empty.
   - Exposes CRUD-like functions consumed by hooks/components — **components never call `localStorage` directly**.
   - Simulates realistic async latency (150–500ms) via `await new Promise(r => setTimeout(r, …))` inside adapter functions, so loading states are real and exercised, not skipped.
4. **A "current user" switcher** for demoing roles without real auth: a small dev-only role switcher (e.g. a floating control, clearly styled as a utility, not a real app feature) that sets `currentUser` in `localStorage` to a visitor/customer/provider/admin fixture. This is the only piece of "obviously a demo" UI permitted, and it must be visually distinct from the product chrome (e.g. tucked into a corner utility bar), never branded as "Project X of 6" or similar.

Every project follows this exact pattern (types → seed → adapter → UI), so an agent that has built one of the six can build the next from the same checklist — only the entity fields, seed content, and all visual treatment change.

## 3. What "production-grade, not demo" means — concretely

This is the most important section. A reviewing agent should use this as a checklist against the finished build.

1. **Seeded content volume:** Each directory must ship with **no fewer than 24 published provider profiles**, with realistic names, bios (3–5 sentences, specific and niche-appropriate, not generic), real-feeling pricing/credentials/fields per the project's field set, and at least 4–6 enquiries already seeded across different profiles and statuses so dashboards never look empty by default.
2. **No lorem-ipsum-looking placeholders anywhere.** All copy — bios, testimonials, microcopy, button labels, empty states, error states — must be hand-written and specific to the niche. A reviewer should not be able to tell this was AI-scaffolded from the text alone.
3. **Polished empty, loading, and error states** for every data-dependent view:
   - Empty: e.g. "no results for these filters" must have a relevant illustration/icon, a clear message, and a recovery action (clear filters), styled per the project's theme — not a bare "No data."
   - Loading: skeleton screens that match the real layout's shape (card skeletons for grids, line skeletons for text), not spinners dropped in the middle of the page.
   - Error: a simulated failure path (e.g. a dev toggle or deliberately-triggerable error in the storage adapter) with a styled error state and retry action.
4. **Responsive across breakpoints:** mobile (375px), tablet (768px), desktop (1280px+) with genuinely different layouts where appropriate (e.g. filters collapse into a drawer/sheet on mobile, not just a squeezed sidebar).
5. **Accessible:** semantic HTML, labeled form fields, visible focus states, sufficient color contrast (4.5:1 body text minimum — verify against each project's specific palette, which may need adjusted tints for compliance), keyboard-navigable nav/filters/modals, `alt` text on all imagery.
6. **Realistic micro-interactions:** hover/focus/active states on every interactive element, animated transitions on route/tab/step changes, optimistic UI on form submission (e.g. enquiry sent → immediate confirmation state, not a hard reload), toast/snackbar feedback on state-changing actions (approve, reject, submit).
7. **No "demo" branding anywhere in the shipped UI:** no "Project 1 of 6," no "Demo App," no placeholder favicon, no default Next.js/Vercel branding left in. Each project gets its own name, logo treatment (can be typographic), and favicon consistent with its own brief.
8. **Internal consistency:** spacing scale, type scale, and component variants defined once (in Tailwind config / a tokens file) and used everywhere — no one-off magic numbers scattered through components.

## 4. Coding & quality standards

- TypeScript strict mode, no `any` except at narrowly justified boundaries (and never in the data model).
- Component files stay focused: one component's logic/markup per file; extract a sub-component once a file exceeds ~150–200 lines of JSX.
- Co-locate project-specific types/seed-data/storage adapter under `lib/`; shared UI primitives under `components/ui/`; page-specific composed components under `components/[feature]/`.
- Every list/grid of profiles must handle: loading, empty, error, and populated states — no exceptions.
- Form validation via `zod` schemas shared between client validation and the storage adapter's write path (so "bad data" cannot enter `localStorage` even if a UI check is bypassed).
- Use `next/navigation` App Router conventions correctly (server components by default, `"use client"` only where interactivity/localStorage access requires it).
- Lint clean (ESLint + Tailwind plugin for class sorting); no console errors/warnings in normal use.
- Write a short `README.md` per project covering: what it is, how to run it, the role-switcher utility, and the seed data reset mechanism.

## 5. The hard rule: zero shared visual DNA

Despite sharing the exact architecture above, **the six projects must look and feel like they were built by six different design studios for six unrelated clients.** A person flipping between them should never notice the shared skeleton. Concretely, no two projects may share:

- The same color palette, or even palettes in the same family (see each per-project spec's exact hex values).
- The same font pairing.
- The same card shape/radius/shadow treatment.
- The same grid rhythm or spacing scale "feel" (tight & dense vs. airy & generous must visibly differ project to project).
- The same navigation chrome pattern (e.g. don't let every project default to "logo left, horizontal nav, CTA button right" — vary structure: sidebar nav, mega-menu, minimal top bar, etc., per each project's brief).
- The same icon style or illustration style.
- The same motion language (timing/easing should feel distinct: snappy vs. slow vs. bouncy).

Each per-project `.md` file is the binding design brief for achieving this. If a coding agent is ever in doubt about a visual decision, it should default to **more distinct**, not less — convergence toward a generic "clean SaaS" look across all six is the single biggest failure mode for this program and should be actively resisted.

## 6. Reading order for an agent building one project

1. Read this file (`MASTER.md`) in full.
2. Read the one matching per-project file (e.g. `FITCONNECT.md`).
3. Scaffold `lib/types.ts`, `lib/seed-data.ts`, `lib/storage.ts` per §2.5, using the field set from the per-project file.
4. Configure `tailwind.config.ts` from the per-project palette/type/spacing spec before writing any component.
5. Build `components/ui/*` primitives styled to the per-project brief.
6. Build the seven page types from §2.3, applying the per-project's layout/component notes to each.
7. Pass the full checklist in §3 before considering the project done.
