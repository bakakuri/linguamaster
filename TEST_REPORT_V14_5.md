# LinguaOS V14.5 — verification

| Test | Result | Scope |
| --- | --- | --- |
| Supabase RPC `lm_device_diagnostics` deployed | PASS | Connected live Supabase project |
| RPC grants / `SECURITY INVOKER` | PASS | Read-only SQL inspection: anon denied, authenticated allowed |
| Actual Android sign-in and 2-device sync | **NOT TESTED** | Requires user's real Android session and second device |
| Localhost browser automation | **BLOCKED BY ENVIRONMENT** | `ERR_BLOCKED_BY_ADMINISTRATOR` |
| Inline browser diagnostics | PASS | Simulated auth/API, IndexedDB shim; six checks completed |
| Inline browser layout | PASS | 320px, 390px, 768px, 1280px; no horizontal overflow |
| PWA install/activation on actual Android | **NOT TESTED** | Service worker cache paths statically checked |
| Source JSON annotation integrity | PASS | Same 6,938 IDs/levels/translations/examples; 3,292 QA-tagged entries |
| Legacy sync regression suite | PASS | `node tests/sync-v14-4.mjs`, simulated REST/IDB |
| ZIP integrity | PASS | `unzip -t` |

**Caution:** Offline synchronization still depends on the user's device clock for ordering favorite changes. Diagnostic clock offset is a warning, not a fix for causality. No data was deleted in Supabase.
