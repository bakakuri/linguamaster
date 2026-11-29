# LinguaOS V15.4 — Test report

## Verified locally
- `node tests/v15-4-german-corpus.test.mjs`: 123 *hand-curated, labeled* German sentences — 55 labeled erroneous, 68 labeled acceptable. Correct classification on **this small fixed corpus**: 55/55 detected and 68/68 not flagged; this is not an independent measure of real-world recall/precision.
- Unlabeled scan of 6,938 vocabulary example sentences: 0 triggered these exact narrow rules. This does **not** prove those examples are linguistically correct.
- All JS modules: `node --check`; JSON data integrity: 6,938 words / 467 lessons.
- Mocked Edge Function test: Auth required, consent required, rate limit respected, metadata excludes original text, GET readiness is authenticated.
- Browser *inline simulated* test: 320, 390, 768, 1280px; no horizontal overflow, consent gate, grammar hint card, speech transcript comparison; no JavaScript errors.
- Regression: existing SRS/outbox code hash-identical to V15.3; legacy synchronization scenarios pass.
- Supabase connector: `lm-writing-feedback` Edge Function V3 deployed, ACTIVE, verify_jwt=true. Supabase Security Advisor still warns about disabled leaked-password protection.

## Not verified
- Real user Android Chrome sign-in, live Auth/Edge POST/GET with an actual session, browser microphone, two actual Android devices, end-to-end RLS cross-user test.
- General grammar proficiency, actual acoustic pronunciation grading, CEFR-level judgment.

## Environment issue
- Direct `http://localhost` browser navigation was blocked by test environment policy. Inline self-contained browser assets and mock API were used for layout/integration checks; this distinction matters.

## Security note
- Full texts are sent to Edge Function only on consent and aren't persisted in the application database; request metadata is saved with RLS. The server has a quota of 30 requests / 24 hours per authenticated account.
