# V15.1 Change log

## UI
- Added `css/v15-1-advanced-topics.css` after all earlier styles. Vocab card +15% height at mobile, tablet and desktop widths without changing width or shared shell.

## New advanced content
- 18 editorial contextual study units: six B2, six C1, six C2.
- Each includes short reading, Georgian comprehension summary, a three-choice quiz, three vocabulary cues and prompts for writing and speaking.
- New client module `js/pages/lesson-topic-v15-1.js`, content from `js/data/lesson-topics-v15-1.js`, integrated into `js/pages/lesson-player.js` and delegated events in `js/app.js`.
- New content independent of vocabulary/lesson IDs; first 20 lesson IDs and all learner progress remain unchanged.

## Assessment architecture
- New `js/core/assessment-contract-v15-1.js`: versioned envelope with consent preconditions, no numeric client-generated scores, transcript word-overlap helper.
- New `docs/ASSESSMENT_ARCHITECTURE_V15_1.md` and machine-readable JSON schemas.
- V15.0 productive practice now uses per-topic prompts and provides a visible reference reading comparison, explicitly labelled as ASR text overlap, not phoneme or CEFR accuracy.

## Source QA
- 18 B2–C2 examples and Georgian translations selectively rewritten; original term IDs and frequency/level labels untouched.
- Modified example phonetics intentionally blank pending human validation. See `data/german/qa-edits-v15-1.json`.
- Updated QA counts in `data/german/qa-summary-v15-1.json`.

## PWA
- New cache key, added CSS/JS and topic data to the precache list.
- No server-side database mutation performed.
