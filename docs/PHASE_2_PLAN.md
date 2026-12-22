# Phase 2 plan: production foundations

**Status:** draft for owner review. Planning only. No Phase 2 code is written until you approve this plan and the decisions in §9.
**Approved inputs (22 Dec 2026):** Variation C (Refined Learning Studio) for the app shell, with Variation B rules in Performance mode. Mobile navigation: Home, Songbook, Setlists, Academy, Foundations in the bottom bar; My Library in the menu.

## 1. Goal

Turn the Phase 1 prototype into a real, private, multi-user application. By the end, the church's musicians can sign in. Worship leaders publish official setlists that everyone sees. Musical editors and the spiritual author manage content without touching source code. Every permission is enforced on the server.

Phase 2 builds the foundation the remaining phases depend on. It does not attempt the full product.

## 2. Scope

### In scope
1. **Backend and database:** a production schema covering the entities in spec §42, versioned content, and migrations.
2. **Authentication and server-enforced roles:** guest, musician, worship leader, musical editor, spiritual author, administrator (spec §37). The prototype role switcher is removed from production builds.
3. **API boundary:** the frontend reads and writes through a typed data layer instead of local mock files. The same API serves future native apps.
4. **Official setlists, live:** draft → in review → published → archived, immutable versions, change summaries, "updated since you last viewed" per user. Personal setlists, notes and song preferences are stored per user.
5. **Musical editor workspace (first version):** song catalogue and metadata, source references, sections and lyrics with per-language beat anchors, chord events, named arrangements, difficulty, review checklist, preview. Validation uses the existing music engine.
6. **Spiritual author workspace (first version):** create, edit and submit studies; scripture references; review and publication. No generated text, as now.
7. **Administrator workspace (first version):** users and role assignment, per-type content permissions, publication oversight, audit log.
8. **Content governance:** Draft → In review → Approved → Published → Archived (spec §39), with review records, attribution, permission status and an audit trail.
9. **Installable app shell (PWA):** the app opens and runs without a connection; content offline remains Phase 3 (see §7).
10. **Engineering foundations:** shared packages, CI, automated tests including database permission tests and accessibility checks, and a private staging environment.

### Out of scope for Phase 2
- Real offline content, downloads and sync (Phase 3).
- Licensed Bible text (Phase 3, once licences exist).
- Songbook transcription. Entries stay metadata-only until rights are cleared (§9, Q7).
- Recorded audio, stems and the practice studio engine (Phase 4).
- Push notifications. In-app updates only.
- Native mobile apps. The architecture keeps them possible.
- Payments and public launch.

## 3. Architecture

```
apps/web            React + Vite PWA (current prototype, refactored)
packages/music      the existing src/music engine, framework-independent and unit-tested
packages/content    content types and validation shared by web, server and editors
packages/i18n       message catalogues and helpers
server/             database schema, migrations, access policies, server functions
```

- **Music engine reuse:** the engine is extracted unchanged. It validates editor input on the client and again on the server before publication, for example that every chord parses, sits on an anchor and has a validated guitar shape.
- **Native apps:** shared packages and a plain HTTP/JSON API allow a later React Native app to reuse the music and content code.
- **Data access:** the frontend uses a data layer with query caching. Components never call the database directly, which keeps a clean boundary for offline caching in Phase 3.

### Backend options (decision Q1)

| | A. Managed Postgres platform (e.g. Supabase) **recommended** | B. Custom API server (Node + Postgres) |
|---|---|---|
| Auth | Built in (email magic link, passwords, OAuth) | Separate provider or library |
| Role enforcement | Postgres row-level security policies, testable in SQL | Application middleware |
| File storage (scores, later audio) | Built in | Add object storage |
| Operations burden | Low | Higher (servers, patching, backups) |
| Lock-in | Low to moderate: standard Postgres, exportable | Lowest |
| Fit | Small church team, few maintainers | A dedicated developer team |

