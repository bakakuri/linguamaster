# Changelog V15.6 (29 November 2026)

## Added
- Cross-tab Web Locks for Supabase refresh-token rotation and IndexedDB outbox replay.
- BroadcastChannel token-free auth state notification with protected-content reload on logout/account change.
- Atomic transaction for favorite conflict replacement + removal.
- Settings > **სინქრონიზაცია ახლავე** with accurate before/sent/after/conflict counts.
- Diagnostic check for Web Locks and BroadcastChannel availability.
- Reproducible multi-tab mock regression tests and curriculum/module integrity tests.
- Security review, practical Android two-device validation steps, tests and limitations.

## Fixed
- Delayed `SIGNED_IN` notification in tab B could overwrite newer cached credentials during login.
- Cache access used to resolve before IndexedDB writes fully committed.
- Concurrent browser tabs could both replay the same outbox work before server deduplication.
- A browser interruption between enqueueing a favorite resolution and deleting its conflict could result in duplicate decisions.

## Preserved
- Original main header, left navigation, hero banners, shared CSS and PNG assets.
- All 6,938 German records and 467 lesson plans, their IDs and existing Supabase data.
- Existing SRS and server RPCs; `lm-writing-feedback` remains V4.

## Not changed
- No real Android device attached and no claim of real Android test completion.
- No Vercel code deployment.
- No password/security settings updated in Supabase Auth.
