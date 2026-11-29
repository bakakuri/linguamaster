# QA REPORT V18.7 — 2026-11-29

## Verified here
- All JS syntax checks: passed.
- Original V18.2 core suite: passed (adaptive SRS, crypto backup roundtrip, placement, performance).
- New V18.7 module: 6 CEFR levels × 6 original mock tasks (reading/listening 4 graded, writing/speaking 2 manual); passed.
- Media WAV encoder: 16kHz 16-bit mono RIFF header and sample count; passed.
- Azure provider result parser rejects missing/out-of-range scores; passed with synthetic response (not real provider).
- Older regressions: V17.0 practice, V17.1 admin, V17.2 RLS contract, V17.3 mobile fixes, V17.4 UI, V17.5 owner/motion; passed using Node --experimental-vm-modules.
- PWA version update and exam/per-user IndexedDB key tests: passed.
- Isolated Chromium page.set_content rendering of B2 mock exam: 320/360/390/430/768 CSS px without document horizontal overflow; passed.
- Full page.goto loopback Chromium: **BLOCKED** with ERR_BLOCKED_BY_ADMINISTRATOR at all 5 tested widths.
- Bash syntax check on backup script: passed (actual pg_dump, encrypted backup, restore **not executed**).
- Live Supabase **READ ONLY** at audit time: 3 auth users, 3 profiles, 87 events, one owner, 12 public tables with RLS enabled, no dropped rows.

## Security audit observations
- Supabase advisor reported 3 public SECURITY DEFINER RPCs executable by `authenticated`: `lm_admin_metrics_v175`, `lm_admin_users_v175`, `lm_admin_set_role_v175`. Each performs explicit owner authorization in its body; this is a warning to review, NOT an established exploit. See https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable.
- Supabase Auth leaked-password protection was disabled in advisor output. Recommend enabling if plan supports it: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection.
- Existing RLS is enabled on all 12 public tables, but that alone does not constitute a full penetration test.
- Optional phoneme Edge function NOT deployed; optional rate-limiting migration NOT applied. No provider keys supplied or distributed.

## Not verified / cannot claim completed
- Physical Android Chrome/Firefox E2E, page-by-page click matrix, Web Speech support, actual microphone behavior and native battery/performance.
- Live Supabase database backup or restoration from a backup: no privileged backup credentials or disposable restore environment available.
- Real Azure Speech phoneme score, provider latency, consent/legal retention and production rate-limit behavior.
- Official Goethe/CEFR exam-equivalence, full duration, examiner-calibrated free response scoring, accredited certificate.

**Release classification:** TEST CANDIDATE. No production deployment. Do not represent as error-free or fully certified.
