# LinguaOS V18.9 — QA results and limitations

**Date:** 2026-11-29. **Status:** Integrated backend migration + local regressions PASS; full Production Readiness NOT VERIFIED.

## Actual live Supabase operations

| Check | Result |
|---|---|
| Migration `linguaos_v18_8_admin_studio_additive` | APPLIED, visible in migration history |
| Previous users/profiles/events/owner before migration | 3 / 3 / 87 / 1 |
| Same user/profile/event/owner count immediately after | 3 / 3 / 87 / 1 |
| New `lm_studio_documents`, `lm_media_assets`, `lm_studio_theme`, `lm_support_tickets`, `lm_client_errors`, `lm_backup_checks` tables | CREATED |
| New Supabase `linguaos-media` storage bucket | PRIVATE, created |
| All 18 app (`lm_*`) public tables | RLS ENABLED |
| Studio & media policies | 13 new public RLS policies + 3 storage policies |
| Owner can create/read draft and publish; student cannot see draft or insert | PASS within explicit SQL `ROLLBACK` |
| Student can read published lesson or media metadata | PASS within explicit SQL `ROLLBACK` |
| Owner draft version increment | PASS in SQL transaction |
| Sync diagnostic under authenticated test context | `authenticated=true`, `write_read_delete=true`, `permanent_progress_changed=false` |
| Live binary upload/sign/download | NOT TESTED (no actual object uploaded) |

Live tests used temporary Postgres transactions with `ROLLBACK` and did not leave test lessons or media metadata.

## Local code and source integrity

| Check | Result |
|---|---|
| German lexical items | 6,938 preserved (A1 2,133; A2 691; B1 1,037; B2 1,087; C1 1,296; C2 694) |
| Source datasets/PNG/assets and prior SQL files compared with V18.8 | 230 byte-for-byte identical |
| JavaScript `.js`/`.mjs` syntax | 114/114 PASS |
| Service Worker offline assets | 135/135 HTTP 200 |
| V16.9 session/route regression | PASS |
| V17 practice, speaking/listening and SRS regressions | PASS |
| V17.5 Owner/motion and V18.8 Studio regressions | PASS |
| V18.2 adaptive learning / encrypted local backup | PASS |
| V18.7 mock exam contract | PASS |
| V18.9 delayed A→B account progress and language race tests | PASS |
| V14.6 two-device optimistic conflict tests | PASS in deterministic mock |

Two legacy tests depended on previous literal Service Worker cache identifiers and were updated to the new V18.9 identifier without changing their other assertions. The older V14.4 sync test remains obsolete and was NOT counted as a successful test.

## Not completed and WHY

1. **Full PostgreSQL + Storage backup/restore:** Secure privileged production DB connection, private production Storage secret and a disposable separate restore environment were not accessible through available safe tools. The new scripts are prepared, but *not run*. Existing Supabase Management backups (if enabled) could not be verified from this connector.
2. **Android Chrome/Firefox E2E:** There is no attached physical Android device, `adb` transport, or mobile browser control. Chromium Android emulation's application navigation on five viewports returned `ERR_BLOCKED_BY_ADMINISTRATOR`. A manual 24-step device plan was added.
3. **Actual two-device disconnected editing:** The deterministic IndexedDB/Supabase integration mock passes and live read/write/delete diagnostic passes. Conflict handling against two **actual phones**, intermittent connectivity and browser cache eviction is not yet certified.
4. **Security:** The Supabase advisor reports 3 callable Security Definer RPCs and disabled leaked-password protection. Owner checks were manually verified, but security lints are not cleared. No outside penetration test, anti-spam abuse test, large import stress or live Storage binary ACL test was conducted.
5. **Deployment:** ZIP was built; GitHub and Vercel were not changed. Any newly added client code is not yet live at the existing site URL.

## Final release decision

**NOT Production-certified** until: encrypted backup + isolated restoration verified, full Android Chrome and Firefox QA checked, actual two-device conflicts tested, Storage binary access tested, lints reviewed, and published deployment monitored.
