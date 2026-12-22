# Design decisions

| # | Decision | Rationale | Alternatives |
|---|---|---|---|
| D1 | **Variation C (Refined Learning Studio)** for the app shell; Variation B rules in Performance mode. **Approved by owner 22 Dec 2026.** | Serves long reading (lessons, studies) and beginners while keeping music data crisp; B’s scale is right only on stage | A for everything (austere for learners); B for everything (too loud) |
| D2 | React + TypeScript + Vite; plain CSS custom properties, no CSS framework | Small, transparent token system that maps 1:1 to the design system; easy theming/variants | Tailwind; CSS-in-JS |
| D3 | Framework-independent music engine (`src/music`) with unit tests | Musical correctness is the core risk; reusable in Phase 2 backend/tools | Third-party theory library (less control over spelling rules) |
| D4 | Diatonic interval transposition (letter steps + semitones) | Correct spelling in the target key; qualities never change (Cmaj7+2 = Dmaj7, Dm7/G+2 = Em7/A, F♯m7♭5+1 = Gm7♭5) | Semitone-only with sharp/flat preference (misspells) |
| D5 | Key spellings for ties: F♯ major, E♭ minor; D♭, A♭, B♭ majors | Common band practice, guitar-friendly | G♭ major; D♯ minor |
| D6 | Nashville numbers only; minor keys numbered from the minor tonic | Spec forbids Roman numerals; minor-tonic numbering keeps 1 = home | Relative-major numbering (future preference) |
| D7 | Chord-over-lyric via structured beat anchors per language | No whitespace alignment; works with proportional fonts, wrapping and translations | Monospace text charts |
| D8 | Basic piano voicing keeps 3rd/sus, 7th, 6th, named and altered extensions; omits 5th first, root in LH | Preserves essential harmony; UI names omitted tones | Triad reduction (forbidden) |
| D9 | Guitar shapes accepted only after sounding-note validation; capo is a display mapping | Prevents wrong diagrams; separate sounding vs shape keys | Hand-entered unchecked library |
| D10 | Songbook entries metadata-only; four original demo songs | Rights not granted; avoid fabricating Kingdom song content | Transcribe a sample (not permitted) |
| D11 | First-line search only when lyric permission allows display | First lines are lyrics | Always searchable |
| D12 | Custom typed i18n; Spanish provisional + pseudo-locale | Compile-time key safety without a library; long-label testing | i18next |
| D13 | Mobile bottom bar: Home, Songbook, Setlists, Academy, Foundations; Library in menu. **Approved by owner 22 Dec 2026.** | Keeps all three pillars one tap away | 4 + More (hides Foundations); 6 tabs (cramped) |
| D14 | Slate used for dividers only; new Slate-strong for control borders | Slate is ~1.55:1 on Studio Black, fails non-text contrast | Accept failure |
| D15 | Prototype state in localStorage; `?embed=1` frames never write | Realistic interaction; review iframes don’t pollute state | In-memory only |
| D16 | Official setlist values and personal preferences stored separately | Spec: personal prefs never overwrite official ones | Single mutable record |
| D17 | Songbook default layout: list (table and by-section available) | Best on phones; table for desktop editors | Grid cards |
| D18 | Setlist transition text uses key tokens (`{key}`, `{nextKey}`) resolved at render time | Performance-mode key changes must be reflected in transition notes (owner review note, 22 Dec 2026); the next song's key is not changed by transposing this one | Hard-coded key names in free text (go stale) |
| D19 | Songbook rows use a three-dot action menu (favourite, download, learn) instead of an always-visible star; a small filled star marks favourites | Owner review note: the star takes row space. Menu follows the WAI-ARIA menu-button pattern (keyboard, Esc, focus return). Swipe actions not added: not discoverable or keyboard-accessible | Swipe-left reveal (possible later enhancement) |
| D20 | Landing page (logo, slogan, create account, sign in) is the first screen; sign-in is simulated and restores a demo profile; create account runs onboarding from language; **Skip for now** is prototype-only | Owner review note; keeps review fast now, removed before production | Straight into onboarding |
| D21 | Onboarding pre-selects no instrument; musical preferences are dropdowns | Owner review note: users choose what they play; dropdowns fit phones | Pre-selected piano; segmented controls |
| D22 | Tapping a chord in performance mode opens a compact preview on the user's instrument (no outbound links); auto-scroll pauses while open | Owner review note; a performer must not lose their place | Navigate to the chord explorer |
| D23 | Piano inversions lift an extension that would sit a semitone under another chord tone (e.g. Dm9: E under F) up an octave; close chord-tone seconds (Cmaj7 B–C) are kept | Owner review note (check basic Dm9): the basic voicing was correct (D \| F C E) but its inversions made a cluster | Leave as is |
