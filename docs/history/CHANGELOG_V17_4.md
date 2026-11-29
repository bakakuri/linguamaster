# LinguaOS V17.4 — Mobile UI cleanup

Based on V17.3. Changes are presentation-only, no stored progress, SRS, word or lesson IDs changed.

1. Removed the objective panel from every German lesson A1–C2 (source curriculum preserved).
2. Removed IPA status/provenance, editorial review and unverified text notices from vocabulary word details and cards; actual IPA, Georgian phonetics and any valid sentence phonetic strings remain.
3. Removed the auxiliary listening/TTS panel, daily plan and due-count block below the flashcard. Word playback via the flashcard speaker and SRS study/review through the existing review action and rating buttons remain functional. The SRS engine and persisted results are unchanged.
4. Changed themes into a two-row horizontally swipeable picker, with touch, scroll snap and keyboard focus. Search/category selection still works.
5. Updated the cache key to avoid old CSS/JS after deployment.

## Important
UI hiding of pronunciation verification notes **does not constitute phonetic validation**. Source data and quality flags still exist in the dictionaries and internal audit files.
