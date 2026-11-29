# QA — LinguaOS V18.2 (2026-11-29)

## Confirmed in this environment

- ✅ Node syntax check: all project JavaScript files and `sw.js`.
- ✅ `tests/v18-2-learning-suite.test.mjs`: adaptive SRS ranking, CEFR exam, readiness, acoustic traits, encrypted backup round-trip, wrong-password failure and app integration.
- ✅ `tests/v18-2-security-audit.mjs`: client secret patterns, CSP+headers, per-account IndexedDB keying, encrypted backup metadata, worker request filtering.
- ✅ `tests/v18-2-integrity-performance.mjs`: all 6,938 IDs, 467 lessons and 18 actual JSON-based questions. 124 service-worker precache paths exist. Placement deck: 6,186 B; full vocabulary 10,183,661 B (~0.06% of the size).
- ✅ Previous regressions: V16.9 functional, V17.0 practice, V17.1 features, V17.2 authorization, V17.3 mobile cards, V17.4 cleanup and V17.5 owner settings/motion. Historical tests with hard-coded cache versions were updated to accept new cache identifiers.
- ✅ V17.5 ZIP comparison: 226 original content, media and Supabase files are byte-identical. No 6,938 words, 467 lessons or 27 existing modules removed.
- ✅ Isolated Chromium `set_content` visual preview: 320/360/390/430/768/1100 CSS px, no horizontal document overflow; five tabs render.
- ✅ Local ThreadingHTTPServer: index, app JS, learning hub JS, placement JSON and SW all returned HTTP 200.
- ✅ Supabase read-only verification (project `linguamaster`): 12 public tables, all with RLS; owner role still exists. No live SQL writes by this task.

## Not completed / not proven

- ❌ Full logged-in browser E2E: container Chromium `file://` navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR`; isolated `set_content` tests are not a substitute.
- ❌ Physical Android microphone, Android Firefox/Chrome, battery/performance/FPS and low-memory stress testing.
- ❌ Specialist acoustic-phoneme scoring: browser speech transcription and RMS/voiced-pause detection do **not** verify phonemes or accent. V17.9 is an acoustic-practice foundation, not certified pronunciation scoring.
- ❌ Full database disaster recovery: encrypted backup covers only learner-side plan / assessment snapshots, not Supabase Auth/database. Supabase automated backups, retention and restore drill still required.
- ❌ Complete adversarial penetration test (RLS, injection, XSS, dependencies, hosted headers) and external security review.
- ❌ Continuous offline usage from a brand-new, never-logged-in device. First auth/material download requires a network connection.

**Conclusion:** ZIP can be tested and staged, but production-grade, error-free operation is not certified until these external checks are completed.
