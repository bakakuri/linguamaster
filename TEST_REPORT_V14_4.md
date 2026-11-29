# LinguaOS V14.4 verification

| Check | Result | Scope |
|---|---|---|
| Supabase schema migration | PASS | Applied to `ezqyjcfngcpfeikzdqcu` non-destructively |
| RPC access control | PASS | All three functions `SECURITY INVOKER`; `anon EXECUTE = false`, `authenticated EXECUTE = true` |
| Row-level security | PASS | Existing `lm_*` tables have RLS enabled |
| Integration test | PASS | Node + simulated REST/IndexedDB, eight functional test groups; 17 RPC test requests |
| Replay idempotency | PASS (mock) | Same review UUID posted twice, count remains unchanged |
| Two-device out-of-order events | PASS (mock) | Older review delivered last, timeline still computed chronologically |
| Separate favorite conflicts | PASS (mock) | Deterministic last timestamp winner, SRS unchanged |
| Offline then reconnect | PASS (mock) | Failed first flush retained queue; next flush drained it |
| Old V14.3 outbox replay | PASS (mock) | Legacy progress/review/event converted without double SRS |
| Lesson duplicate completion | PASS (mock) | Lesson event only recorded once |
| Lexicon integrity | PASS | 6,938 entries; 20 × 15 unique lesson assignments per level |
| IPA format-character cleanup | PASS | 1,883 invisible characters removed with reversible log |
| Remaining lexicon QA flags | REVIEW NEEDED | 3,292 distinct entries, automated heuristic warnings |
| JavaScript syntax / JSON parse | PASS | All files |
| Actual Android/real Supabase account sync | NOT TESTED | Requires device, confirmed account and live API network |
| Browser localhost automation | BLOCKED | `net::ERR_BLOCKED_BY_ADMINISTRATOR` (automation environment restriction) |

**Security Advisor:** One Auth warning remains: leaked password protection disabled. https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

The tests establish code-path correctness in an emulated client and database; they are not proof of full production readiness. Do not claim that user passwords, device network state, multi-device clock skew or real network error behavior were exhaustively tested.
