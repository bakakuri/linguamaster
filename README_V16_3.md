# LinguaOS V16.3 — A1/A2 example editing + pronunciation practice

**Based on:** user's `LinguaOS_V16_2_PRONUNCIATION_EDITORIAL.zip`. This is a full static web project with all source files, not a delta-only patch. No deployment or backend changes were made.

## Scope

- **A1:** 977 German + Georgian example pairs rewritten (895 from the V16.2 pattern audit, plus 82 conjunction/question-word/preposition/pronoun placeholders identified during deeper review).
- **A2:** 420 German + Georgian example pairs rewritten.
- **1,397 example pairs** changed in total, with a traceable source file and original/new text in `data/german/linguistic-edits-v16-3.json`.
- Three objectively incorrect noun forms/articles corrected by ID: `de-n-0212`, `de-n-0719`, `de-n-0832`.
- **No word IDs, lesson order or assignments changed.** All 6,938 lexical records, 467 lessons, 27 modules, progress mappings and older data remain intact.
- Word and sentence TTS controls support standard (rate=0.88) and slower (rate=0.7) speech in the flash-card and lesson views. Actual speed/voice quality depends on installed browser/OS voices. No microphone permission is requested.
- TTS *is not a verified phonetic transcript*. On replaced examples, obsolete prior sentence transcriptions were cleared rather than retaining mismatching readings.
- PWA precache version bumped to `linguaos-v163-static`, including the new JS and CSS.

## Getting started

Open with a local static server (do not rely on direct `file://` access for ES modules):

```sh
cd LinguaOS_V16_3_CONTEXT_PRONUNCIATION
python -m http.server 8080
```

Then visit `http://127.0.0.1:8080/` on the same device. German content: choose **Deutsch**, pick A1/A2, open a lesson or vocabulary page, and tap **სიტყვა**, **სიტყვა 0.7×**, **წინადადება**, or **წინადადება 0.7×**. Install a German voice if your device does not already offer one.

## Editorial trace and tests

- Edited pairs (original/new) and per-item audit: `data/german/linguistic-edits-v16-3.json`.
- Editable German/Georgian source TSVs: `docs/A1_NOUNS.tsv`, `docs/A1_OTHER.tsv`, `docs/A1_SUPPLEMENT_FUNCTION_WORDS.tsv`, `docs/A2_VERBS.tsv`, `docs/A2_OTHER.tsv`, `docs/A2_NOUNS.tsv`.
- Full review queue: `docs/V16_3_REVIEW_QUEUE.csv`.
- Reproduction from a **fresh V16.2** tree: `python tools/apply_v16_3_edits.py`, followed by `python tools/apply_v16_3_supplement.py`, then `python tools/audit_v16_3.py`. The scripts reject accidental duplicate runs.
- Integrity against original V16.2: `python tests/v16-3-integrity.py /path/to/LinguaOS_V16_2_PRONUNCIATION_EDITORIAL.zip`.
- TTS unit checks: `node --experimental-default-type=module tests/v16-3-pronunciation.test.mjs`.
- Local static HTTP / PWA manifest smoke test: `python tests/v16-3-static-smoke.py`.

See `TEST_REPORT_V16_3.md` for the exact completed test scope and known failures.

## Not yet certified — important

- The revised examples are editorial drafts; **no independent qualified native-speaker review or officially verified Goethe/CEFR classification** was completed.
- **1,792 A1/A2 records** still lack dependable sentence-level written phonetic transcription (A1 1,215; A2 577). Browser TTS assists with listening but does not fill that metadata.
- Higher-level source QA flags remain (417 in B2, 278 in C2). The V16.3 editorial scope did not alter B1–C2.
- Full browser E2E, offline cross-tab, real-device audio, Supabase and Vercel tests were not executed in this environment.
- The older `tests/integration.mjs` requires an IndexedDB-enabled browser or a test fake. Executing it directly in plain Node reports `Offline storage is unavailable`.

The project contains the same public Supabase publishable key as the source. **No privileged API keys or secret credentials were added.** Verify your own Supabase RLS configuration before publishing for real users.
