# LinguaOS V16.5 — B1–C2 contextual editorial expansion and documented IPA provenance

**2026-11-29** — Based solely on the user's V16.4 ZIP, with Duden checks for four noun genders and three headword transcriptions.

- 303 individually ID-anchored bilingual examples: B1 75, B2 60, C1 62, C2 106. Source and translated sentence both changed; no stale sentence IPA retained.
- 4 verified noun genders/articles, corresponding grammar tips, three Duden headword IPA readings (article added as approximation), one questionable compound IPA cleared rather than invented.
- Visible quality notice added for V16.5 editorial drafts. No changes to ID, level, category, vocabulary-to-lesson mapping, account storage, backend or SRS rules.
- Cache identifier updated to `linguaos-v165-static`; remaining legacy templates still suppressed in teaching UI by conservative regex.
- Audit after release: 2,104 matching templates left (B1 525, B2 603, C1 833, C2 143); 4,205 sentence transcripts absent. 2,911 IPA `[ɾ]` variant candidates, not automatically errors.
- Regression: source ZIP ID/lesson diff, 6/6 exact deterministic regeneration, JS quality classifier, static lesson HTML generation, syntax, Node course runtime, German rules, TTS and static HTTP smoke passed. Real browser blocked administratively.
- All 303 examples remain independent-language-review pending. This release does not claim full IPA, lexical completeness or CEFR certification.

See `README_V16_5.md`, `TEST_REPORT_V16_5.md`, `docs/V16_5_AUDIT_SUMMARY.json`, `data/german/linguistic-edits-v16-5.json`.
