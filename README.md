# The Kingdom’s Musician Ezer — Phase 1 prototype

An interactive frontend prototype for a church musicians’ companion app built on three equal pillars: spiritual growth, music education, and preparation & performance. Requirements: [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) (authoritative).

> **Phase 1 only.** Accounts, roles, downloads, offline, notifications, stems and scripture text are **simulated**. Demo songs are original and labelled. There is no backend, database, authentication, live Bible API, payment or deployment.

## Run it

Requires Node.js 20+ (tested with 22).

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. First visit shows the landing page: **Create account** (simulated, then onboarding from language), **Sign in** (simulated; any valid-looking email and 8+ character password), or the prototype-only **Skip for now** to enter as a guest. The review gallery is at **http://localhost:5173/design-review**.

Production-style preview:

```bash
npm run build && npm run preview
```

(then http://localhost:4173)

Full verification (typecheck, lint, unit tests, build):

```bash
npm run verify
```

## Touring the prototype
- **Design review:** `/design-review` — wireframes, variations A/B/C, palette with live contrast ratios, typography, brand concepts, components, live music-engine checks, navigation and songbook layout alternatives, live responsive frames (390/768/1024/1440, theme, language, instrument, guest/signed-in), performance mode, restricted workflows, and reviewer notes with JSON export.
- **Roles:** Settings → *Prototype role switcher* (sign in first via Account, simulated). Or add `?role=leader,editor,author,admin` to any URL.
- **Key flow:** Home → *Next service* → Official setlist (v3, what changed) → Morning Light in key A → tap a chord → Performance mode.
- **Languages:** Settings → interface language: English, Español (provisional), pseudo-locale.
- **Offline:** cloud icon in the top bar, or Library → Downloads → *Simulate offline*.
- Review URL parameters: `embed=1` (never writes storage), `theme`, `lang`, `instrument`, `role`, `onboarded=1`, `offline=1`, `perfTheme`, `variant` (studio | performance | learning).
- Reset everything: Settings → *Reset prototype data*.

## Project structure
```
src/music/       Framework-independent music engine (+ music.test.ts)
src/content/     Demo songs, songbook metadata, setlists, lessons, study outlines, sheet builder (+ content.test.ts)
src/i18n/        Typed messages (en source, es provisional, pseudo-locale)
src/state/       Prototype state (localStorage), simulated roles/downloads
src/components/  UI, music (chord sheet, explorer, diagrams), layout (app shell)
src/routes/      Screens, including DesignReview.tsx
src/design/      Tokens and CSS
docs/            Product and architecture documentation, screenshots
references/      Source songbook PDF (not served by the app)
```

## Documentation
[Discovery: brief, personas, assumptions, risks](docs/DISCOVERY.md) · [Songbook source assessment](docs/SONGBOOK_SOURCE.md) · [Information architecture](docs/INFORMATION_ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Data model](docs/DATA_MODEL.md) · [Content guidelines](docs/CONTENT_GUIDELINES.md) · [Roles & permissions](docs/ROLES_AND_PERMISSIONS.md) · [Setlist architecture](docs/SETLIST_ARCHITECTURE.md) · [Internationalisation](docs/INTERNATIONALISATION.md) · [Offline strategy](docs/OFFLINE_STRATEGY.md) · [Audio architecture](docs/AUDIO_ARCHITECTURE.md) · [Design decisions](docs/DESIGN_DECISIONS.md) · [Roadmap](docs/ROADMAP.md) · [Phase 2 plan](docs/PHASE_2_PLAN.md) · [Screenshots](docs/screenshots/)

## Verification (Phase 1)
- `npm run verify`: typecheck, ESLint, **118 unit tests**, production build — all pass.
- Music engine tests include the spec cases (Cmaj7+2 = Dmaj7, Dm7/G+2 = Em7/A, F♯m7♭5+1 = Gm7♭5), Dm9 = D F A C E (1 ♭3 5 ♭7 9), 33 chord spellings, quality preservation in all 12 keys, in-key spelling, Nashville (including minor keys and slash chords), scales, piano voicings keeping essential tones, guitar shapes validated against sounding notes (library and templates × 12 roots), capo suggestions, bass positions.
- Content tests: every demo chord lands on a lyric anchor in every language and every key; modulations; chorus Nashville invariance; songbook entries never carry keys or lyrics; category ranges match the source index.
- Browser (Playwright/Chromium): all 45 routes load with no console or page errors at 390 and 1440 px; no horizontal overflow at 320, 390 and 1440 px in app screens; scripted interactions (onboarding skip, transpose, Nashville view, chord explorer + Esc, guest gating, simulated sign-in, personal setlist create/add/reorder, restricted workspace denial, official key in context + practice-key warning, performance next-song via arrow key, Spanish UI).
- Accessibility: axe-core (WCAG 2.0/2.1/2.2 A & AA rules) on 12 key screens in dark and light themes — 0 violations. Manual: skip link, focus rings, keyboard tabs/dialogs.
- Not verified: real screen readers (VoiceOver/TalkBack/NVDA), physical devices and page-turner pedals, Safari/Firefox, real network offline.

## Limitations, simulated and deferred functionality
**Simulated:** sign-in/accounts, role switching, sync, downloads and offline states, notifications, practice-studio stems/loop/pitch, sheet-music viewer, all workspace saves/publishing.
**Placeholders:** all Spiritual Foundations study content (awaiting author), scripture text (references only), most curriculum lessons (outlines), brand marks and tagline (provisional).
**Not included by design:** songbook transcription (entries are metadata only, original keys unverified), Kingdom song chord progressions, production auth/DB/API, licensed Bible text, payments, real-time collaboration, production audio, deployment.
**Known gaps:** single JS bundle (~170 kB gzip); `/design-review` itself is not optimised below 360 px; Spanish is partial by intent; wake lock and pedal configuration deferred; relative-major Nashville convention not yet a preference.

## Status and next steps
- Phase 1 complete. Variation C and the navigation model were approved on 22 Dec 2026.
- Phase 2 is in planning: [docs/PHASE_2_PLAN.md](docs/PHASE_2_PLAN.md). Building starts once the plan and its open decisions (§9) are approved.
