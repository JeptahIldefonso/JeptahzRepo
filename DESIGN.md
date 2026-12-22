---
name: JeptahzRepo Public Archive
world: "paper-folds-pleats-deployable-curved-crease-shell"
description: Paper-fold archive shell on cotton-paper cream with a sweeping curved-crease top header, registered plates, compass arcs, and crease-compare figures.
colors:
  paper: "#F2EFE6"
  lift: "#FBFAF6"
  shade: "#E7E2D4"
  graphite: "#6A6A6A"
  graphite-soft: "#A8A8A8"
  charcoal: "#1C1C1C"
  charcoal-deep: "#151515"
  ink: "#242320"
  body: "#4B473E"
  text-quiet: "#5C574C"
  body-deep: "#403C34"
  highlight: "#FBFAF6"
typography:
  display:
    fontFamily: "Kaisei Opti, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Kaisei Opti, Georgia, serif"
    fontSize: "2.125rem"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Kaisei Opti, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0em"
  body:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  note:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "0.75rem"
    fontWeight: 400
    fontStyle: "italic"
    lineHeight: 1.4
    letterSpacing: "0.012em"
  caps:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.18em"
  mono:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  plate: "2px"
  capsule: "999px"
  spine: "28px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.paper}"
    rounded: "{rounded.capsule}"
    padding: "0px 24px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "#3A3A3A"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    padding: "0px 20px"
    height: "40px"
  plate:
    backgroundColor: "{colors.lift}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    padding: "28px"
  top-nav:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    padding: "16px 48px"
---

# Design System: JeptahzRepo Public Archive

## Overview
**Creative North Star: "One Sheet Held by a Crease"**

JeptahzRepo's public presentation layer translates the pinned world `paper-folds-pleats-deployable-curved-crease-shell` into an archive built from one continuous cream sheet, a balanced three-zone top header, and registered paper plates. Navigation runs horizontally in the center of the top header across four italic-serif modules (`Notes & Docs`, `Courses`, `Ideas & Logs`, `Helpful Links`), flanked by a folded-disc `JeptahzRepo` emblem on the left and a circular `↗` gateway button on the right. The Home tab module (`Welcome`, featured plate, and `Crease Compare`) is removed; `/home` redirects directly to `/home/docs`. The right rail is the Ridge Log: a mounted notice plate over a numbered, hairline changelog stream.

The system translates the world's grammar rather than cosplaying folded paper: cotton-paper ground, graphite hairlines and soft fold shadows, inclined serif italic annotations, capsule lens controls, a folded-corner feature plate, and the signature **Crease Compare** figure on the featured project. There is no neon, no glass, no pure white, and no dashboard chrome.

**Key Characteristics:**
- Cotton paper (`#F2EFE6`) ground with lifted plates (`#FBFAF6`) and mat shade (`#E7E2D4`); never pure `#FFFFFF`.
- Single three-zone top header carrying the folded-disc `JeptahzRepo` emblem, four centered high-contrast italic-serif destinations (`Notes & Docs`, `Courses`, `Ideas & Logs`, `Helpful Links`) with crisp charcoal active underline, and a circular `↗` gateway button.
- Mobile `"Menu"` button unfolding a full-width cream sheet from the top with focus trap, `Escape` close, and focus restoration (no sidebar drawer, no bottom dock).
- Graphite (`#6A6A6A`) / soft graphite (`#A8A8A8`) 1px hairlines, arc strokes, and soft fold shadows.
- Upright `Kaisei Opti` display headings; `Newsreader` italic plate annotations and nav labels; `Geist` reading copy; `Geist Mono` figure labels.
- Capsule controls (`999px`), `2px` plate corners, folded-corner feature plate, and fine pencil/cotton texture.
- Crease Compare: `flat / curving / stable / buckled / reversed` states with bend slider, invert, and lock; plan and section figures always paired.
- Identity (`JeptahzRepo / @websiteBlog`) relocated to the colophon footer with no duplicate navigation links.

## Colors
A paper-and-graphite palette scoped entirely to the public shell.

### Primary
- **Charcoal** (`#1C1C1C`): Crease spine, primary action buttons, active capsule filters, active crease states, focus outlines on paper.
- **Crease Deep** (`#151515`): Inset search field, avatar backing inside the spine, and drawer scrim base.

