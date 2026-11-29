# LinguaOS V14.2 verification — 2026-11-29

## Verified data
- Original user German A1–C2 JSON has 6,871 lexical records (2066 A1, 691 A2, 1037 B1, 1087 B2, 1296 C1, 694 C2).
- 67 carried-over distinct demo entries, resulting in 6,938 German records including A1 2,133.
- Each German level has 20 lesson mappings and each lesson has 15 source-backed, nonrepeated lexical IDs per level. The curriculum grouping is algorithmic, not edited/approved.
- All level JSON files are valid, source word IDs are unique within each level, mapped lesson IDs exist. No unsupported claim of official CEFR certification.

## Static and browser tests
- `node --check`: all project JS syntax passed.
- Unit-tested grades 0/1/2/3, first intervals, lapses, due timestamps.
- Inline browser test (Chromium/Playwright, mocked Supabase REST): signup/login flow simulated via mocked credentials, A1 2,133 vocabulary, card flip, SRS learn and Again review persisted through mock, B1 1,037 / C2 694 switching, 15-word German lesson and its 5-question pass, remote lesson completion progress to 5%, preserved global header/sidebar DOM across section navigation.
- Mobile/tablet/desktop widths 320/390/768/1280px: no document horizontal overflow detected in tested sections.
- No uncaught page JavaScript errors recorded during these tested scenarios.

## Live Supabase tests
- Applied additive `linguamaster_stage_v14_2_srs` migration in project `ezqyjcfngcpfeikzdqcu` successfully.
- Database field and RLS policy introspection passed. `lm_word_reviews` anonymous read permission false, authenticated read true.
- Supabase Security Advisor reported zero lints at time of check.

## Not tested / limitations
- The browser runtime blocked direct navigation to local `127.0.0.1`, so tests used an embedded-file browser harness (including mocked Supabase REST). This is **not** equivalent to a real Android/production live login test.
- No actual user was created in Supabase by this test; no live end-to-end authenticated word save was exercised.
- Actual microphone, speech synthesis voices and offline behavior have not been verified on Android.
- User dictionary is not professionally proofread. Only German has the source-backed course; other languages still demo.
- Unreliable network retries and conflicting multi-device sessions need separate real-world testing.
