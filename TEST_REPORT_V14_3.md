# LinguaOS V14.3 — QA / Testing (2026-11-29)

## Passed automated checks

- 29 application `.js` modules and `sw.js`: `node --check` completed without syntax errors.
- Six German level JSON datasets: valid JSON, 6,938 unique IDs and populated terms, translations, IPA, examples and Georgian example translations.
- 120 curriculum plans: 20 per level, exactly 15 unique word IDs each, all references resolve to vocabulary; no exact term string repeats inside one lesson. 1,800 lesson assignments (not the entire dictionary).
- SRS unit test: grade 0 repeats after 10 minutes, other ratings schedule future dates; ease coefficient remains bounded.
- Browser interaction test with an **in-memory IndexedDB test double** and **mocked Supabase REST API**: login; A1 vocabulary load; mark learned and save SRS; disconnect server; queue favorite change; reconnect and replay; complete 5-question lesson while offline; reconnect and replay completion; verify title matching; 320/390/768/1280px no horizontal overflow; no uncaught JavaScript page errors.
- Service-worker install asset list: all 68 precached paths exist in the project. Manifest icons exist.

## Not tested / remaining work

- Playwright environment disallows navigation to local, file and external domains (`ERR_BLOCKED_BY_ADMINISTRATOR`). Therefore browser tests ran via a self-contained in-memory document with API/IndexedDB mocks. **This does not prove** actual Android IndexedDB persistence across a browser restart or physical service-worker installation.
- No live login with an actual Supabase account, no cross-device conflict test and no production deployment verification in this stage.
- The SQL schema was **not changed** in V14.3. Stage V14.2 tables and RLS must be present.
- Full German linguistic review and CEFR validation, non-German datasets, speech synthesis offline and PWA on-phone behavior remain unverified.
- If different devices modify the same word offline, the final state may be last-write-wins; the outbox ensures queue persistence but not semantic conflict resolution.

See `README_V14_3.md` and `QA_REPORT_V14_3.md` for source constraints and deployment steps.