### Surfaces
- **Paper** (`#F2EFE6`): Page canvas, figure interiors, modal surface. The lightest field on public routes.
- **Plate Lift** (`#FBFAF6`): Mounted plates, cards, feed entries, inputs, and panels.
- **Mat Shade** (`#E7E2D4`): Image preview mats, code inline fill, recessed button hover fill.

### Ink & Lines
- **Ink** (`#242320`): Headings, titles, active labels (~13.7:1 on paper).
- **Body** (`#4B473E`): Body copy and summaries (~8:1 on paper).
- **Quiet Text** (`#5C574C`): Metadata, timestamps, captions, and labels (~6.3:1 on paper).
- **Deep Body** (`#403C34`): Prose surface and crease-compare figure titles (~9.5:1 on paper).
- **Graphite** (`#6A6A6A`): Structural hairlines at 25–55% alpha, closed folds, and secondary icons.
- **Graphite Soft** (`#A8A8A8`): Fine dividers, separators, and muted rules.
- **Spine Ink** (`#C9C5B9` / `#F2EFE6` / `#A8A8A8`): Inactive nav, active nav, and metadata on charcoal.

### Named Rules
**The Cotton Ground Rule.** Paper (`#F2EFE6`) stays the field; plates lift only to `#FBFAF6`. Pure white never appears, and no hue drifts away from warm gray toward blue.

**The Two-Mark Charcoal Rule.** Solid charcoal marks the active nav arc, the primary action, and the active crease state; everything else stays hairline graphite.

**The Scoped Isolation Rule.** Public tokens live inside `.crease-shell` (plus `html:has(.crease-shell)`, `.crease-modal`, and `.crease-spine`). The root `/` intro, `/admin`, and `/login` keep their original styling untouched.

## Typography
**Display / Annotation / Body / Mono:** `Kaisei Opti` (`--font-ikebana-display`) sets upright display headings; `Newsreader` (`--font-editorial`) sets inclined italic annotations (`.crease-note`) and serif titles; `Geist` (`--font-sans`) sets reading copy and letter-spaced caps (`.crease-caps`); `Geist Mono` (`--font-mono`) sets figures, versions, dates, and readouts with `tabular-nums`.

### Hierarchy
- **Display** (400, 36–60px, line-height 1.08–1.1): Route headings (`Welcome`, `Notes & Docs`, `Courses`, `Resources & Links`, `Ideas & Logs`, detail titles).
- **Headline** (400, 30–34px, line-height 1.15): Featured project title and detail primary titles.
- **Title** (400, 22–26px, line-height 1.3): Feed headlines, recent rows, project card titles, detail-adjacent headings.
- **Body** (400, 13–15px, line-height 1.6–1.65): Reading copy, summaries, descriptions.
- **Caps** (10–11px, uppercase, tracking 0.12–0.18em): Sheet labels, buttons, filters, nav items, table-like section states.
- **Note** (Newsreader italic, 11–13px): Plate annotations, figure titles, captions, in-figure labels (`Plan`, `Section`, `hinge`, `a`, `a′`).
- **Mono** (9–12px, tabular): Plate numbers, dates, changelog IDs (`R.01`), versions, readouts.

### Named Rules
**The Inclined Note Rule.** Italic serif is reserved for annotations and figure voice (`.crease-note`); page headings remain upright Kaisei Opti at weight 400. Italic is never used for body paragraphs.

