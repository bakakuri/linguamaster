# LinguaOS V17.0 — Learning Practice Bundle

Based on the **V16.9 FUNCTIONAL AUDIT** archive. No modifications to existing learning JSON, lesson IDs, PNG/JPG assets, Supabase SQL/Edge Functions or original user records.

## Speaking & Listening

- Speaking exercises load the *selected German CEFR level* from the local German course dictionary. Toggle between a headword and its recorded example sentence (when available).
- Web Speech API (SpeechRecognition/webkitSpeechRecognition) recognizes **transcribed words**, not phonetic accuracy. Results are labeled **text match only**. The browser may transmit audio to its recognition provider, subject to platform/browser privacy practices. LinguaOS does not upload raw microphone audio to Supabase.
- The text comparison fallback works without microphone support. Examples are read aloud by native/browser TTS at standard/slow rates.
- Listening offers sentence listening, dictation, audio multiple-choice quiz with hidden reference, and repeat-after-me. Prompts and Georgian explanations are taken from the existing dictionary, not generated in the UI.
- Support depends on the installed browser, TTS voices, microphone permissions, and HTTPS/localhost secure context.

## Flashcards & SRS

- Existing SM-2-inspired four-grade SRS is retained, as are the server-side SRS writes and offline outbox for authenticated users.
- New daily plan caps new-word introductions at **12 per device-local day** and schedules up to **20 due reviews per session**. It reports all due words, first 12 new candidates and number reviewed today.
- A grading action schedules the word, removes it from the new-word queue, and advances. Per-language/per-user IndexedDB snapshots restore session selections and guest practice if available; Supabase remains authoritative for logged-in SRS data.
- The 12-new-word daily cap is maintained in the browser practice snapshot; it is not a cross-device server-enforced quota. No `localStorage` is used. SessionStorage is still used by legacy UI; IndexedDB is used for durable snapshots. Browser privacy mode/blocked IndexedDB may reduce persistence.
- Date and streak follow the user's device-local day. No push notifications or background scheduler.

## Interactive Exercises

- New typed **fill-the-gap** questions and manually curated **error correction** prompts, stratified by level A1–C2. These banks are intentionally limited, not a complete 467-lesson exercise map.
- Sentence assembly uses eligible original level-specific German examples and Georgian translations. Tiles keep distinct IDs to handle repeated tokens; tap selected tiles to undo.
- Existing vocabulary multiple choice, writing, listening, speaking self-check and matching remain.
- Quiz center now samples terms across the *actual currently loaded level dictionary*; wrong-word retries are identified by stable word ID.
- Exercise completion triggers the existing `logStudyEvent` and uses the existing Supabase syncing policy. These activities are not certified CEFR assessments.

## Local run (Termux)

Unzip the archive, enter the `LinguaOS_V17_0` folder and run:

```sh
pkg install python -y
python -m http.server 8080
```

Open `http://127.0.0.1:8080` in an Android browser. Login uses the existing Supabase project configuration; no real credentials are included or modified. For microphone permission on another device, serve over HTTPS or localhost. In Chrome on Android, speech recognition support is browser/device dependent.

## Tests

```sh
NODE_OPTIONS=--experimental-vm-modules node tests/v17-practice.test.mjs
NODE_OPTIONS=--experimental-vm-modules node tests/v16-9-functional.test.mjs
python tests/v17-integrity.py /path/to/LinguaOS_V16_9_FUNCTIONAL_AUDIT.zip
python tests/v17-http-smoke.py
```

**Limitations:** E2E Chromium navigation is blocked by the execution environment; real device audio/permissions and live Supabase authentication were not tested here. The quality of existing German/Georgian dictionary source content has not been independently validated.
