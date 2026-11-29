# Test Report — V15.1

## Scope and environment
- Static files inspected in container; JS parsed by Node; Python JSON & lesson-integrity checks.
- Chromium Playwright used a **self-contained HTML harness with mocked IndexedDB and mocked Supabase API**, because real local/network URLs were blocked by the test environment (`ERR_BLOCKED_BY_ADMINISTRATOR`).
- **No real Android, production Vercel or authenticated Supabase end-to-end test was completed.**

## Passing tests
- 6,938 unique IDs across A1–C2, 467 lesson plans, all vocabulary entries in lesson plan exactly once.
- 18 distinct themes, six per advanced level: text, Georgian summary, 3 keywords, a multiple-choice question and production prompts.
- 18 selective QA edit records align with JSON changes. No word IDs changed.
- All JavaScript files and service-worker JS pass `node --check`.
- Auth mock: login and SPA mount; vocab view active.
- Vocabulary card heights: 320px → 199px; 390px → 199px; 768px → 242px; 1280px → 242px. (At 461–760px viewport: CSS target 212px.)
- No horizontal overflow at 320/390/768/1280px across vocabulary, B2, C1 and C2 lesson views.
- Topic question feedback, options disable after answering; reference transcript word match works and never creates a pronunciation grade.
- Existing B2/C1/C2 4-question grammar quizzes and existing writing/speaking structural checks pass regression tests.
- No unhandled runtime page errors observed in the inline harness.
- 92 PWA precache entries exist on disk.
- Consent-required evaluation helper rejects non-consented requests, prohibits raw audio bytes and yields no numeric claimed score.

## Not verified
- Live Supabase Auth / RLS from an actual logged-in Android user.
- Offline cache on a real installed Android PWA.
- Real SpeechRecognition accuracy or phoneme scoring; phoneme scoring does not exist yet.
- Human linguist verification of the 18 corrected examples or full 6,938-word dataset.
