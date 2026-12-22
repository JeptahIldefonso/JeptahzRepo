# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are Computer Science students, software developers, and readers browsing Jeptah Ashley Ildefonso's public knowledge archive to inspect the featured project, read technical notes and devlogs, study course materials, and follow curated developer links. The secondary user is the single repository curator who signs in at `/login` to create, edit, delete, undo, and redo archive entries in `/admin`.

## Product Purpose

JeptahzRepo is a personal, open-access Computer Science and software engineering archive combining a featured project plate, technical documentation feed, university course syllabi and study guides, raw engineering ideas/devlogs, curated resources, and a live changelog stream (`Ridge Log`). Success means visitors can quickly browse and read real notes, syllabi, and updates without visual clutter or authentication walls.

## Positioning

Unlike a cluttered multi-chrome blog template, JeptahzRepo pairs a focused top-nav reading archive (persistent primary reading stream and live `Ridge Log` rail) with a single-admin studio backed by Firebase Firestore that updates the public hub live without manual rebuilds.

## Operating Context

- Visitors enter through `/` (welcome gateway) into `/home`, the main archive hub, and navigate across `/home` (`Home`), `/home/docs` (`Notes & Docs` feed with media mosaics, video players, and attached files), `/home/courses` (`Courses` curricula and guides), `/home/ideas` (`Ideas & Logs`), and `/home/resources` (`Helpful Links`).
- Legacy `/home/apps`, `/home/projects`, `/home/about`, and `/home/contact` routes, along with global sidebar/search command palette UI, were removed under scope revision; the Home Featured Project remains interactive via an in-place detail disclosure and external GitHub link.
- Content updates published via `/admin` persist to Firebase Firestore and surface immediately on dynamic public routes (`force-dynamic`, `revalidate = 0`).

## Capabilities and Constraints

- Framework: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 3.4, deployed on Vercel (`https://jeptahzrepo.vercel.app`).
- Data and storage: Firebase Firestore (server-side via `firebase-admin` with zero-cost Spark compatibility), Vercel Blob and Firestore-backed file serving (`/api/files/[id]/[filename]`) for uploads under free-tier limits. Note: `README.md` still mentions an earlier Supabase/Drizzle setup, which is superseded in live runtime by Firestore.
- Authentication and admin isolation: Single-admin studio at `/admin` and sign-in at `/login`, completely isolated from public visual changes. Admin includes undo/redo history and `/api/admin/health`.
- Public interactive furniture that must remain functional: Curved Crease top navigation with mobile `Index` top sheet (focus trap, `Escape` close, focus return), collapsible `Ridge Log` band below 1280px, dismissible banner (`localStorage`), live changelog refresh events, Home Featured Project `Project Details` disclosure + `Crease Compare`, markdown rendering with image lightbox, post media mosaic, video embed/player, and feed filtering on docs, courses, and resources.
- No Inquiries contact form, no Contact page, no Portfolio & About page, no Projects index/detail route, and no global search bar or `Cmd/Ctrl+K` command palette.
- Presentation overhaul scope covers `/home/**` only; `/`, `/admin`, `/login`, API routes, auth, Firestore logic, upload handlers, and admin undo/redo are out of scope.

## Brand Commitments

- Name: **JeptahzRepo** (curator: Jeptah Ashley Ildefonso, handle `@websiteBlog`, external portfolio `https://jeptahportfolio.vercel.app/`, GitHub `https://github.com/JeptahIldefonso`).
- Core public assets in `public/`: `avatar.png`, `banner.webp`, `banner-portrait.jpg`.
- Binding visual world for the public presentation overhaul (user-pinned): `paper-folds-pleats-deployable-curved-crease-shell` with Cotton Paper `#F2EFE6` ground, Charcoal crease `#1C1C1C`, Graphite `#6A6A6A` / Soft Graphite `#A8A8A8` hairlines and fold shadows, Soft Black ink `#242320`, upright `Kaisei Opti` display headings, `Newsreader` italic plate annotations and nav labels, `Geist` reading copy, `Geist Mono` figures, sweeping compass arcs, capsule controls, and `#FBFAF6` plate lifts. No neon, glassmorphism, pure white, or stock dashboard chrome. The root `/` intro and `/admin`/`/login` remain outside the `.crease-shell` scope.

## Evidence on Hand

- Existing live repository routes under `src/app/page.tsx` and `src/app/(public)/home/**`.
- Real public static assets: `public/avatar.png`, `public/banner.webp`, `public/banner-portrait.jpg` (pre-existing repository assets; no new generated rasters added).
- Dynamic Firestore records (featured project, notes/docs, courses, ideas, resources, changelog milestones, and site settings) rendered at request time.
- Absences not to fabricate: do not invent testimonials, usage metrics, subscriber counts, awards, client logos, or synthetic case studies.

## Product Principles

1. **Reading clarity over chrome:** Let project work, technical notes, and course materials carry the screen with generous open space instead of competing dashboard widgets.
2. **Real-time truthfulness:** Render live archive records and hide mock placeholders rather than inventing stats or status badges.
3. **Zero-friction access:** Keep public reading, downloads, and external links open without sign-in walls.
4. **Strict public/admin isolation:** Preserve `/admin` and `/login` intact while evolving the public presentation layer.
5. **Accessible, keyboard-ready navigation:** Support keyboard navigation, focus trapping/restoration, reduced motion, and mobile viewports across every public route.

## Accessibility & Inclusion

- High text contrast on paper (`#F2EFE6`) and charcoal (`#1C1C1C`) surfaces, keyboard navigation for the top nav, mobile `Index` top sheet (focus trap + `Escape` + focus restoration), Featured Project disclosure, crease-compare controls, and image lightboxes, visible focus rings, and `prefers-reduced-motion` support across transitions.