I recommend **A**. It enforces permissions in the database itself, so a frontend bug cannot expose restricted content, and it needs the least ongoing operations work. Either option uses standard Postgres, so the schema carries over if you switch later.

## 4. Data model (from spec §42)

Phase 2 turns `docs/DATA_MODEL.md` into a full schema. Key design points:

- **Users and permissions:** `user`, `role`, `user_role` (additive roles), `user_preferences`, `user_instrument` (experience level per instrument).
- **Songs:**
  - `song` is the single shared identity.
  - `song_source` holds verified source data, kept separate from derived musical data.
  - `original_key` carries a verification status and history and is never overwritten silently.
  - Supporting tables: `song_section`, `lyric_line`, `lyric_translation` (with anchors), `arrangement`, `arrangement_version`, `chord_event`, `guitar_chord_shape` (validated), `score_asset`.
- **Setlists:**
  - `setlist`, `setlist_version` (immutable) and `setlist_item`.
  - `personal_setlist`, `rehearsal_note` and `personal_song_preference` are separate tables, so personal data cannot overwrite official data.
- **Education:** `course`, `module`, `lesson`, `lesson_translation`, `quiz`, `exercise`, `learning_progress`.
- **Spiritual content:** `study_topic`, `scripture_study`, `scripture_study_translation`, `scripture_reference`, `bible_translation`.
- **Governance:** `content_permission` (one row per content type, default not granted), `content_attribution`, `content_version`, `review_record`, `publication_record`, `audit_record`.
- **Personal:** `favourite`, `bookmark`. Download, local-version and sync tables are designed now but used in Phase 3.

**Versioning rule:** published content is never edited in place. Each publication creates a new version. Readers see the latest published version; editors work on drafts.

## 5. Security and privacy

- **Server-enforced access:** every table has an access policy derived from `ROLES_AND_PERMISSIONS.md`. Automated tests sign in as each role and assert what it can and cannot read or write.
- **Guest access:** published, permitted content only. Drafts, restricted content and other users' data are never sent to the browser.
- **Restricted content stays restricted:** missing permission means not granted, enforced in policies as well as the UI.
- **Personal data:** collect the minimum (name, email, instruments, preferences). Hosting region and retention are decisions Q2 and Q8. Users can export and delete their account. No analytics without consent.
- **Audit:** role changes, publications and permission changes are logged with who and when.
- **Secrets:** kept in environment configuration, never in the repository.

## 6. Workstreams and milestones

Sizes are relative (S/M/L). Calendar estimates follow once Q1–Q4 are decided.

| Milestone | Contents | Size | Exit check |
|---|---|---|---|
| **2.0 Decisions and setup** | Answers to §9; repository restructure into packages; CI (typecheck, lint, tests, build, axe); private staging | S | CI green on every push; staging URL behind sign-in |
| **2.1 Schema and access policies** | Migrations for §4; seed with demo songs, metadata catalogue, lessons, study outlines; policy test suite per role | L | Each role's read/write matrix passes automated tests |
| **2.2 Accounts** | Sign-in and sign-up, guest mode, onboarding saved to profile, preferences, favourites, progress, personal setlists; migrate a guest's local data on sign-up | M | Prototype journeys work against the real backend |
| **2.3 Official setlists live** | Leader workspace: create, edit, review, publish, archive; versions, change summaries, last-seen tracking; in-app updates page | M | A leader publishes v2 and musicians see "Updated to version 2" |
| **2.4 Musical editor CMS** | Song metadata, sections, lyrics with anchors, chord events, arrangements, validation, preview, review workflow | L | An editor creates a new demo song end to end; invalid chords and misaligned anchors are blocked |
| **2.5 Author and admin CMS** | Study editor and workflow; user and role management; content permissions; audit log | M | Study publication needs review; role changes are audited |
| **2.6 PWA shell and hardening** | Installable app shell; route-level code splitting; performance budget; error reporting; accessibility pass with screen readers; Safari and Firefox | M | Lighthouse PWA installable; 0 axe violations; manual screen-reader check |
| **2.7 Pilot** | Small group of church musicians on staging; feedback; fixes | S | Pilot feedback triaged; go/no-go for Phase 3 |

