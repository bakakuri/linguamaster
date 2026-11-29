# V14.6 verification report — 2026-11-29

| Check | Result | Limits |
|---|---|---|
| Supabase migration `linguamaster_v14_6_favorite_cas` | PASS | Connected project; additive DDL, no deletions |
| `lm_set_word_favorite_v2` permissions | PASS | `SECURITY INVOKER`; anon denied, authenticated execute allowed |
| `lm_favorite_operations` RLS | PASS | RLS enabled; owner-only policies |
| Supabase Security Advisor | WARN | Leaked password protection disabled (Auth setting) |
| Node simulated integration: login, profile, review, lesson, favorites | PASS | Synthetic REST and IndexedDB, **not live user login** |
| Favorite CAS stale-write rejection and idempotent UUID | PASS | Simulated RPC |
| Conflicting offline write quarantined without blocking queue | PASS | Simulated RPC, in-memory IndexedDB |
| Manual conflict resolution and fresh server version | PASS | Simulated API |
| Legacy V14.3 unsent favorite quarantine | PASS | Simulated migration |
| Real browser inline UI: settings conflict card & six diagnostics | PASS | Chromium, mocked Supabase |
| Real browser inline UI: A1 lesson 1 (15 words, 4 dialogue lines, 30 audio controls) | PASS | Chromium, mocked Supabase |
| 320, 390, 768, 1280px width on settings/lesson pages | PASS | No horizontal document overflow |
| Dictionary: 6,938 IDs, six levels, lesson references and no duplicate IDs | PASS | Static JSON integrity |
| German lesson plans: 120 lessons × 15 distinct words | PASS | Static validation |
| A1 editorial log | PASS | 12 documented corrections; 3 supplemental dialogues |
| JavaScript syntax, relative JS import paths | PASS | Node check and filesystem |
| PWA precache references | PASS | All 73 file paths exist; not an Android offline runtime test |
| Live Android Supabase sign-in and 2-device sync | **NOT TESTED** | Requires actual devices and credentials |
| Real Android offline Service Worker | **NOT TESTED** | Requires phone/browser environment |

**No real user's Supabase profile, progress, passwords or learning events were edited by tests.**
