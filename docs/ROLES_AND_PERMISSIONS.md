# Roles and permissions

> Phase 1 roles are **simulated** with a switcher in Settings (and `?role=` for review). This is not security. Production authorisation will be enforced server-side.

| Capability | Guest | Musician | Worship leader | Musical editor | Spiritual author | Admin |
|---|---|---|---|---|---|---|
| Browse published songs, lessons, studies | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Favourites, progress, preferences | device only | ✓ synced | ✓ | ✓ | ✓ | ✓ |
| Personal setlists & private notes | — | ✓ | ✓ | ✓ | ✓ | ✓ |
| View official published setlists | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| View draft / in-review official setlists | — | — | ✓ | — | — | ✓ |
| Create, edit, publish, archive official setlists | — | — | ✓ | — | — | ✓ |
| Edit song metadata, lyrics, chords, arrangements | — | — | — | ✓ | — | ✓ |
| Approve musical content | — | — | — | ✓ (not own work) | — | ✓ |
| Write / revise studies | — | — | — | — | ✓ | ✓ (no authoring) |
| Manage users, roles, content permissions, translations | — | — | — | — | — | ✓ |

Notes: roles are additive (a musician may also be a leader). Restricted navigation is hidden without the role and routes show “restricted workspace” if opened directly. Content-type permissions (lyrics, arrangements, score, audio, offline) are independent of user roles and never default to granted.

## Workflows
- **Setlist:** Draft → In review → Published (new immutable version, change summary, notifications, downloads marked “update available”) → Archived.
- **Musical content:** Draft → In review (checklist: chords verified, anchors pass, shapes validated, key confirmed, provenance, permissions) → Approved → Published.
- **Study:** Outline → Draft (author) → In review → Published; translations prepared separately and approved by the author.
