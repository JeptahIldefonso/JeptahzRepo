---
name: JeptahzRepo Public Archive
world: "growth-metamorphosis-branching-ikebana-ma-arrangement"
description: Tokonoma-inspired public reading archive built on plaster ground, weathered pine rules, dark bronze vessel navigation, and a single iris blue accent.
colors:
  plaster: "#E7E2D6"
  plaster-deep: "#DFD9CC"
  plaster-recessed: "#D6CFC0"
  earth-ash: "#B8B09F"
  weathered-pine: "#6E6658"
  pine-text: "#5D5649"
  pine-body: "#4A443A"
  ink: "#1A1A18"
  iris-blue: "#2E6A8C"
  iris-blue-hover: "#245773"
  bronze-vessel: "#2A2F28"
  bronze-deep: "#222620"
  bronze-muted: "#C5BEB0"
typography:
  display:
    fontFamily: "Kaisei Opti, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.02em"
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
  caps:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "0.6875rem"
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
  none: "0px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.iris-blue}"
    textColor: "{colors.plaster}"
    rounded: "{rounded.none}"
    padding: "0px 24px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.iris-blue-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0px 20px"
    height: "40px"
  card-alcove:
    backgroundColor: "{colors.plaster-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "28px"
  input-search:
    backgroundColor: "{colors.plaster-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "8px 36px"
  nav-vessel:
    backgroundColor: "{colors.bronze-vessel}"
    textColor: "{colors.plaster}"
    rounded: "{rounded.none}"
    width: "224px"
---

# Design System: JeptahzRepo Public Archive

## Overview
**Creative North Star: "The Tokonoma Reading Archive"**

JeptahzRepo's public presentation layer translates the world `growth-metamorphosis-branching-ikebana-ma-arrangement` into an atmosphere-tier archive shell. Rather than decorating the screen with dashboard widgets, gradients, or hero illustrations, the system treats open plaster as active space (*ma*) and lets each column perform one structural role: the dark bronze sidebar acts as the grounding vessel (*suiban*), the center column carries the primary reading branch (welcome heading, featured project, and archive streams), and the right rail holds the lower-weight secondary stem (notice banner and changelog timeline).

Every token is strictly scoped inside `.tokonoma-shell` (with `html:has(.tokonoma-shell)` and `.tokonoma-modal` for Radix portals) so `/admin` and `/login` retain their original styling untouched. The system rejects drop shadows, gradients, rounded pills, pure `#FFFFFF` surfaces, backdrop blur washes, and unprompted decorative eyebrows above headings.

**Key Characteristics:**
- Plaster ground (`#E7E2D6`) paired with recessed plaster surfaces (`#DFD9CC`, `#D6CFC0`) and zero pure white.
- Grounding dark bronze vessel sidebar (`#2A2F28`) with high-contrast plaster and ash navigation text.
- Strict Iris Blue (`#2E6A8C`) restraint: at most one or two marks per viewport (the primary action and the active navigation square).
- Upright `Kaisei Opti` display serif paired with `Geist` body prose, `Geist Mono` indices, and letter-spaced uppercase supporting labels.
- Razor-sharp `0px` corners, hairline structural rules, and zero elevation shadows.

## Colors
A restrained mineral-and-plaster palette anchored in warm earth tones with a single cool botanical accent.

### Primary
- **Iris Blue** (`#2E6A8C`): Single active accent reserved for the primary CTA (`View Project`, `Enter Blog Archive`, `Download`, `Send Mail`), active navigation square indicator, keyboard `focus-visible` outlines, and `::selection` highlight.
- **Iris Blue Deep** (`#245773`): Hover/active darkening state for primary Iris Blue controls.

### Neutral
- **Plaster** (`#E7E2D6`): Primary page canvas and light button/sidebar ink. Never replaced with `#FFFFFF`.
- **Plaster Deep** (`#DFD9CC`): Recessed surface for featured cards, feed entries, inputs, and modal frames.
- **Plaster Recessed** (`#D6CFC0`): Inset image/media stage ground and subtle button hover fill.
- **Earth Ash** (`#B8B09F`): Secondary hairline dividers, timeline stem rule, and muted metadata on dark bronze.
- **Weathered Pine** (`#6E6658`): Primary structural hairline rules (at 35%–55% alpha), timeline square nodes, and quiet outline iconography.
- **Pine Text** (`#5D5649`): Accessible small metadata labels, timestamps, counts, and supporting captions (~5.6:1 contrast on `#E7E2D6`).
- **Pine Body** (`#4A443A`): Secondary paragraph prose and summaries (~7.5:1 contrast on `#E7E2D6`).
- **Ink** (`#1A1A18`): Primary headings, titles, active control text, and modal headers (~13.3:1 contrast on `#E7E2D6`).
- **Bronze Vessel** (`#2A2F28`): Dark grounding fill for the desktop sidebar, mobile header/drawer, and active filter tabs.
- **Bronze Deep** (`#222620`): Inset search trigger and avatar vessel backing inside the sidebar.
- **Bronze Muted** (`#C5BEB0`): Inactive navigation links inside the dark bronze vessel (~7.4:1 contrast on `#2A2F28`).

