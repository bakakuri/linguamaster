# LinguaOS V16.1 — test results (2026-11-29)

## Passed

1. `python tests/v16-1-integrity.py` — **PASS**: all 6,938 IDs stable; all 467 lesson numbers and word-ID assignments byte-for-byte equivalent at the data level to V16.0. Only 222 logged changes (207 natural-language examples, 14 proper-name articles, 1 semantic gloss) appear, touching only expected fields. JavaScript syntax valid.
2. `node --experimental-default-type=module tests/v16-runtime.mjs` — **PASS**: all 6 levels, 27 curriculum modules, 467 loaded lesson mappings and all referenced example terms.
3. `python tests/v16-integrity.py` — **PASS**: V15.6 original IDs and word assignments preserved; 43 JavaScript assets/worker parse and relative imports resolve.
4. `python tests/v15-6-integrity.py` — **PASS**: 6,938 entries assigned and JavaScript modules parse; expected PWA cache assertion updated to V16.1.
5. `python tests/integrity-v15-1.py` — **PASS**: older curriculum/topic and source edit contracts; expected PWA cache assertion updated to V16.1.
6. `node tests/v15-4-german-corpus.test.mjs` — **PASS**: 68 test samples, precision and recall 100% in the existing narrow classifier test (NOT a language-proficiency score).
7. `node tests/v15-3-grammar.test.mjs` — **PASS**, existing 11 focused grammar checks.
8. `node tests/v15-3-speech.test.mjs` — **PASS**, existing 5 transcript alignment checks (NOT native acoustic phoneme evaluation).
9. `node tests/v15-2-engine.test.mjs` — **PASS**, existing narrow grammar/consent contract.
10. `node tests/assessment-contract-v15-1.mjs` — **PASS**, existing assessment API contract.
11. `python tools/audit_v16_1.py` — **PASS**, generated audit summary, flagged record CSV and cross-level overlaps.
12. Rebuild determinism — **PASS**: rerunning the V16.1 editorial tool on a clean V16.0 data copy exactly reproduces all six revised level JSON files, A1 syllabus, and the ledger.

## Blocked / not passed

1. `python tests/v16-browser.py` — **BLOCKED**: Chromium navigation on `http://localhost:8600` fails with `net::ERR_BLOCKED_BY_ADMINISTRATOR` in the execution environment; no browser visual/layout result can be claimed.
2. `node tests/integration.mjs` — **FAILS in inherited test harness**: `ReferenceError: window is not defined` from `js/core/supabase.js` when the older test imports browser-bound code in Node without setting up a browser global. This does not test the V16.1 edit and is not evidence the production browser page failed, but it remains an unpassed integration test.
3. No live Android, Supabase server, Vercel, real user account, or production deployment test was run. No data, hosting or database configuration was changed.
4. The 207 examples need independent native-speaker editing, and the majority of legacy word IPA plus Georgian transliteration are not dictionary- or speaker-verified. Full Goethe-style CEFR mapping was not completed.

## Audit review backlog

- The `docs/V16_1_REVIEW_QUEUE.csv` file has **6,303 review flags**, corresponding to **5,116 unique word IDs**; **flags are not verified errors**.
- `docs/V16_1_AUDIT_SUMMARY.json`: **128 repeated normalized lemmas across levels** and detailed per-level metrics. `docs/V16_1_CEFR_OVERLAP_PRIORITIES.csv`: 35 cases spanning at least two CEFR level-steps for prioritized human inspection.
- Missing example-sentence phonetics: **2,059**, including the 207 edited examples. Prior stale transcriptions were cleared from **134** edited records.
- The combined templated-example pattern match declined from **4,394** in V16.0 to **4,187** in V16.1, exactly the **207** revised examples. These numbers represent a deliberately conservative pattern filter, not a human quality judgment.

## Release conclusion

**PASS for V16.1 data migration compatibility and static/module checks**; **NOT VERIFIED for real-browser end-to-end behavior, full linguistic correctness, or live database sync**.
