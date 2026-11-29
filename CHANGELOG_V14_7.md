# V14.7 — 2026-11-29

- Added 20 editorial German A1 grammar lessons, mapped to A1 lesson numbers 1–20.
- Added 40 interactive grammar questions with explanatory feedback and retry, and 60 bilingual grammar examples with listen buttons.
- Added 17 new 4-line A1 dialogues, totaling 20 four-line scenes across A1.
- A1 completion now requires vocabulary >= 4/5 and grammar 2/2, without resetting existing remote completions.
- Separated quiz answer caches by Supabase user ID and corrected immediately visible completion progress after offline queueing.
- Added scoped styles: `css/v14-7-grammar-curriculum.css`. Did not change shared header/sidebar/banner source files.
- Updated Service Worker cache revision `linguaos-v147-static` and asset manifest.
- User dictionary remains 6,938 entries, unchanged. No DB schema mutations.
- Added standalone grammar curriculum checks and tested mobile UI in headless Chromium with mocked backend responses.
