# LinguaOS V18.9 — Backend Activation & Verified QA

## Server (applied to live linguamaster Supabase)
- Applied **original** additive `supabase/008_v18_8_admin_studio.sql` as migration `linguaos_v18_8_admin_studio_additive`.
- Six new tables: studio documents, media metadata, studio theme, support tickets, opt-in client errors, backup-check log.
- Created private `linguaos-media` bucket with allowed MIME types, object size limit and Storage RLS policies.
- Tested Owner-created drafts, published content and client media metadata with transaction-scoped RLS simulations; all test rows rolled back.
- Tested authorized Supabase read-write-delete sync diagnostic without changing permanent learning progress.

## Client
- Blocked delayed account A's progress response from changing account B's lesson completion state.
- Protected Supabase REST calls against auth-account switching during initial request, refresh and retry.
- Protected asynchronous profile, vocabulary, lesson-progress and exercise-attempt reads against cross-account updates.
- Raised Service Worker cache version to `linguaos-v189-backend-qa` and used network-first JS/CSS with cached offline fallback.
- Kept all 6,938 German entries, 467 original lessons, and existing main admin UI/design.

## Operational tooling
- Added encrypted full-backup orchestration (`pg_dump` + actual Storage object binaries and SHA-256 manifests), staging PostgreSQL restore and test-Storage hash verification scripts. **Not executed**: secure DB credentials and disposable test project unavailable.
- Added physical Android Chrome/Firefox 24-step QA protocol. Physical-device E2E **not performed** in this environment.
- Updated cache-name assertions in historical tests; added account-race, offline HTTP, source-integrity regression tests.

## Not in this release
- No PostgreSQL or Storage production restore; no proof of a full recoverable backup.
- No physical Android Chrome/Firefox test and no actual two-device online/offline test.
- No live end-to-end media binary upload and test of signed download URL.
- No GitHub push, Vercel deployment, or secret key exposure.