## Layout
- **Single Top-Nav Sheet (desktop ≥ 1280px):** Sticky Curved Crease top header carrying the `JeptahzRepo / BLOG ARCHIVE` wordmark on the left and the exact five numbered destinations (`01 Home`, `02 Notes & Docs`, `03 Courses`, `04 Ideas & Logs`, `05 Helpful Links`) along a single sweeping compass arc on the right. Below the header sit the centered primary reading column (`max-w-3xl`) and sticky `272px` Ridge Log rail. No left sidebar at any breakpoint.
- **Tablet (768–1279px):** Horizontal top nav wraps gracefully without hiding destinations; below `1280px` the Ridge Log drops under the reading column as a registered band headed `Plate R-01 — Ridge log`.
- **Mobile (< 768px):** Compact top bar with the wordmark and an `"Index"` button opening a full-width cream sheet from the top (`aria-modal` dialog, focus trap, `Escape` close, focus return to trigger). No sidebar drawer and no bottom icon dock. The Ridge Log stacks below the column with a collapsible stream (`aria-expanded`). Crease Compare always keeps plan and section paired side by side, with in-figure labels enlarged below `640px`.
- **Arc Field:** A single sweeping arc frames the top header and the sheet background at low opacity; the featured plate carries its own arc field clipped to the section so decorative geometry never creates horizontal scroll.
- **Welcome Preservation:** `/home` keeps the original `Welcome` H1 and the site-setting subtitle (`Notes, projects, courses, and ideas — all in one place.`) as the first content block, with a quiet sheet annotation row above it.
- **Footer:** Paper footer with hairline top rule, relocated `JeptahzRepo / @websiteBlog` identity, type colophon (`Kaisei Opti · Newsreader · Geist`), and `Plate 00`. No duplicate navigation links.

## Elevation & Depth
Depth comes from paper layering, not glass: plates lift with a soft graphite shadow, hairline border, and inset top highlight; hover raises `2px`; the feature plate adds a folded top-right corner; the spine carries an inner-edge crease shadow.

**Shadow Vocabulary:**
- `plate`: `inset 0 1px 0 rgba(251,250,246,.95), 0 1px 0 rgba(28,28,28,.04), 0 18px 32px -28px rgba(28,28,28,.55), 0 3px 8px -6px rgba(28,28,28,.22)`.
- `plate-hover`: `translateY(-2px)` with a wider, deeper fold shadow.
- `spine-edge`: `18px` inner gradient from transparent to `rgba(0,0,0,.38)` on the right edge of the charcoal spine.
- `modal`: `0 28px 60px -30px rgba(28,28,28,.65)`.
- No blur/glass surfaces, neon glows, or hard offset shadows.

## Shapes
- **Capsule** (`999px`): Buttons, filters, search fields, chips, tags, pagination controls, and the search shortcut key.
- **Plate** (`2px`): Cards, feed entries, feature plate, notice plate, modal frame, code blocks.
- **Spine / Drawer**: `28px` radius on the right edge of the mobile drawer; square edges to the viewport.
- **Folded Corner**: `38px` folded paper corner on the feature plate, notice plate, about plate, and modals.
- **Arcs**: `1px` compass arcs (`.crease-arc`) with non-scaling stroke, in graphite at reduced opacity.

## Components
- **Curved Crease Top Navigation** (`src/components/navigation/top-nav.tsx`): Single cream-paper sticky header bounded by one sweeping graphite compass arc. Left side carries the `JeptahzRepo / BLOG ARCHIVE` wordmark; right side lists exactly the 5 numbered destinations (`01`–`05`) in italic serif with a charcoal compass-arc active marker. No search bar, no command palette, no sidebar, no pill tabs.
- **Mobile Index Top Sheet**: Triggered by the `"Index"` button below `768px`; unfolds full-width from the top (`#F2EFE6`), traps focus, closes on `Escape` or link selection, and returns focus to the trigger.
- **Registered Plates**: `.crease-plate` cards for the featured project, feed entries, attached files, notice banner, and containers. `.crease-plate-hover` adds a `2px` lift.
- **Featured Project Details Disclosure** (`src/components/apps/featured-project-details.tsx`): Replaces the removed Projects route link with an in-place expandable detail panel on the Home Featured Plate (category, version, badge, description, setup notes, optional download package link) alongside the external `GitHub` capsule action.
- **Buttons**: Primary charcoal capsule (`Project Details`, `Download`, `Open`), height `40px`, hover `#3A3A3A`. Secondary outline capsule (`GitHub`, notice CTA), transparent fill, hairline border, hover `#1C1C1C` border with mat shade fill.
- **Crease Compare** (`src/components/apps/crease-compare.tsx`): Featured-plate interactive figure. Presets `Flat / Curving / Stable / Buckled / Reversed`, bend slider `0–100`, `Invert`, and `Lock` (disables presets and slider while keeping lock toggle live). Paired `Plan` and `Section` SVG figures with live `aria-live` readout (`Curving · bend 52 · upright · open`) and descriptive figure labels.
- **Ridge Log**: Sticky right rail with dismissible notice plate (stale links to removed routes fall back to `/home/docs`) and `Ridge Log` timeline. Entries carry `R.01`–`R.03`, version capsules, categories, dates, and links; summary counts real entries. Collapsible on `< 1280px` with animated chevron and `aria-expanded`.
- **Feed Plates**: Docs and course cards as `.crease-plate` entries with author avatar, capsule badges, attached document rows with capsule `Save` chips, and capsule `Mark as read` / `Share` / `Full Doc` actions.
- **Prose**: `.crease-prose` sets `#403C34` copy, Kaisei Opti headings, underlined ink links, inline code on mat shade, and bordered code blocks.
- **Loading Skeletons**: Hub and docs loading states use the same paper/mat/graphite palette.

