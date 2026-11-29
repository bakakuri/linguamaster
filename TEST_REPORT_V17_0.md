# LinguaOS V17.0 — Test report

Base: `LinguaOS_V16_9_FUNCTIONAL_AUDIT.zip`

## Verified locally

- **6 CEFR dictionaries:** 6,938 original IDs, unique across levels; no duplicates.
- **467 lessons, 27 curriculum modules:** exact word-to-lesson membership maintained.
- **Byte-identical source:** 227 original assets, course data, Supabase code/SQL and manifest files checked against the uploaded V16.9 ZIP.
- **48 JavaScript modules:** Node `--check` syntax and all relative import paths passed.
- **107 PWA precache paths:** all exist on disk, new cache tag `linguaos-v170-static`.
- **112 local HTTP resources:** returned 200 with nonempty bodies (static server, no real browser).
- **V16.9 regression suite:** 7 existing functional checks pass under updated module mocks, including session races, account isolation, vocabulary fetching and stale speech recognition callbacks.
- **V17.0 practice tests:** SRS calendar and 12-word cap, due queue, sentence token ordering/undo data, cloze bank, error-correction bank, multi-choice uniqueness, listening hidden answer + result, speaking no cross-account recognition results, dictionary sample selection and CEFR quiz.

## Known limitations / not verified

- Real Chromium navigation is blocked by `ERR_BLOCKED_BY_ADMINISTRATOR` in the test environment; **browser E2E not passed**.
- **Android hardware microphone permissions, real TTS voice quality, actual SpeechRecognition provider behavior and acoustic pronunciation scoring are not tested.** Only transcription-based comparison exists; no phoneme model has been installed.
- Live Supabase authentication, offline conflict reconciliation and cloud synchronization were not tested against a real account; existing API integration remains unchanged.
- New manually curated cloze and correction tasks have a **small per-level bank**, not a full 467-lesson task curriculum.
- Existing dictionary source, example translations and IPA have not been independently reviewed by a certified German instructor.
- Cross-device daily-new-word caps are not enforced centrally; per-device snapshots only.

## Developer commands

```sh
NODE_OPTIONS=--experimental-vm-modules node tests/v17-practice.test.mjs
NODE_OPTIONS=--experimental-vm-modules node tests/v16-9-functional.test.mjs
python tests/v17-integrity.py /path/to/LinguaOS_V16_9_FUNCTIONAL_AUDIT.zip
python tests/v17-http-smoke.py
```
