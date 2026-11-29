# V15.3 Changelog

- Supabase Edge `lm-writing-feedback` V2: added limited rule-based German grammar findings, original/replacement spans, Georgian explanations; retained V15.2 consent, Auth and 30/day quota.
- `js/core/assessment-contract-v15-1.js`: ordered alignment for recognized speech text; substitutions, missing, and extra words; no acoustic grading.
- `js/pages/lesson-production.js`: grammar feedback UI and ordered speech word differences.
- `js/pages/study-speaking.js`: typed transcript alternative and voice recognition text comparison.
- `css/v15-3-grammar-speech.css`: scoped feedback styles.
- QA: manually edited 16 B2/C2 examples (`data/german/qa-edits-v15-3.json`); no word ID changes; new example IPA not invented.
- `sw.js` cache version bumped; added new stylesheet.
- Header, sidebar, banners, lesson counts, core SRS/Sync unchanged.
- Documentation, safe Android checklist, unit and mocked-browser tests added.
