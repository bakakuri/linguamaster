# LinguaOS V16.2 — test report (2026-11-29)

## Tests passed

1. `python tests/v16-2-integrity.py` — **PASS**: 6,938 IDs and 467 ordered lessons preserved; actual V16.1 ZIP comparison confirms only allowlisted changes; 310 context examples + 31 selected IPA changes logged.
2. `python tests/v15-6-integrity.py` — **PASS**: all six CEFR levels, all lesson allocations, static JavaScript parser and module import resolution.
3. `python tests/v16-integrity.py` — **PASS**: 27 modules and source ID equivalence to V15.6.
4. `python tests/integrity-v15-1.py` — **PASS**: earlier targeted topic and source-data contracts.
5. `node --experimental-default-type=module tests/v16-runtime.mjs` — **PASS**: 6 levels, 27 modules, 467 lessons, curriculum goals and all example anchors.
6. `node tests/v15-4-german-corpus.test.mjs` — **PASS**: 123 narrow test examples; 100% precision/recall on the supplied limited test corpus only, **not** language proficiency or full corpus certification.
7. `node tests/v15-3-grammar.test.mjs` — **PASS**: 11 narrow grammar and response contract checks.
8. `node tests/v15-3-speech.test.mjs` — **PASS**: 5 transcript alignment contract scenarios; **not** acoustic assessment.
9. `node tests/v15-2-engine.test.mjs` — **PASS**: focused engine/consent behavior.
10. `node tests/assessment-contract-v15-1.mjs` — **PASS**: assessment contract.
11. `python tools/audit_v16_2.py` — **PASS**: generates A1/A2 review CSV and all-level audit summary; remains heuristic.
12. Historic `tests/v16-1-integrity.py` — intentionally **SKIP** on V16.2 because it checks a V16.1-only snapshot.

## Blocked and failed

- `python tests/v16-browser.py` — **BLOCKED** by administrator policy `net::ERR_BLOCKED_BY_ADMINISTRATOR` for `http://localhost:8600`; **not evidence of a frontend failure**, but no visual E2E pass is claimed.
- An alternative Chromium `file://` attempt — **BLOCKED** by the same environment policy. No mobile screenshots were produced for this revision.
- `node tests/integration.mjs` — **FAIL** in older Node-only integration harness: browser-dependent `js/core/supabase.js` invokes `window.addEventListener` with no Node `window` global. Previous V16.1 had the same unpassed test.
- **NOT EXECUTED**: live Android, live Supabase user / permissions, Vercel, GitHub, real speaker acoustics and native-speaker full corpus review.

## Quantified remaining work

| Item | Count |
|---|---:|
| Total word records, unchanged | 6,938 |
| Total lessons, unchanged | 467 |
| New A1/A2 contextual examples | 310 |
| Selected A1 IPA/phonetic edits | 31 |
| A1 examples still matching general-purpose template heuristics | 895 |
| A2 examples still matching the same heuristics | 420 |
| A1 missing sentence text transcription | 239 |
| A2 missing sentence text transcription | 157 |
| B1–C2 missing sentence text transcription | 1,973 |

A missing written transcription does **not** disable the existing browser-based listen button, but speech synthesis is device-dependent. Word IPA and Georgian phonetic approximations remain substantially unverified. Review flag ≠ validated language error.

**Conclusion:** PASS for source compatibility, curated data edits and ESM static/runtime tests; NOT VERIFIED for native language accuracy, end-to-end browser or backend behavior.
