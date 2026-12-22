# Discovery — Phase 1

Product brief, personas, assumption register and risks. Source assessment: [SONGBOOK_SOURCE.md](SONGBOOK_SOURCE.md). Requirements: [PRODUCT_SPEC.md](PRODUCT_SPEC.md) (authoritative).

## Product brief

**The Kingdom’s Musician Ezer** is a companion for church musicians built on three equal pillars:

1. **Spiritual growth** — scripture studies on the heart, conduct and responsibilities of musicians, written by the church’s spiritual author.
2. **Music education** — structured courses, a free reference library and practical exercises for piano, guitar and bass.
3. **Preparation & performance** — the songbook, arrangements, transposition, official and personal setlists, and a stage-ready performance mode.

Primary users are volunteer musicians of mixed ability who prepare on a phone and play from a tablet. Content is curated: songs, arrangements and studies are authored and reviewed by named roles, never generated.

**Phase 1 goal:** validate architecture, information design and the visual system with an interactive prototype before any production build.

## Personas

| Persona | Context | Primary needs | Design consequences |
|---|---|---|---|
| Ama — Sunday keyboardist | Intermediate piano, beginner bass; prepares on phone, plays from tablet | Correct key, basic voicings, clear modulations, offline reliability | Per-instrument level; basic voicing default; key-change markers; offline states |
| Daniel — new guitarist | Complete beginner | Capo help, validated shapes, plain language | Capo suggestions; engine-validated diagrams; beginner arrangements |
| Grace — worship leader | Plans weekly services; changes keys for singers | Publish versioned setlists; communicate changes | Draft → Review → Published → Archived; change summaries; version badges |
| Musical editor | Transcribes and reviews | Structured chord entry, validation, provenance | Beat-anchor editor; review checklist; provenance fields |
| Spiritual author | Writes studies | An editor that never writes for them | Placeholders only; review workflow; translation preview |
| Guest | Visitor / other congregation | Browse without an account | No forced sign-in; device-only saving with clear notice |

## Assumption register

| # | Assumption | Status | How to validate |
|---|---|---|---|
| A1 | Musicians mostly prepare on phones and perform on tablets | Assumed | Survey the music ministry |
| A2 | Piano, guitar and bass are the launch instruments | From spec | — |
| A3 | English is the launch language; Spanish is only a provisional demo language | Assumed | Confirm launch languages |
| A4 | NIV is the default translation; licensed text will be obtained later | From spec | Licence negotiation |
| A5 | Songbook reproduction rights are **not** yet granted | Assumed (copyright page reserves all rights) | Written permission from the rights holder(s) |
| A6 | Most songbook entries need full transcription to become chord charts (source is mostly SATB) | Observed in source | Editor sampling |
| A7 | Minor keys are numbered from the minor tonic in Nashville view | Decision, open to change | Ask the band leaders |
| A8 | Six-accidental key ties spelled F♯ major / E♭ minor | Decision | Editor review |
| A9 | Worship leaders own official keys; musicians may practise in any key privately | From spec | — |
| A10 | Bluetooth page turners send arrow/Page keys | Common, unverified per device | Device testing |
| A11 | Variation C is acceptable as the app-shell direction | Confirmed by owner, 22 Dec 2026 | — |

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Copyright / permissions for lyrics, arrangements, scans, audio | Cannot publish content | Independent permission per content type; default not granted; metadata-only catalogue until cleared |
| Transcription effort (image-only, mostly SATB source) | Slow content growth | Editor workflow with validation; prioritise by usage; no OCR assumptions |
| Musical errors (wrong chords/spelling) in live worship | Loss of trust | Engine tests; review states; shapes validated by sounding notes; provenance |
| Fabricated or generated spiritual content | Doctrinal harm | Placeholders only; author-only editing; content guidelines |
| Offline failure during a service | Disruption | Explicit download states; updates never applied mid-performance |
| Over-scoped Phase 2 | Delay | Roadmap phases; deferred list kept explicit |
| Translation drift between languages | Misleading lyrics/teaching | Language-specific anchors; reviewed translations; fallback labelled |
