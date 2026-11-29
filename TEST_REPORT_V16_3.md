# LinguaOS V16.3 — Test report

**Source:** the uploaded V16.2 ZIP. **Environment:** local Python/Node runtime. The report distinguishes automated checks from unavailable real browser/cloud checks.

| Test | Result | Evidence / coverage |
|---|---|---|
| V16.2 → V16.3 word and lesson integrity | **PASS** | `tests/v16-3-integrity.py`: all 6,938 IDs, categories, levels and 467 lesson records identical in order and assignment; only allowlisted A1/A2 fields changed. |
| Editorial log and source coverage | **PASS** | 1,397 edited A1/A2 pairs, 3 noun forms, unique source IDs, 1,400 ledger items. |
| A1/A2 old placeholder pattern checks | **PASS under targeted rules** | 0 remaining pattern matches and 0 `generic_example` flags in A1/A2, not a universal linguistic validation. |
| Browser TTS unit test | **PASS** | normal rate 0.88, slow rate 0.7, German voice selection, missing API/error handling. `tests/v16-3-pronunciation.test.mjs` |
| JavaScript parse and relative imports | **PASS** | updated `node --check` modules and `tests/v15-6-integrity.py`; 43 ES modules and worker. |
| V16 curriculum metadata and modules | **PASS** | `tests/v16-integrity.py`, `tests/v16-runtime.mjs`: 27 modules, 467 mapped lessons and 6 level metadata. |
| German grammar baseline | **PASS** | `tests/v15-4-german-corpus.test.mjs` (123 fixed cases), `tests/v15-3-grammar.test.mjs` and `tests/v15-2-engine.test.mjs`. |
| Static site HTTP and offline precache URLs | **PASS** | `tests/v16-3-static-smoke.py`: 12 HTTP 200 responses, 99 precached paths exist. This does *not* test actual offline caching inside a browser. |
| Old Node IndexedDB integration | **BLOCKED** | `tests/integration.mjs` throws `Offline storage is unavailable`; test runner lacks IndexedDB. |
| Historic `verify-v14-8.mjs` | **OBSOLETE ASSERTION** | Expects 20 A1 lessons whereas this later corpus contains 143; not meaningful for V16.3. |
| Live Supabase / Vercel / real Android voice / offline browser E2E | **NOT RUN** | No authenticated services or suitable browser test session used. |

## Editorial quality limitations

- Manually drafted examples were not independently proofread by a native German professional. The sample may contain CEFR vocabulary/grammar beyond the given level.
- A1 1,215 + A2 577 = **1,792** records have no verified *sentence-level* written phonetic transcription. The TTS buttons are not IPA generators.
- Upper-level flags not part of scope: B2 417 and C2 278 `generic_example` QA tags; those flags require manual review, not automatic deletion.
- The source itself is not certified as equivalent to official Goethe / CEFR vocabulary lists.

## Re-run commands

```sh
python tools/audit_v16_3.py
python tests/v16-3-integrity.py /path/to/LinguaOS_V16_2_PRONUNCIATION_EDITORIAL.zip
python tests/v16-3-static-smoke.py
node --experimental-default-type=module tests/v16-3-pronunciation.test.mjs
python tests/v15-6-integrity.py
python tests/v16-integrity.py
node --experimental-default-type=module tests/v16-runtime.mjs
```