**Recommended order:** 2.0 → 2.1 → 2.2 → 2.3 delivers visible value early (real setlists). 2.4 and 2.5 can run in parallel after 2.1.

## 7. Phase boundary for offline

The spec says offline access is essential. Phase 2 lays the groundwork:

- an installable app shell that opens without a connection;
- version numbers on all published content;
- a data layer that can be backed by a local cache.

Phase 3 adds IndexedDB content packages, downloads, sync and the full set of offline states. The states are already designed in `OFFLINE_STRATEGY.md`. Moving real setlist downloads into Phase 2 is possible but adds a milestone (decision Q9).

## 8. Quality and testing

- Unit tests: music engine (existing 118 tests, extended), content validation.
- Database policy tests per role (2.1).
- End-to-end tests (Playwright) for the main journeys: guest browse, sign-up, prepare and perform an official setlist, leader publish, editor create and review, author submit.
- Accessibility: axe in CI on key screens, both themes; manual screen-reader passes at 2.6.
- Responsive checks at 320, 390, 768, 1024 and 1440 px per `CLAUDE.md`.

## 9. Decisions needed from you

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| Q1 | Backend approach | A: managed Postgres platform with row-level security | 2.0 |
| Q2 | Hosting provider and data region | A region matching where the congregation lives; private staging only | 2.0 |
| Q3 | Sign-in methods | Email magic link (no passwords to forget), optionally Google | 2.2 |
| Q4 | Who has access during Phase 2 | Invite-only staging for named testers; guest browsing tested on staging | 2.0, 2.7 |
| Q5 | Launch languages | English only for Phase 2; keep Spanish as the test language until a second language is chosen | 2.1 |
| Q6 | Bible translations to license | NIV first; start the licence enquiry now because it has lead time | Phase 3 |
| Q7 | Songbook rights | Begin the permission request now; entries stay metadata-only until granted | Transcription |
| Q8 | Data retention and account deletion policy | Delete on request; remove inactive guest data automatically | 2.2 |
| Q9 | Offline content in Phase 2 or Phase 3 | Phase 3, with the app shell in Phase 2 | Plan |
| Q10 | Nashville numbering in minor keys | Keep numbering from the minor tonic; add the relative-major option as a user preference later | 2.4 |
| Q11 | Named people | At least one musical editor, the spiritual author, one worship leader and one administrator for the pilot | 2.3–2.7 |
| Q12 | Budget ceiling for hosting and services | Free or low tiers during Phase 2 | Q1, Q2 |

## 10. Risks

| Risk | Mitigation |
|---|---|
| Permission mistakes expose drafts or restricted content | Database-level policies with per-role automated tests; deny by default |
| CMS scope creep | First versions limited to the fields above; rich editing deferred |
| Few people to run editorial workflows | Pilot with named people (Q11); keep workflows simple |
| Songbook rights take a long time | Demo and newly added church songs keep the app useful meanwhile |
| Data migration when the schema changes | Versioned migrations; seeded test data; staging first |
| Vendor dependence (option A) | Standard Postgres; schema and data exportable |

## 11. Phase 2 completion criteria

- Real accounts and server-enforced roles, with policy tests passing for every role.
- Official setlists published by a worship leader and seen by musicians, with versioning and change indication.
- An editor can add and review a song with chords and anchors without changing code; invalid musical data cannot be published.
- The author can submit a study for review; nothing spiritual is generated by the system.
- Installable app shell; CI green; 0 axe violations on key screens; pilot feedback collected.
- Documentation updated (data model, roles, deployment and operations notes).