### Named Rules
**The Two-Mark Iris Rule.** Iris Blue (`#2E6A8C`) appears at most once or twice per viewport—typically the single primary action button and the active navigation marker. Secondary actions, tags, filters, and changelog indicators stay in weathered pine, bronze, and ink.

**The No-Pure-White Rule.** Plaster (`#E7E2D6`) is the lightest surface on every public route. Cards, inputs, modals, hover states, and media plates step downward into `#DFD9CC` and `#D6CFC0` rather than brightening to `#FFFFFF`.

**The Scoped Isolation Rule.** Public tokonoma variables live exclusively inside `.tokonoma-shell`, `html:has(.tokonoma-shell)`, and `.tokonoma-modal`. Global `:root` tokens remain unchanged so `/admin` and `/login` are never restyled.

## Typography
**Display / Body / Label-Mono Fonts:** `Kaisei Opti` (400 Regular upright, loaded via `next/font/google` as `--font-ikebana-display`) drives display headings and card titles; `Geist` (`--font-sans`) renders prose and letter-spaced supporting caps; `Geist Mono` (`--font-mono`) renders timestamps, version tags, counts, and metadata with `tabular-nums`.

### Hierarchy
- **Display** (400, 48px–60px desktop / 36px–48px mobile, line-height 1.08, tracking -0.02em): Page titles (`Welcome`, `Projects`, `Notes & Docs`, `Courses`, `Resources & Links`, `Ideas & Logs`, `Portfolio & About`, `Contact`).
- **Headline** (400, 30px–34px, line-height 1.15, tracking -0.01em): Featured project heading and detail-page primary titles.
- **Title** (400, 22px–28px, line-height 1.3): Feed post headlines, recent archive rows, project grid card titles, and `Changelog` rail heading.
- **Body** (400, 14px–15px, line-height 1.65): Reading copy and summaries, constrained to readable line measures (`max-w-xl` to `max-w-3xl`).
- **Supporting Caps** (400, 10px–11px, line-height 1.2, tracking 0.18em, uppercase): Navigation labels, section labels (`Featured Project`, `Recent Posts`, `Repository Stream`), and button text via `.tokonoma-caps`.
- **Mono** (400, 10px–12px, line-height 1.5, tabular numerals): Dates, version tags, file sizes, tech stacks, keyboard shortcuts (`⌘K`, `/`), and filter counts.

### Named Rules
**The Upright Serif Rule.** Display headings render upright at weight 400 (`font-style: normal; font-weight: 400`). Italicized serif wordmarks and bold display weights are intentionally retired on public routes.

## Layout
- **Three-Column Viewing Front (Desktop `>= 1280px`):** Fixed `224px` (`w-56`) dark bronze vessel sidebar on the left (collapsible via `localStorage`), flexible centered primary reading column (`max-w-3xl` on standard views, `max-w-5xl` on `/home/apps`, `/home/about`, `/home/contact`), and sticky `272px` right changelog rail separated by generous horizontal space (`gap-14 xl:gap-16`).
- **Tablet & Mobile Reflow (`< 1280px`):** Left sidebar converts to a bronze sticky top header + slide-over drawer below `1024px`. The right changelog rail collapses **below** the center content stream separated by a horizontal hairline rule rather than disappearing or merging into a generic feed.
- **First-Viewport Ma:** Generous vertical plaster breathing room (`pt-10 sm:pt-12 lg:pt-14`) frames the Welcome heading while keeping the Featured Project preview and its primary Iris Blue `View Project` action cleanly above the fold on both `1440×900` and `390×844`.
- **Footer:** Quiet flat plaster footer anchored by a single hairline top rule (`border-[#6E6658]/30`).

## Elevation & Depth
The public archive is completely flat. Hierarchy comes strictly from surface-value stepping (`#E7E2D6` -> `#DFD9CC` -> `#D6CFC0`), hairline borders, typographic scale, and open plaster *ma*.

