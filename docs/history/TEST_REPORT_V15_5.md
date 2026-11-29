# V15.5 test report — 2026-11-29

## Verified locally (automated)

| Test | Result | Meaning |
|---|---|---|
| JS module syntax + `sw.js` | PASS | Node syntax only, not end-to-end browser behavior |
| German A1–C2 JSON parse | PASS | Syntax integrity |
| V14.6 offline & 2-device simulated RPC integration | PASS | Simulated API and IndexedDB logic (not live Android) |
| JWT-expiry retry → refresh → one Edge retry | PASS | Simulated auth responses |
| Submitted writing POST network failure | PASS | No automatic second POST |
| Device diagnostic RPC response validation | PASS | Simulated success/failure shapes |
| Export report privacy redaction | PASS | Bearer token, API keys, emails, UUIDs, URLs removed |
| 123 old German sentences | PASS | 55 target-error examples / 68 target-clean examples |
| 204 new German sentences | PASS | 83 target-error / 121 target-clean, after one identified missed pattern fixed |
| Zip integrity | Run during packaging | Check archive entries |

## Verified in live Supabase metadata

- `public.lm_sync_roundtrip_diagnostic()` migration was applied to project `ezqyjcfngcpfeikzdqcu`.
- Function uses **SECURITY INVOKER**, anonymous execution disabled, authenticated execution granted.
- `lm-writing-feedback` Edge Function was deployed with **version 4**, status **ACTIVE**, `verify_jwt:true`.
- No existing user, lesson or vocabulary rows intentionally modified.

## Not verified

- **Real authenticated RPC roundtrip on a live Android user session** (requires actual signed-in device).
- **Real Android microphone and SpeechRecognition** support.
- **Two physical devices** reproducing a sync conflict.
- Full-browser navigation automation: Chromium's local/virtual navigation was blocked by `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Source-level and isolated UI tests cannot replace this test.
- Full German grammatical accuracy / professional CEFR certification.

## Linguistic scope and statistical caveat

The independent 204-case fixture was newly authored and pattern-labelled for this project. It is not a random sample of authentic learner essays; sensitivity/specificity computed on it would **not generalize** to free text, idioms, ellipsis, quotation or complex subordinate clauses. V15.5 does not produce a phonemic pronunciation score.
