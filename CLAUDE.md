# CLAUDE.md — development rules

Product requirements: `docs/PRODUCT_SPEC.md` is authoritative. Current phase: see `docs/ROADMAP.md`; do not start a new phase without the owner’s approval.

## Commands
- `npm run dev` (http://localhost:5173) · `npm run build` · `npm run preview`
- `npm run verify` = typecheck + lint + tests + build. Run before every commit.

## Content integrity (non-negotiable)
- Never invent chords, keys, lyrics or progressions for songbook (Kingdom) songs. Unverified data stays unverified and is shown as such.
- Never treat the source’s opening-pitch indication or a song’s first chord as its key.
- Never write spiritual explanations, convictions, applications, reflection questions or scripture quotations. Use the placeholders in `src/content/foundations.ts`.
- No symbolism for the name “Ezer”; no implied affiliation with the songbook publisher.
- Demo content must be original and labelled (`kind: 'demo'`, `demoNotice`, `provenance: 'prototype-demo'`). Simulated features must show a Simulated label.
- Content permissions are independent per type and never default to granted (`unknown` = not granted).

## Music
- Chords are structured data: `beat:Chord` events on per-language lyric beat anchors. Never align chords with whitespace.
- All music logic lives in `src/music` (no React imports) with unit tests. Add a test for every new rule or bug fix.
- Transposition preserves chord quality and spells for the target key. Nashville numbers only — never Roman numerals.
- Basic piano voicings keep essential tones (3rd/sus, 7th, named and altered extensions); only the 5th / RH root may be omitted, and the UI must say so.
- Guitar shapes must pass `validateShape` against sounding notes. Capo is a display mapping, not a key change.
- Official setlist values and personal preferences are stored separately; personal data never overwrites official data.

## Code
- React + TypeScript strict, Vite, plain CSS with tokens in `src/design/tokens.css`. Use semantic tokens, not raw colours.
- All UI strings go through `t()`; add keys to `src/i18n/locales/en.ts` first.
- Accessibility: WCAG 2.2 AA, labelled controls, visible focus, no colour-only meaning, ≥44px targets. Check new screens at 320/390/768/1024/1440 px and both themes.
- Keep docs in `docs/` current when behaviour or decisions change (log decisions in `DESIGN_DECISIONS.md`).
