# Design system — Musician’s Studio

Source: `src/design/tokens.css` (tokens), `base.css`, `components.css`, `layout.css`, `music.css`, `pages.css`; components in `src/components/`. Live gallery: `/design-review`.

## Principles
Calm studio surfaces; music data is the brightest thing on screen; every state labelled in words (never colour alone); demonstration and simulated content always marked.

## Colour
Confirmed palette: Studio Black `#111318`, Graphite `#1C2028`, Slate `#303744`, Muted Gold `#D3A66B`, Ivory `#F3F0E9`, Soft White `#F9FAFB`, Studio Green `#65AA91`, Muted Blue `#829BC4`.

Derived tokens added for contrast: Slate strong `#5E6879` (control borders — Slate is only ~1.55:1 on Studio Black, so it is used for dividers only), Steel `#A3ABB8` (secondary text, 7.05:1 on Graphite), Gold deep `#7A5319`, Green deep `#2A6F57`, Blue deep `#3D5F99` (light-theme text equivalents), a signal red for errors.

Semantic tokens (`--bg`, `--surface`, `--surface-2`, `--border`, `--border-strong`, `--text`, `--text-muted`, `--accent`, `--chord`, `--nashville`, `--success`, `--info`, `--danger`, `--focus`) switch with `[data-theme]`. Performance mode adds `[data-perf='high-contrast']` (pure black/white, brighter gold/blue).

Key ratios (computed live in `/design-review#palette`): Ivory/Studio Black 16.3:1 · Gold/Studio Black 8.35:1 · Gold/Graphite 7.3:1 · Blue/Studio Black 6.6:1 · Green/Studio Black 6.8:1 · Gold deep/Soft White 6.2:1 · Blue deep/white 6.4:1. Primary button = Studio Black on Muted Gold.

## Typography
- **Inter Variable** — interface and all music data (tabular numerals, clear ♯ ♭).
- **Source Serif 4 Variable** — long-form reading (lessons, studies) and Variation C display headings.
- Scale tokens `--text-xs`…`--text-3xl`; chord sheet uses `--chord-size`/`--lyric-size` scaled in performance mode.

## Space, radius, motion, targets
4-px spacing scale (`--space-1`…`--space-16`), radii sm/md/lg/pill, `--touch: 44px` (52px in performance / Variation B), `--content-max: 1180px`. Motion honours `prefers-reduced-motion`.

## Visual variations
Set with `[data-variant]` on `<html>` (`?variant=` URL param for review):
- **A Professional Studio** (`studio`): small radii, uppercase labels, density 0.85, sans headings.
- **B Modern Performance** (`performance`): larger type, 52px targets, heavy headings.
- **C Refined Learning Studio** (`learning`, **default, provisionally selected**): serif display headings, balanced density.

## Components (src/components)
UI: BrandMark, Wordmark, Badge (tones), StatusBadge, DemoBadge, SimulatedBadge, OfflineBadge (9 states), Notice, EmptyState, LoadingRows, ProgressBar, Segmented, Tabs/TabPanel (WAI-ARIA), Dialog/drawer (focus trap), PageHeader.
Music: ChordSheet (structured chord-over-lyric, bars view), ChordLabel, SectionHeading, ChordExplorer, KeyControl, PianoKeyboard, GuitarDiagram, BassFretboard, DiagramLegend.
Layout: AppShell (top bar, bottom bar, rail, sidebar, menu drawer, instrument switcher, offline toggle, prototype banner).

## Chord-over-lyric rendering
Each lyric segment is an inline-block unit: chord row above text row. Units never break internally; a mid-word extender line keeps split words readable. Chords are buttons with spoken labels. No whitespace alignment anywhere.
