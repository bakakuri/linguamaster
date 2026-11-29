# LinguaOS V14.7 — German A1 grammar and contextual speaking curriculum

This is a **real website code update**, not a screenshot replacement. The existing top header, sidebar, banners, PWA, Supabase API, vocabulary, lessons and progress data have been preserved. No Supabase migrations or changes to existing user records were made in V14.7.

## Changes

- **20 hand-authored A1 grammar modules** mapped to the existing 20 A1 lesson topics. Each includes a Georgian-language explanation, a German grammar pattern, **3 bilingual examples**, their read-aloud controls, and a **2-question interactive quiz** with feedback and retry.
- **20 A1 dialogue scenes** with 4 German/Georgian bilingual turns apiece; 3 earlier scenes are preserved, 17 new ones have been added. Each line has a speech-synthesis playback button.
- A1 lessons now require the existing **4 of 5 vocabulary questions** **and 2 of 2 grammar questions** before the **Complete Lesson** action is enabled. The score gate is currently enforced in client code, not by a trusted server-side scoring service.
- Quiz state is scoped to the active Supabase user ID, language, level and lesson. One account's in-memory answers are no longer shared with the next account on the same page instance.
- Fixed a delayed completion UI: after the existing `lm_complete_lesson_once` operation is queued/confirmed, the completion is immediately reflected in the local lesson list even if a fresh progress snapshot lags. Existing server progress is not deleted.
- Updated Service Worker cache revision and precache manifest to load new JS/CSS offline after the new worker has installed.

### Material provenance and limits

The **6,938 vocabulary records** are unchanged and remain the user's supplied/merged German lexicon, with the same 120 lesson plans. The **20 grammar units and 17 additional dialogues are assistant-authored supplemental examples**, not verbatim extracted from that JSON and not Goethe-certified. We have not individually linguistically verified all dictionary entries. A2–C2 retain vocabulary lessons and five-question word checks; the A1 grammar enrichment does not pretend these higher levels have a complete authored grammar curriculum.

## Launch on Android Termux

```bash
cd ~/storage/downloads
unzip LinguaOS_V14_7_A1_GRAMMAR.zip -d ~/
cd ~/LinguaOS_v14_7_GRAMMAR
python -m http.server 8080
```

Open http://127.0.0.1:8080 and log in to your existing `linguamaster` Supabase user account. In **გაკვეთილები → A1 → გაკვეთილი 1**, study words, grammar, dialogue and both quizzes. Existing progress is retained.

**Important:** If you are replacing a live V14.6 site at exactly the same host and service-worker scope, allow the new Service Worker to install and refresh the page; do not clear the browser storage until the offline queue has synchronized.

## Verify

```bash
node tests/verify-v14-7.mjs
node tests/sync-v14-6.mjs
python tests/verify-v14-6.py
```

The browser-based mock integration test was run using a self-contained inlined copy of the actual page code and stubbed Supabase responses at 320, 390, 768 and 1280 pixels. This does **not** prove live Supabase Auth or real Android microphone/PWA operation. Previous `tests/integration.mjs` and `tests/sync-v14-4.mjs` reflect older API contracts and should be treated as archival tests rather than the V14.7 acceptance suite.

## Privacy & security

Do not add `service_role` or other secret keys to the browser client. Existing security controls and RLS remain in place. The Supabase leaked-password protection setting was previously reported disabled; verify it in the dashboard before public launch.