## Asset Provenance
No raster images were generated, edited, or added by this overhaul (code-led build; no image generation used). The only shipped rasters on public routes predate this work and are reused unchanged:
- `public/avatar.png` — pre-existing circular GitHub profile avatar (commit `56e749c`, 2026-10-23); referenced by the crease spine footer, docs/course cards, and author rows.
- `src/app/icon.png` — pre-existing site icon (byte-identical copy of the avatar, served at `/icon.png`); untouched by this build.
- `public/banner.webp` — pre-existing self-hosted OpenGraph/fallback banner (commit `9a27b00`, 2026-10-25).
- `public/banner-portrait.jpg` — pre-existing portrait used by the notice plate on the Ridge Log rail (commit `d0e097b`, 2026-12-02).
- `public/uploads/*` — pre-existing local upload fixtures/user media; untouched by this build.
- `.impeccable/refs/curved-crease-hero.webp` and `.impeccable/refs/curved-crease-card.webp` — mandatory quality-bar reference cards for direction study only; untracked and never shipped to the site.
- All project screenshots, covers, post media, and attachments in the live archive load from Firestore / Vercel Blob URLs already present in the database.
- `.impeccable/review/*.png` and `shots/` subfolders — QA screenshots captured from the local production build; ignored by git and not shipped.
- Corners, fold shadows, paper grain, arcs, and the Crease Compare figures are drawn in CSS/SVG; they do not use raster textures.

## Motion
- Color/border transitions `120–220ms`; plate hover lift `220ms ease`; spine collapse `300ms`.
- Crease Compare figures update immediately from state; the readout is announced via `aria-live="polite"`.
- `prefers-reduced-motion: reduce` flattens animation/transition durations to `0.01ms`, disables plate hover translation, and turns off smooth scrolling inside `.crease-shell` and `.crease-modal`.

## Do's and Don'ts
### Do:
- **Do** keep every public-surface token scoped to `.crease-shell`, `.crease-spine`, `.crease-modal`, and `html:has(.crease-shell)` so the root `/` intro, `/admin`, and `/login` stay untouched.
- **Do** preserve the `/home` Welcome heading, subtitle copy, and hierarchy as the first content block.
- **Do** register cards and entries as plates/figures with real numbering (`Sheet`, `Plate`, `Fig.`, `R.`) and keep arcs and labels clipped so no viewport scrolls horizontally.
- **Do** keep all controls keyboard-accessible with the charcoal-on-paper or paper-on-charcoal `:focus-visible` outline, and honor `prefers-reduced-motion`.
- **Do** keep body text at `#242320` / `#4B473E` / `#5C574C` on paper and `#F2EFE6` / `#C9C5B9` / `#A8A8A8` on charcoal.

### Don't:
- **Don't** introduce neon, glassmorphism, backdrop blur, pure white, gradient text, or stock dashboard chrome.
- **Don't** invent projects, metrics, changelog entries, or routes; all figures read from live data.
- **Don't** let decorative arcs or oversized SVGs extend the scroll width; clip arc fields to their section.
- **Don't** re-theme the root gateway or admin surfaces with `.crease-*` styling.
- **Don't** remove the paired plan/section views of Crease Compare on small screens, and don't let the Ridge Log collapse go unlabeled on tablet/mobile.
