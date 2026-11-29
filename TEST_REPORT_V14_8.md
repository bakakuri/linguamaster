# TEST REPORT — LinguaOS V14.8

Date: 2026-11-29

## PASS (actual execution)

1. `node tests/verify-v14-8.mjs`: 20 A2 modules, 60 German-Georgian examples, 20 multiple choice, 20 typed gap and 20 token order assessments. User flow tested against `lessonPlayerAction`: vocabulary 5/5, grammar 3/3, score 8/8 and completion gate; wrong answer and retry; retained A1 completion gate.
2. `node tests/verify-v14-7.mjs`: 20 A1 grammar units and 120 lesson plan references and 6,938 vocabulary records.
3. `node tests/sync-v14-6.mjs`: full mocked offline/outbox/concurrency conflict suite.
4. `node --check` on every JS module: passed.
5. PWA `CORE` paths: 78 entries, all present.
6. Chromium static HTML rendering at 320px, 390px, 768px, 1280px: no document horizontal overflow; A2 fill input, ordering exercise and assessment present. This uses embedded CSS and image resources to bypass restricted file/localhost navigation and is a **visual rendering test, not live site integration**.

## NOT TESTED LIVE

- Real Supabase Auth on an Android phone or multiple devices.
- Full online data update and refresh after completing an A2 lesson (existing Supabase progress code unchanged).
- Actual PWA installation and cached offline navigation on Android.
- Linguistic accuracy of all older A1–C2 lexicon entries and human CEFR certification.
- Server-side verification of quiz grades (client-side only).

## Stability and scope

Top header, sidebar, and banner source files are byte-for-byte preserved from V14.7. No database migration; no destructive Supabase operations.
