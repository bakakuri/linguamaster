# LinguaOS V14.7 test report — 2026-11-29

| Test | Result | Caveat |
|---|---|---|
| A1 grammar/data structure | PASS | 20 topics, 40 questions, 60 examples, 80 dialogue turns |
| Word dictionary and lesson ID integrity | PASS | 6,938 words; six levels; 120 lessons x 15 word IDs |
| German grammar wrong answer -> retry -> success | PASS | Chromium inlined UI, mocked backend |
| A1 vocabulary check 5/5 -> completion enabled after grammar | PASS | Chromium inlined UI |
| Lesson completion immediate list status | PASS | Simulated backend; historical race fixed |
| All 20 A1 lesson renders include grammar/4 dialogue lines | PASS | Chromium inlined UI |
| 320, 390, 768, 1280 pixel layout | PASS | No horizontal document overflow |
| Existing V14.6 offline/SRS/conflicts simulation | PASS | Node mocked REST + IndexedDB |
| JavaScript syntax and relative JS import paths | PASS | Node and filesystem checks |
| Service Worker precache includes updated modules + styles | PASS | Filesystem test, not live Android SW |
| Live Supabase login / two-phone sync | NOT TESTED | Requires user's actual authorized devices and accounts |
| Real speech synthesis / audio quality | NOT TESTED | Device and installed voice-dependent |
| Independent linguistic verification of 6,938 items | NOT DONE | Editorial pass is 20 separate grammar units, not whole-word audit |

The prior V14.5 archival test had a stale expectation of 3,292 QA flags; V14.6 updated this to 3,300. The old QA verifier has been updated to read the V14.6 summary rather than a stale hardcoded count. Some older pre-V14.6 integration harnesses refer to legacy APIs; use the current V14.6 sync suite and V14.7 grammar suite for acceptance tests. No live user's data was changed during these checks.
