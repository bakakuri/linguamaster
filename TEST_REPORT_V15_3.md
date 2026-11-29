# V15.3 Test report

## Verified

- Node unit tests: 11 German example cases and 5 transcript alignment cases — pass.
- Existing V15.2 edge handler simulation with experimental TS loader: JWT check, explicit consent, quota, metadata-only storage — pass.
- Response contract: no invented CEFR, acoustic or pronunciation score — pass.
- Inline headless Chromium: authenticated **mock**, server **mock**; UI consent gate, server grammar feedback, microphone-free speaking text comparison — pass.
- Responsive layout tested at 320, 390, 768, 1280px: no horizontal overflow — pass.
- Data integrity: 6,938 words, 467 lessons preserved. 16 editorial examples changed; IDs unchanged.
- Shared shell / sidebar / banner / SRS / offline sync code byte-identical to V15.2.
- Supabase dashboard: `lm-writing-feedback` V2 `ACTIVE`, `verify_jwt=true`. This is deployment verification, not a successful Android E2E request.

## Not verified / remaining

- Real Android account invocation of the Edge Function, provider speech recognition, PWA offline + multi-device sync not tested from this environment.
- Grammar coverage only limited explicit patterns; false positives/negatives are possible.
- Real phonetic/acoustic grading, free-essay grammar accuracy and independent native-speaker certification unavailable.
- Historical `tests/verify-v14-5.mjs` expects 20 lessons and is obsolete after V14.9 467-lesson change; not used as a current regression assertion.
- Supabase security advisor reports leaked-password-protection warning; no automatic auth setting change was made.
