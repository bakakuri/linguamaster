# Stage-1 verification report — 2026-11-29

| Check | Result |
|---|---|
| Correct project chosen | PASS — `linguamaster` / `ezqyjcfngcpfeikzdqcu` |
| Backend migrations | PASS — 4 tables with RLS |
| Policy isolation | PASS — ownership predicates on SELECT/INSERT/UPDATE; authenticated role only |
| Anonymous access to profile table | DENIED |
| Supabase Security Advisor | PASS — 0 warnings |
| All JavaScript syntax | PASS (`node --check`) |
| Mock Auth + profile + word + lesson + recovery + logout | PASS (`tests/integration.mjs`) |
| Real Auth sign-up and email delivery | UNTESTED — do not claim success |
| Live client-side REST request | UNTESTED — browser networking restricted |
| Android/Termux test | UNTESTED — to be validated on device |
| Visual regression after integration | LIMITED — header/nav/banner markup and CSS untouched |

Do not use production user passwords during initial staging verification. Never put a secret/service_role key in frontend code.