**Shadow Vocabulary:**
- `none`: Applied globally across cards, buttons, modals, drawers, inputs, and media frames inside `.tokonoma-shell` and `.tokonoma-modal`.

## Shapes
- **Corner Radius:** Universal `0px` across buttons, inputs, cards, media plates, avatar frames, active markers, modals, and drawers.
- **Borders:** Hairline `1px solid` rules in weathered pine (`rgba(110, 102, 88, 0.35)`–`0.55`) and earth ash (`#B8B09F`). No thick double outlines, no rounded pills, no specular gradient bars.
- **Active Indicators:** Flat `6px × 6px` Iris Blue square beside the active sidebar link; flat `7px × 7px` weathered pine square nodes along the `1px` changelog timeline stem.

## Components
- **Primary Button** (`View Project`, `Enter Blog Archive`, `Download`, `Send Mail`): Rectangular `0px`, height `40px`, horizontal padding `24px`, Iris Blue `#2E6A8C` fill with `#E7E2D6` `.tokonoma-caps` text, hover `#245773`, `focus-visible` Iris outline with `2px` offset.
- **Secondary Outline Button** (`GitHub`, `Visit Archive`, banner CTA): Transparent fill, `1px solid rgba(110, 102, 88, 0.55)` border, `#1A1A18` text, hover border `#1A1A18` with `#D6CFC0` fill.
- **Bronze Vessel Sidebar & Mobile Drawer**: Fixed `224px` `#2A2F28` column with upright `Kaisei Opti` wordmark, `#222620` search trigger (`⌘K`), uppercase nav links with `6px × 6px` Iris Blue active square, framed `28px` avatar footer, and discreet `/admin` lock link.
- **Command Palette Modal (`Cmd/Ctrl+K`)**: Rendered into `document.body` portal carrying `.tokonoma-modal` so it preserves `#E7E2D6` plaster, `#DFD9CC` search header/footer, `#6E6658` hairline border, and zero shadows.
- **Alcove Card** (featured project, docs post, course guide, resource link, idea log): Flat `#DFD9CC` fill, `1px` weathered-pine hairline border, generous padding (`24px`–`32px`), upright serif headline, hairline footer divider.
- **Secondary Changelog Rail**: Borderless top-ruled stem below an optional dismissible portrait banner card (`#DFD9CC`), `1px` `#B8B09F` vertical timeline rule, square pine nodes, flat bordered version/category labels, and `tabular-nums` dates.
- **Search Input**: Flat `#DFD9CC` field with `1px solid rgba(110, 102, 88, 0.40)` border, left search icon, trailing `/` shortcut hint, focus border `#2E6A8C`.

## Asset Provenance
No new raster images were generated or added during this overhaul. Shipping static rasters are pre-existing repository assets:
- `public/avatar.png` — pre-existing repository profile avatar (used on landing gateway, sidebar footer, docs feed, and course guides).
- `public/banner.webp` — pre-existing repository fallback banner/OpenGraph image.
- `public/banner-portrait.jpg` — pre-existing repository portrait image used by the changelog notice banner.
- Dynamic project screenshots, post media, and attachments load directly from live Firebase Firestore / Vercel Blob URLs.

## Do's and Don'ts
### Do:
- **Do** keep every public-surface token inside `.tokonoma-shell`, `html:has(.tokonoma-shell)`, and `.tokonoma-modal` so `/admin` and `/login` stay isolated.
- **Do** reserve Iris Blue (`#2E6A8C`) for at most one or two marks per viewport (primary CTA and active nav square).
- **Do** preserve `0px` corners and `1px` weathered-pine/ash hairline dividers across all public controls, cards, and modals.
- **Do** collapse the right changelog rail cleanly below the center stream on viewports narrower than `1280px`.
- **Do** keep `Kaisei Opti` headings upright at weight `400` and pair small body text with `#4A443A` / `#5D5649` for WCAG AA contrast on plaster.

### Don't:
- **Don't** introduce pure white (`#FFFFFF`), drop shadows, gradients, backdrop-blur glass cards, or rounded pill buttons on public routes.
- **Don't** add eyebrow kickers above headings, fake status metrics, or decorative hero artwork into the plaster *ma*.
- **Don't** re-color tags, categories, pinned indicators, or attachment icons with pastel utility colors (`sky`, `emerald`, `rose`, `purple`, `amber`).
- **Don't** implement literal stem-simulator controls (trim, rotate, place, time-scrub) in the archive interface.
- **Don't** omit `.tokonoma-modal` on Radix portals launched from public routes.
