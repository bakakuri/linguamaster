# LinguaOS V15.6 — Security and production-readiness audit

Scope: `linguamaster` Supabase project (`ezqyjcfngcpfeikzdqcu`), publicly shipped Vanilla JS source, Auth refresh/recovery, IndexedDB queue and storage, API RPC access. Audit date: 2026-11-29.

## Verified in the real Supabase project

- All 8 public `lm_*` data tables have `row security` enabled; none has an anonymous SELECT grant.
- RLS policies exist on all 8 data tables.
- `lm_sync_roundtrip_diagnostic()` is `SECURITY INVOKER`, callable by `authenticated` but **not** `anon`.
- `lm-writing-feedback` is ACTIVE (V4), and `verify_jwt=true` in the Supabase function configuration.
- Supabase Security Advisor reports **one warning**: `auth_leaked_password_protection` is disabled. This setting was **not changed**. Per the published Supabase docs, this feature is available on Pro and higher plans: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Performance Advisor reports one informational `unused_index`. Indexes were not removed without workload/EXPLAIN measurements.

## Code controls strengthened

- The browser contains only a Supabase **publishable** key (no server service-role or secret key is embedded in the app).
- Auth refresh occurs inside Web Locks when available. Session cache writes await IndexedDB transaction commit.
- Cross-tab updates use only event names; no credentials are sent in BroadcastChannel messages.
- Queued writes are isolated by user ID. A mutation created under another account is not replayed by the active account.
- Local favorite-conflict resolution is atomic and cannot accidentally drop a user's choice between two separate IndexedDB transactions.
- Existing server RPCs provide idempotent SRS updates and last-known-revision favorite conflicts.
- Diagnostic report redacts recognized JWTs, bearer headers, API keys, emails, UUIDs and URLs. It is not a universal data-loss prevention mechanism.

## Remaining release blockers / risks

1. **Physical device test pending:** sign-in, email verification/recovery, cached-data restart, microphone permissions, two-device sync, real writes and real conflict resolution must be tested with users' explicit credentials on their devices.
2. **Password protection warning:** enable Supabase leaked-password checking if the project's plan includes it, and separately enforce reasonable minimum length and password policy.
3. **XSS risk:** the app builds complex UI strings with `innerHTML`. Existing escaping helpers reduce risk, but a dedicated DOM injection review, Content Security Policy rollout and dynamic user-content sanitization are required before a public launch.
4. **Session storage:** browser IndexedDB stores session credentials in the origin and is not encryption-at-rest for someone with access to an unlocked device/profile. Protect the device and origin, and never publish a private Supabase secret.
5. **Multi-device profile conflicts:** independently edited profile fields are currently last-write-wins; distinct physical devices do not use browser Web Locks. Server-side optimistic concurrency would be required for strict profile conflict prevention.
6. **XP integrity:** client-generated study event scores remain informational and are not anti-cheat verified.
7. **Web Locks absent:** parallel-tab reliability degrades; diagnostics warns and the user should keep one active tab.
8. **Backups / deletion / legal review:** recovery drills, data-retention policy, subject-right requests and formal GDPR compliance review are outside the tested scope.

**Release judgment:** V15.6 is a stronger functional test build, **not** yet a fully certified production-ready release.
