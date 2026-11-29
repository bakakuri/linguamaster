# LinguaOS V15.4 — Changelog

## Added
- 47 German exact-pattern grammar hints across 7 limited categories; context guard for clause-final modal constructions.
- Authenticated GET readiness check for `lm-writing-feedback` without sending student content.
- Device diagnostics integration for the writing Edge Function.
- Scoped helper text / hint styling without modifying header, sidebar or banner.
- 123 labeled German sentence fixtures; a separate unlabeled sample check on all 6,938 vocabulary examples.

## Changed
- Supabase Edge Function V3 deployed to `linguamaster` (new schema migrations: none).
- Expanded grammar response metadata while retaining existing `linguaos-assessment.v1` compatibility.
- PWA cache revision `linguaos-v154-static` and additional CSS asset.
- Updated legacy test assertions for current function version/rule IDs.

## Unchanged
- 6,938 lexical IDs, 467 existing lesson IDs, SRS, offline outbox, account data.
- Header, sidebar, banner, existing PNGs and the rest of the visual system.

## Not implemented
- Comprehensive German grammar validation, acoustic phoneme grading, high-trust CEFR scoring, verified physical Android / live two-device acceptance tests.
