# Offline strategy

## Phase 1 (simulated, honest)
No service worker and no real caching. `useSimulatedDownload` and the “Simulate offline” toggle drive visible states only. Every such surface carries a Simulated label.

States shown consistently via `OfflineBadge`: Online · Offline · Available offline · Not downloaded · Downloading · Update available · Sync pending · Sync failed · Download restricted.

## Target design (Phase 3)
- **What can be downloaded:** official setlists (with all referenced arrangements), individual songs/arrangements, lessons, studies. Only where the `offline` permission is granted; otherwise “Download restricted”.
- **Storage:** service worker for the app shell; IndexedDB for structured content (songs are small JSON); versioned records. Storage use shown and removable per item.
- **Versioning:** each downloaded item stores its version. When online, newer versions show “Update available”; users update explicitly or automatically outside performance.
- **Performance safety:** updates are never swapped in during performance mode; an indicator shows that one is waiting.
- **Sync of user data:** favourites, notes, personal setlists and progress are queued while offline (“Sync pending”), retried, and reported if they fail (“Sync failed”). Conflicts: last-write-wins per field for preferences; personal setlists merge by item id.
- **Licensing:** offline content may need expiry/re-validation if rights holders require it.
