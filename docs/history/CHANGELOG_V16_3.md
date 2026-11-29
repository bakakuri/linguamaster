# Changelog V16.3

## Changed
- `data/german/A1.json`: 977 contextual bilingual examples and 3 targeted noun-form corrections.
- `data/german/A2.json`: 420 contextual bilingual examples.
- `data/german/manifest.json`: editorial version `16.3` with explicit limitations.
- `js/core/pronunciation-v16-3.js`: shared German/multilingual browser TTS with normal/slow playback and graceful failure.
- `js/pages/vocabulary.js`: card-level word and sentence practice controls; missing transcription notice.
- `js/pages/lesson-player.js`: word/sentence standard and slow TTS buttons and review notices.
- `js/app.js`: lesson TTS action connected to shared utility.
- `js/core/supabase.js`: browser-only event listener guards to allow safe module import in Node; no auth data schema altered.
- `css/v16-3-pronunciation.css`: responsive warm-yellow touch-size styles; `index.html` loads them.
- `sw.js`: `linguaos-v163-static` cache with both new resources.
- `tests/v15-6-integrity.py`, `tests/v16-integrity.py`: updated only the expected current SW cache version.

## Added
- Traceable 1,400-item edit ledger (`1,397` pairs + `3` nominal forms).
- Six curation TSV files for independently editable source text.
- Per-item review queue, QA summary, reproducible editorial and audit scripts.
- V16.3 integrity, audio unit, static HTTP / PWA cache tests.
- V16.3 README, changelog, and test report.

## Preserved
- 6,938 word IDs, 467 lessons, all lesson-to-word assignments, 27 modules and progress-compatible records.
- Existing app layout, account data contracts, Supabase project configuration, and previous version documentation.

## Not included
- Qualified native-speaker linguistic sign-off, certified CEFR word-list alignment, verified new sentence IPA, actual mobile browser/device testing, cloud deployment.
