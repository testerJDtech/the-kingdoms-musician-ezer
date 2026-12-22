# Setlist architecture

## Two kinds
| | Official | Personal |
|---|---|---|
| Owner | Worship leader | Individual musician (signed in) |
| Visibility | Published → everyone; drafts → leaders/admin | Owner only |
| Editable by musicians | No (read-only) | Yes: create, rename, add, remove, reorder, delete |
| Key | Official service key per item | Any key |
| Versioned | Yes, immutable versions with change summary | No (updated timestamp) |

## Official setlist item
`songId`, `arrangementId`, `key` (sounding), `tempo`, `instructions`, `transition`. Metadata-only songs may appear (e.g. a hymnal entry) with an instruction to play from print.

## Rules
1. Opening a song from an official setlist (`?setlist=&item=`) applies the official arrangement and key. The musician may practise in another key: a caution shows the difference and a “Reset to official key” action.
2. Personal preferences (saved key, capo, voicing) **never overwrite** official values, and official values never overwrite saved personal preferences outside the setlist context.
3. Private notes are stored per user per item (`setlistId:index`) and never alter the setlist.
4. **Change indication:** the app records the last version each user saw. If the current version is newer, Home and the setlist show “Updated to version n” and the change summaries since then.
5. **Downloads:** a downloaded setlist records its version; a newer published version marks it “Update available”. Updates are **never applied during performance**; performance shows a held-update indicator.
6. Archived setlists remain viewable read-only.

## Performance mode
Full screen, own appearance (dark/light/high contrast), adjustable chord and lyric size, auto-scroll, section jump bar, previous/next song, arrow/PageUp/PageDown keys (page-turner pedals), two columns on landscape tablets, transitions shown between songs. Wake lock and pedal configuration are deferred.
