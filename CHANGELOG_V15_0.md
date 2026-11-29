# Changelog — V15.0 (2026-11-29)

### Added
- `js/data/lesson-grammar-advanced.js`: 44 authored B2–C2 grammar modules, 176 interactive tasks.
- `js/pages/lesson-production.js`: writing and speaking practice, local draft persistence, structural checks, optional browser speech recognition, self-evaluation, metadata-only event logging.
- `css/v15-advanced.css`: responsive styling scoped to the lesson production section.
- Every German lesson at A1–C2 includes either new grammar or clearly labeled grammar revision.

### Changed
- `js/pages/lesson-player.js`: use new grammar catalog for B2/C1/C2 and spaced review for late lessons; new writing/speaking section for higher levels.
- `js/app.js`: delegate writing/speaking actions and input state updates without remounting header/nav/banner.
- `index.html`: load new scoped stylesheet.
- `sw.js`: static cache bumped and new JS/CSS included.

### Preserved
- All 467 German lesson IDs and their existing word mappings; 6,938 German word entries unchanged.
- Existing Supabase tables, user rows, and RLS policies — no DB changes.
- Existing navigation, hero banners, sticky header and sidebar.

### Limitations
- The 44 authored grammar themes are periodically revised across the full set of advanced lessons; **not 207 distinct themes**.
- Structural feedback is not a semantic/linguistic or pronunciation score; self-evaluation is not a certification.
- Live Android and real multi-device Supabase E2E have not been executed in the test environment.
