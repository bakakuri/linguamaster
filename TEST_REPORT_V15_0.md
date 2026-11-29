# V15.0 Test Report

## Verified
- `node --check`: all JavaScript modules compile with valid syntax.
- German content: A1 143, A2 47, B1 70, B2 73, C1 87, C2 47 lesson plans are unchanged (467 total).
- B2 16, C1 16, C2 12 editorial advanced grammar topics; every unit contains the four supported interactive assessment types.
- Later lessons at every CEFR level render revision grammar, without modifying the original lesson IDs or word map.
- Browser automation against an **in-memory simulated authentication/API environment**: advanced panels render; writing and speaking structural checks run; 320, 390, 768 and 1280 px widths do not overflow (12 level-size combinations); no uncaught browser exceptions.
- Browser completion-gate simulation: B2, C1, C2 grammar 4/4 + vocabulary 5/5 enables completion; gate is disabled initially.
- Offline event serialization simulation: double-tapping Save produced one writing event; only metadata, not draft text, was sent.
- PWA cache includes the new stylesheet and modules. ZIP verified with `unzip -t`.

## Not verified / constraints
- An attempt to navigate directly to `localhost` in headless Chromium was blocked by environment policy (`ERR_BLOCKED_BY_ADMINISTRATOR`). Browser checks used a **self-contained HTML harness**, with mock API/IndexedDB and a mock sessionStorage, not real Android or production Supabase credentials.
- Not independently verified: Android speech recognition support, production email authentication, live offline PWA recovery, real cross-device sync.
- Linguistic accuracy of all 44 units needs review by a qualified German-language instructor, especially where more than one translation could be correct.

## Test assets

Browser test scripts executed outside the release bundle: `test_v150_inline.py`, `test_v150_gate.py`, `test_v150_save.py` using `LinguaOS_V15_0_BROWSER_TEST.html`.
