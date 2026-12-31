# DesignBase — Project Guide

**Live site:** https://designbase-pro.vercel.app/

DesignBase is a curated directory of design studios — interior designers, architects,
UI/UX designers and illustrators — presented as a single, cohesive visual experience.

---

## Signing in

You can browse everything without an account. To sign in, open
**https://designbase-pro.vercel.app/signin** and use one of the demo accounts below
(all share the same password):

| Who you are | Email | Password | You'll land on |
|---|---|---|---|
| **Studio** | `studio@harlowandfinch.example.com` | `demo1234` | Your studio dashboard |
| **Review team** | `review@designbase.example.com` | `demo1234` | The review queue |
| **Client** | `priya.nandakumar@example.com` | `demo1234` | The directory |

No account yet? Choose **Create an account** on the sign-in page — it takes about a
minute, and you can register as a *client* or as a *studio*.

---

## The experience, page by page

**The landing page** opens like a portfolio box: folders fan out and open as you scroll,
a spinning wheel picks a studio at random, a spotlight carousel puts one studio in focus,
and a frosted-glass invitation panel closes the story. Each act has its own rhythm, so
the page never feels like the same card repeated.

**The directory** is a wall of 26 studios, one tile per practice, each with its own
aspect ratio so portraits and wide shots sit naturally together. Filter by discipline —
architecture, interiors, UI/UX, illustration — and the wall re-arranges itself around
your choice.

**A studio profile** tells the story in three layers: a full-bleed hero image, the
studio's case studies as folders you can flip through, and an enquiry form at the end.
Every case study opens into a gallery that expands in place, and any image can be opened
full-screen in a lightbox.

**Sign-in and sign-up** are deliberately calm — one panel, clear labels, helpful
messages, and you're taken straight to the page you were trying to reach.

**The studio dashboard** lets a studio see its profile, its publish state and the
enquiries it has received, with a step-by-step builder that remembers where you left off.

**The review queue** gives the editorial team a clean inbox: inspect a submitted profile,
approve it or send it back with notes.

---

## The design

**One theme, everywhere.** The whole site sits on a soft warm-grey stage (`#ececec`) with
near-black ink text and a single confident blue accent (`#2537d8`). Everything else is
built from light: white plates, hairline edges and translucent glass. Because the palette
is so restrained, the studio photography is always the brightest thing on screen.

**Typography with a point of view.** One family (Switzer) carries the entire site, used
two ways — large, tightly-tracked display headings that feel editorial, and quiet,
generously-spaced body text that stays out of the way. Headlines scale fluidly between
phone and desktop rather than jumping between fixed sizes.

**Glass as a material.** The signature element is frosted glass: a soft white
translucency with a bright inner highlight along the top edge and a deep, diffused
shadow beneath. It appears in the invitation panel, modals, cards and buttons, and it
always behaves the same way — that consistency is what makes it feel like a material
rather than an effect.

**Motion with restraint.** Text reveals word by word, sections rise into place as you
scroll, folders open with a slight lift, and the wheel and carousels have real physical
weight. Nothing bounces for no reason, and every animation respects the operating
system's reduced-motion setting.

**Images that belong to the project.** The 26 studio heroes and the case-study frames
are custom-made for these specific studios — an empty factory for a stone-and-texture
studio, a warm timber interior for a residential architect, an editorial illustration
for an illustrator. The UI/UX case studies show real, pixel-accurate interface mockups
rather than stock photos of laptops. No generic corporate photography anywhere.

**Designed states, not afterthoughts.** Loading shows skeletons that match the final
layout; empty pages have a voice ("Queue's clear."); errors offer a retry; protected
pages explain who they're for instead of showing a dead end.

**Works on every screen.** Grids, type and spacing are all fluid — the directory wall,
galleries and heroes reflow from phone to widescreen without ever feeling squashed.

---

## What's inside at a glance

| | |
|---|---|
| **Pages** | Landing · Directory · Studio profiles · Sign in · Sign up · Studio dashboard · Profile builder · Review queue |
| **Roles** | Visitor (browse) · Client (enquire) · Studio (build a portfolio) · Review team (approve profiles) |
| **Signature elements** | Opening folder stack · spinning studio wheel · spotlight carousel · frosted-glass panels · accordion case-study galleries · full-screen lightbox |
| **Theme** | Warm grey stage · near-black ink · one blue accent · white plates · hairline rules · frosted glass |
| **Type** | Switzer — editorial display headings + quiet body text, fluid scaling |
| **Motion** | Word-by-word text reveals · scroll entrances · weighted carousels · reduced-motion aware |
