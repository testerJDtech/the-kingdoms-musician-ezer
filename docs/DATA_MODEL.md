# Data model (conceptual)

Prototype types: `src/content/types.ts`, `setlists.ts`, `academy.ts`, `foundations.ts`, `src/state/store.tsx`. Production storage is deferred; this is the target shape.

```mermaid
erDiagram
  SONG ||--o{ SONG_SECTION : has
  SONG ||--o{ ARRANGEMENT : has
  SONG ||--o| SONG_SOURCE : "cites"
  SONG ||--|| CONTENT_PERMISSIONS : governed_by
  SONG_SECTION ||--o{ LYRIC_LINE : contains
  LYRIC_LINE ||--o{ LYRIC_TRANSLATION : "per language (anchored)"
  ARRANGEMENT ||--o{ FLOW_ITEM : orders
  ARRANGEMENT ||--o{ CHORD_EVENT : "beat:chord per line"
  FLOW_ITEM }o--|| SONG_SECTION : plays
  OFFICIAL_SETLIST ||--o{ SETLIST_VERSION : versions
  SETLIST_VERSION ||--o{ SETLIST_ITEM : contains
  SETLIST_ITEM }o--|| SONG : references
  SETLIST_ITEM }o--o| ARRANGEMENT : uses
  USER ||--o{ PERSONAL_SETLIST : owns
  USER ||--o{ PERSONAL_NOTE : "on setlist items"
  USER ||--o{ SONG_PREFERENCE : saves
  USER ||--o{ INSTRUMENT_PROFILE : plays
  USER }o--o{ ROLE : holds
  COURSE ||--o{ LESSON : contains
  LESSON ||--o{ LESSON_BLOCK : body
  LESSON }o--o{ QUIZ : assesses
  STUDY_TOPIC ||--o{ STUDY : groups
  STUDY ||--o{ STUDY_FIELD : "author-written fields"
  USER ||--o{ DOWNLOAD : caches
```

## Key rules
- **Song vs arrangement:** lyrics/sections belong to the song; chords, flow, key, difficulty and instruments belong to an arrangement. Several arrangements per song.
- **Chord events** are stored as `beat:Chord` per line, keyed by occurrence (`flowId.line`) or default (`sectionId.line` / shared `music.line` for hymn stanzas). Chords attach to the lyric segment whose anchor beat ≤ chord beat; misaligned chords are flagged for editors.
- **Anchors are language-specific** (`[1]Morning [3]light…`); a translation places its own anchors.
- **Keys:** arrangement `referenceKey`; per-flow-item `key` for modulations; song `originalKey` with verification status. Transposition is an interval applied at render time — stored chords are never rewritten.
- **Permissions:** independent states for lyrics, arrangements, score, audio, offline; `unknown` is treated as not granted.
- **Provenance & review:** every arrangement records provenance (`prototype-demo`, `unverified`, …), review status, version and attribution.
- **Official setlists** are immutable versions; personal notes and keys live in separate user records and never modify them.
- **Studies:** fields have states `awaiting-author` / `awaiting-review` / `published`; scripture stored as references only.
