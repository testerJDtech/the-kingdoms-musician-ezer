# Songbook source assessment

Source file: `references/` — *Songs of the Kingdom*, Second Edition (1999), Discipleship Publications International. Project manager Geoff Fawcett; senior music editor Sherwin Mackintosh; managing editor Larry Wood. ISBN 1-57782-120-3.

## Physical / technical
- 335-page PDF, **image-only scan** (scanner-produced; no text layer, no embedded fonts). Every value must be read and verified by a person; OCR of music notation is not assumed.
- Page 1 cover · 2 acknowledgements and copyright · 3 epigraph (Colossians 3:16–17) · 4–5 “A Spiritual Singing Lesson” · 6–8 General Index (italics = first lines) · 9–15 Topical Index.
- Section dividers: p16 Psalms · p41 Hymns · p233 Spiritual Songs · p292 Special Arrangements · p312 Devotional & Children’s Songs. Songs run p17–335, ending at No. 933.

## Musical content
- Most songs are **four-part (SATB) notation** with only an **opening-pitch indication** above the first staff (e.g. “Dm/D” on song 1, “G/D” on song 359). These are **not chord charts** and must not be read as harmony or as the key.
- Chord symbols over melody appear only in some later songs (e.g. 931–933, lead-sheet style).
- Key signatures can change within a song (song 1 moves from one flat to two sharps). The opening chord is never assumed to be the tonic; original keys stay **unverified** until a musical editor confirms them.
- Credits printed as WORDS / MUSIC / ©. Some pages contain scripture passages.

## Catalogue issues found
- Duplicate titles under different numbers (e.g. 1/804, 359/800, 737/906, 111/918, 723/913, 476/881) — kept as separate entries with cross-reference.
- Index discrepancy: General Index lists “Jesus Is Well and Alive Today” as 932; the page prints it as 933 (932 is “Building Up the Kingdom”). Page wins; flagged for editor.

## Rights
The copyright page reserves all rights and forbids duplication without written permission. Therefore lyrics, arrangements, scanned scores, audio and offline download default to **pending/restricted**, and the app does not reproduce scanned pages.

## What the prototype contains
- `src/content/songbook.ts`: ~42 **metadata-only** entries (number, title, category, topics, first line from the index, PDF page, a few credits). `originalKey.status` is always `unverified`. No lyrics, chords or keys are transcribed.
- Category ranges verified against the General Index and divider pages (tested in `content.test.ts`).
- Four **original demonstration songs** (D-01…D-04), not from the songbook, carry all chord-chart functionality.

## Transcription workflow (Phase 2+)
1. Editor verifies metadata and key against the scan. 2. Lyrics entered with per-language beat anchors. 3. Chords entered as beat events; engine validates parsing and anchors. 4. Second editor reviews against the score. 5. Permissions recorded per content type. 6. Publish.
