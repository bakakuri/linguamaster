# Changelog V16.4 — Linguistic second-pass and example-quality safeguards

## Edited: `data/german/{A1,A2,B1,B2,C1,C2}.json`

- 469 targeted German/Georgian contextual example pairs, by level: 136 / 18 / 75 / 89 / 74 / 77.
- 4 verified noun-article corrections: das Benzin, das Tennis, das Versuchskaninchen, das Druckmittel, including grammatical notes and article-only changes to legacy phonetic metadata.
- Source example pronunciation strings cleared on updated examples. New IPA was not fabricated.
- Every edit is traceable in `data/german/linguistic-edits-v16-4.json`, with old/new pair values; curated original inputs in `editorial/v16_4/*.tsv`.
- Existing CEFR level labels, word IDs and lesson-to-word mappings retained.

## Interface

- `js/core/example-quality-v16-4.js` detects remaining legacy dictionary templates conservatively, marks editorial-draft status; does not claim automatic language verification.
- `js/pages/lesson-player.js` shows warning in place of detected unfinished example text and hides sentence TTS for those items.
- `js/pages/vocabulary.js` shows warning on flip cards and disables example TTS for unfinished texts, retains word audio and spaced repetition.
- `css/v16-4-editorial.css` accessible notices, 44+ px existing action targets retained.
- `index.html` loads new CSS; `sw.js` version bumped to `linguaos-v164-static`, 101 resource entries.

## Audit and regression tests

- 2,407 remaining recognized templates, 4,070 missing sentence written pronunciations.
- 2,914 IPA review candidates containing U+027E `[ɾ]` — flagged for human review, not auto-corrected.
- `docs/V16_4_REVIEW_QUEUE.csv`, `docs/V16_4_IPA_REVIEW_QUEUE.csv`, `docs/V16_4_AUDIT_SUMMARY.json`.
- New `tests/v16-4-integrity.py`, `tests/v16-4-quality.test.mjs`, `tests/v16-4-render-smoke.mjs`, `tests/v16-4-static-smoke.py`; existing core tests updated for release cache constant where applicable.

## Not claimed

- Native German/Georgian proofreading, officially certified CEFR level allocation, 100% sentence transcript coverage, actual Chrome/Android E2E, live Supabase/Vercel deployment.
