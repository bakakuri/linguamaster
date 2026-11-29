# LinguaOS V17.2 — Verification & limitations

**Date:** 2026-11-29. **Supabase project:** `linguamaster` (`ezqyjcfngcpfeikzdqcu`).

## Live migration: PASS

- `004_v17_1_gamification_analytics_admin.sql`: executed on the real connected Supabase project, success.
- `005_v17_2_owner_access_and_timestamps.sql`: executed on the same project, success.
- Confirmed `lm_admin_roles`, `lm_content_overrides`, `lm_daily_game_v171(text)` exist.
- Confirmed RLS enabled on new tables and existing profiles.
- Confirmed owner-only profile policies (two policies) and updated-at trigger (one trigger).
- Confirmed 2 existing profiles and 40 original study events still present; 0 real admins and 0 content overrides after tests.
- **No user has been assigned an owner/editor role**. This requires verified identification of one of the two existing users.

## Live transactional authorization checks: PASS

- Unprivileged authenticated identity could not see unpublished editorial override or other users' admin roles.
- Temporary owner could read the private draft and both learner profiles.
- Temporary editor could read the private draft but could see only their own learner profile; attempt to update other learners matched zero rows.
- Daily mission RPC returned expected JSON keys under the authenticated role.
- All temporary roles, test edits and data changes were in transactions ended with `ROLLBACK`; no persisted test data remained.

## Local code and data: PASS

- `node --experimental-vm-modules tests/v17-2-security.test.mjs`
- `node --experimental-vm-modules tests/v17-1-features.test.mjs`
- `node --experimental-vm-modules tests/v17-1-render.test.mjs`
- `node --experimental-vm-modules tests/v17-practice.test.mjs`
- `node --experimental-vm-modules tests/v16-9-functional.test.mjs`
- `python tests/v17-integrity.py <V17.1 ZIP>` — 6,938 vocabulary IDs, 467 lessons, 27 modules, 228 original source/assets/SQL resources byte-identical; 51 JavaScript files valid; 111 PWA precache entries.
- `python tests/v17-http-smoke.py` — 116 local HTTP resources gave 200 and non-empty content.

## BLOCKED / not completed

- Chromium Playwright browser test blocked by environment policy: `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR` on local loopback URL. **This is not a passing E2E test.**
- No physical Android device or real Android microphone available in the tool environment. Manual Android checklist included.
- No real login with account credentials (not requested or available); final live UI admin grant and edit workflow awaits a verified owner account.
- GitHub/Vercel deployment not modified; user data not migrated or wiped.

## Security notes

- The public browser key is publishable, not `service_role`. It still requires effective RLS.
- This is not a security certification. Re-run database advisors and manual browser tests when assigning roles and deploying.
- Keep a database backup before future schema changes and confirm intended owner UUID out-of-band.
