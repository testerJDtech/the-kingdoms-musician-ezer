# Information architecture

## Sitemap

```
/landing  Landing: logo, slogan, Create account · Sign in · (prototype-only) Skip
/sign-in  Simulated sign-in for returning users
/ Home ─ next service · continue learning · featured study · favourites · recent · offline · toolkit
/welcome  Create account → onboarding (8 steps: language, welcome/pillars, scripture, instruments [none pre-selected], levels, preferences [dropdowns], account form or guest, workspace)
/songbook ─ search (title, number, first line*) + filters + layouts (list/table/by section)
  └ /songbook/:id ─ arrangement · key · notation · view · lyric language · capo/voicing · instrument strip · chord explorer · source & permissions
      └ /sheet-music/:id   └ /perform/song/:id
/setlists ─ Official (upcoming, archived; drafts for leaders) | My setlists (signed in)
  ├ /setlists/official/:id → song in setlist context (?setlist=&item=) → /perform/official/:id
  └ /setlists/personal/:id → /perform/personal/:id
/academy ─ courses & pathways · reference · quiz · exercises · ear training · practice studio
  ├ /academy/course/:id  ├ /academy/lesson/:id  ├ /academy/quiz  ├ /academy/exercise/:id
  └ /academy/ear-training · /academy/practice-studio · /academy/reference
/foundations ─ topics · studies → /foundations/:id
/library ─ favourites · personal setlists · progress · bookmarks · recent · song preferences → /library/downloads
Secondary: /toolkit (chords, scales, transpose) · /updates · /account · /settings
Restricted: /workspace/leader · /workspace/editor · /workspace/author · /workspace/admin
Review: /design-review
```
\* first-line search only where lyric permission allows display.

## Navigation model
- **Phone (<768px):** top bar (menu, brand, instrument switcher, offline toggle, account) + bottom bar with five items: Home, Songbook, Setlists, Academy, Foundations. Library, secondary tools, restricted workspaces and design review in the menu drawer.
- **Tablet (768–1199px):** labelled icon rail. **Desktop (≥1200px):** full sidebar with primary, secondary and restricted groups.
- Landing, sign-in, performance mode and onboarding have no app shell. Unvisited users are sent to the landing page; the **Skip for now** shortcut (guest) is prototype-only and is removed in production. Restricted items appear only when the (simulated) role is held.
- Alternatives considered: see `/design-review#navigation` and DESIGN_DECISIONS.md.

## Key journeys
1. **Prepare an official setlist:** Home “Next service” (change badge) → setlist (what changed, rehearsal notes) → song in context (official key, fixed arrangement) → chord explorer → back → private note → download → performance.
2. **Learn a concept from a song:** song → tap Dm9 → explorer (notes, formula, voicing) → “Learn more” → Extended chords lesson → check → exercise.
3. **Practise privately in another key:** song → transpose → save preference (signed in) → personal setlist.
4. **Guest browsing:** open app → skip setup → songbook/academy/foundations, no sign-in prompt except for saving.
5. **Leader publishing:** workspace → draft → review → publish v+1 → musicians see “Updated to version n”.
6. **Editor transcription:** metadata → chord & lyric editor with anchor validation → review checklist.

## Screen inventory
| Screen | Route | Status |
|---|---|---|
| Landing, simulated sign-in | /landing, /sign-in | Interactive (simulated) |
| Onboarding (8 steps) | /welcome | Interactive |
| Home | / | Interactive |
| Songbook list/table/grouped, filters | /songbook | Interactive |
| Song detail + chord explorer + add to setlist | /songbook/:id | Interactive |
| Sheet music viewer | /sheet-music/:id | Representative |
| Setlists, official detail, personal detail | /setlists… | Interactive (simulated persistence) |
| Performance | /perform/:kind/:id | Interactive |
| Academy home, course, 3 lessons, quiz, 3 exercises, ear training, reference | /academy… | Interactive |
| Practice studio | /academy/practice-studio | Metronome real; stems simulated |
| Foundations, study | /foundations… | Structure + placeholders |
| Library, downloads | /library… | Simulated |
| Toolkit: chord dictionary, scale explorer, transposer | /toolkit… | Interactive |
| Settings, account, updates | … | Simulated |
| Leader / editor / author / admin workspaces | /workspace/… | Representative mockups |
| Design review gallery | /design-review | Interactive |
| Not found | * | — |
