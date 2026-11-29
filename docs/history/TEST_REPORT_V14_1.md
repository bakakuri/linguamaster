# V14.1 verification — 2026-11-29

| Test | Result |
| --- | --- |
| Correct Supabase project | PASS — `ezqyjcfngcpfeikzdqcu` (linguamaster) |
| SQL function created on live Supabase | PASS — `public.lm_progress_summary` |
| SQL SELECT on zero-data/no-identity context | PASS — zeros, empty objects/lists (no fabricated progress) |
| RPC privilege: anon | PASS — denied |
| RPC privilege: authenticated | PASS — granted (still protected by RLS) |
| Security Advisor | PASS — 0 security lints |
| Node import/syntax checks | PASS |
| Mock Supabase Auth, words, lessons, exercises, quizzes, summary | PASS — `node tests/integration.mjs` |
| Responsive standalone progress panel (320/390/768/1280px) | PASS — no horizontal page overflow, canvas renders, 6 CEFR rows, time filter |
| Main app's authenticated UI in a live Android browser | NOT RUN; browser restriction on local/virtual URLs |
| Live real-user sign-up, email confirmation, microphone | NOT RUN; do not interpret mocked tests as live verification |

The visual preview `LinguaOS_V14_1_Progress_Preview_390.png` is generated from a **mock example dataset** for visual checking only. The live site reads actual Supabase values.
