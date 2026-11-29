# V14.6 changes

- Add backend `lm_favorite_operations`, `favorite_revision`, `lm_set_word_favorite_v2` (versioned compare-and-swap; no device-clock ordering for favorites).
- Update offline outbox IndexedDB schema to version 2 with durable conflicts quarantine and on-screen conflict resolution.
- Preserve old SRS/lesson progress and do not auto-overwrite with unsent old-version favorites.
- Add settings conflict list, conflict warnings, updated device diagnostics and app notification hooks.
- Edit 12 specific A1 lesson examples/translations; remove stale phonetic text on sentences that changed.
- Add 3 A1 dialogues, grammar notes and sentence audio controls.
- Update PWA cache to v146 and include new CSS/JavaScript.
- Add tests: `tests/sync-v14-6.mjs`, `tests/verify-v14-6.py`.
- Keep existing header, sidebar, course banners, achievements and all previous graphics unchanged.
