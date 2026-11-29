## V16.0 — German curriculum

See CHANGELOG_V16_0.md.


## V15.5 — Android/Supabase sync diagnostics and independent grammar QA
See `CHANGELOG_V15_5.md` for the full breakdown.

> **V15.4:** [CHANGELOG_V15_4.md](CHANGELOG_V15_4.md)

## V14.7 — A1 grammar and dialogue enrichment

See `CHANGELOG_V14_7.md` and `README_V14_7.md`.

## V14.3 — thematic lessons and offline outbox
- Rebuilt 120 lesson assignments from existing source vocabulary; prioritized A1 thematic order and part-of-speech groupings in A2–C2.
- Fixed duplicated exact surface forms within a lesson and three documented curation/correction items.
- Added durable per-account IndexedDB mutation outbox and local snapshots; replay on reconnect; deterministic UUID-based idempotency for review/event inserts.
- Added `sw.js` and shell/A1 precache; visited level JSON is runtime-cached.
- Added compact vocabulary sync status, transparent pronunciation labels and QA report.
- Kept the existing header, sidebar, banner and UI identity unchanged.

# Changelog

## V11.0
- Vocabulary mobile flashcard height from 150px to 173px (15.3% increase).
- Added achievements view according to supplied mobile mockup: stats, CEFR progress, recent goals, collectible achievement cards.
- Added 16 individually cropped transparent PNG assets from the supplied asset atlas.
- Added interactive award detail dialog, expanded awards, keyboard dismiss, and per-session exercise count tracking.
- Kept shared header, navigation, course banner, lessons and existing exercise modes unchanged.

## v12.0 — Progress Dashboard
- Replaced the progress-page placeholder with functional responsive dashboards and charts.
- Header, sidebar, and internal page banner remain unchanged.
- Time-range selector swaps illustrated graph datasets without remounting shared navigation.
- Live figures derive from existing local session demo counters; where historical data does not exist, charts explicitly label illustrative series.
- Progress reference images preserved in assets/progress/reference-*.png; interactive charts rendered in CSS and Canvas, not flattened images.


## V13 — ხუთი განახლებული გვერდი
- მოსმენა, საუბარი, ქვიზი, გრამატიკა და პარამეტრები — ახალი ვიზუალი/ქმედებები მოწოდებული ნიმუშების მიხედვით.
- 16 იზოლირებული PNG მეექვსე გამოსახულებიდან; ჰედერი, ნავიგაცია, ბანერის კომპონენტი შენარჩუნებულია.
- ახალი კოდი Vanilla JS ES Modules + scoped CSS.

## V14.0 — Supabase Stage 1
- Connected to the new Fullstack `linguamaster` Supabase project, not the old `4.6` or Peera projects.
- Added first-party vanilla JS Supabase Auth/REST integration with IndexedDB session persistence.
- Added protected user profiles, word learned/favorite flags, lesson completions and study-event logging.
- Fixed zero-progression fallback: new accounts start at real 0%, and A1 progress derives from distinct completed lessons.
- Kept the existing layout components, assets and other pages intact.
- Added schema migrations, integration test and deployment instructions.

## V14.1 — Unified Supabase progress / activity
- Read-only RLS-aware progress RPC added to the `linguamaster` Supabase project.
- Real lesson completion, learned words, exercise/quiz statistics and day-by-day activity in dashboard and achievements.
- Lesson locking corrected (sequential, no automatically completed first lesson).
- Grammar/listening/speaking/exercises now record relevant completion events.
- Daily goal uses actual study activity, configurable in Settings.
- Existing header/navigation/banners and frontend framework constraints preserved.

## V14.2 — 2026-11-29
- Imported 6,871 original German A1–C2 records and carried over 67 distinct earlier demo words as non-destructive source-backed level JSON (6,938 total).
- Added 20 lessons per German CEFR level, 15 words with source examples and 5 check questions each. Lesson completion requires >= 4 correct.
- Added four-grade SRS logic, due queue, upcoming reviews, source-preserving word IDs and Supabase-backed review tracking.
- Applied additive migration `linguamaster_stage_v14_2_srs` to the linguamaster Supabase project: SRS metrics and RLS-protected review history table.
- Retained the prior header, navigation, hero/banner assets, dashboards and other pages.
- Completed static, mocked browser and database schema tests; Android/real account and pedagogical proofreading remain.

## V14.4 — conflict-safe synchronization & linguistic QA
- Introduced three `SECURITY INVOKER` Supabase RPC operations for favorite changes, SRS reviews and lesson completions.
- Made SRS/history writes atomic, idempotent by UUID and deterministic under out-of-order client timestamps.
- Separated favorite fields from review state; favorite changes ordered by timestamp and operation UUID.
- Converted old queued V14.3 word and lesson operations to the new RPC protocol during flush.
- Added pull-to-current-state on foreground resume and internet reconnection.
- Bumped Service Worker cache to `linguaos-v144-static` without changing page visuals.
- Reviewed all 6,938 German vocabulary items, removed 1,883 invisible IPA formatting characters with a reversible log; remaining linguistic QA warnings retained for human review.
- Added an independent simulated Node sync integration test and explicit security limitations.

## V14.5 — Android diagnostics and QA visibility
- Settings device diagnostic action with live API probes and sanitized copyable report
- New RLS-aware live RPC `lm_device_diagnostics` (read-only), only for signed-in accounts
- Fixed PWA precache omission for v14.3 offline styling; version bumped to v145
- Source-derived QA flags for 3,292 German words and contextual warnings in lessons
- No redesign to global shell, banners, header or sidebar
