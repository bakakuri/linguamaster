# LinguaOS V15.6 — Testing report

**Date:** 2026-11-29  
**Basis:** local V15.5 project ZIP, real Supabase schema/advisor inspection, Node simulated API/IndexedDB tests and Chromium static HTML fixture.  
**Backend project:** `ezqyjcfngcpfeikzdqcu` (`linguamaster`).

## Confirmed results

| Test | Result | Evidence / limitation |
| --- | --- | --- |
| Multi-tab same-account token handoff | PASS | `node tests/v15-6-multi-tab.mjs`, shared IndexedDB mock |
| Simultaneous expired JWT in two tabs | PASS | 1 refresh request; Web Locks serialized |
| Two-tab outbox replay | PASS | one favorite mutation reaches simulated server |
| Favorite conflicts | PASS | remote state preserved; atomic local resolution |
| Sign out in one tab | PASS | second tab clears old auth state after BroadcastChannel notification |
| Original V14.6 sync regression | PASS | SRS/lessons/conflicts/offline/replay tests |
| V15.5 JWT/diagnostic regression | PASS | expired JWT retry, RPC, safe report, no essay resend on connection error |
| Edge Function simulated security | PASS | Auth, explicit consent, 30/day limit, no raw essay stored; `node --experimental-strip-types tests/v15-2-edge-sim.mjs` |
| German independent-rule corpus | PASS | 204 manually authored examples, source-specific limited rule check; not representative of arbitrary German |
| Curriculum integrity | PASS | 6,938 records, 467 lessons, every vocabulary ID assigned to a lesson |
| ES Module imports + 42 JavaScript syntax | PASS | `python tests/v15-6-integrity.py` |
| Static diagnostics layout at 320/390/768/1280 | PASS | `python tests/v15-6-static-preview.py`; illustrative static content |
| Live Supabase RLS | PASS | 8/8 `lm_*` tables have RLS, anon SELECT disabled |
| Live Edge Function status | VERIFIED | `lm-writing-feedback` V4 ACTIVE, `verify_jwt=true` |
| Complete hosted browser E2E | **BLOCKED** | Playwright attempted localhost but browser returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` |
| Android physical login / two-device sync | **NOT TESTED** | no direct device or real diagnostic report provided |

## Commands

```bash
node tests/v15-6-multi-tab.mjs
node tests/sync-v14-6.mjs
node tests/v15-5-auth-diagnostics.mjs
node --experimental-strip-types tests/v15-2-edge-sim.mjs
node tests/v15-5-independent-corpus.mjs
python tests/v15-6-integrity.py
python tests/v15-6-static-preview.py
```

## Known limitations

- Multi-device behavior is tested with a shared mock server and two tab-like module instances. **It is not a real two-phone test**.
- `BroadcastChannel` and `Web Locks` require browser support; a warning is shown if unavailable.
- Real Supabase write/read/delete operation was not invoked under a genuine user JWT by this test suite; only the SQL shape, grants and simulated client response were verified.
- The Supabase Security Advisor lists `auth_leaked_password_protection` as a WARNING; not changed.
- Full JS-in-browser page/navigation E2E was blocked by sandbox network policy; static layout and Node module tests were run separately.
- Lesson content and linguistic data from previous versions remain and still require comprehensive human review.
