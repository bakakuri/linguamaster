# V15.5 Changelog

**Base:** LinguaOS V15.4, no redesign.

1. Added RLS-respecting Supabase RPC `lm_sync_roundtrip_diagnostic()` with insert/lookup/delete in one atomic PostgreSQL invocation.
2. Added a server write/read/delete step to the existing device diagnostic view, without disclosing personal information.
3. Protected client-side error messages and exported diagnostic report via deterministic redaction.
4. Added Edge Function JWT-expiry recovery (one retry only on explicit HTTP 401 expired-JWT errors).
5. Prevented network-error retry of consented learner essay submissions.
6. Added an independently authored second test set of 204 German sentences and fixed one missed `glauben ... das` rule pattern.
7. Upgraded deployed Supabase `lm-writing-feedback` from V3 to V4.
8. Updated Service Worker static cache namespace to V15.5.
9. Added focused Node.js tests and revised Android manual-test instructions.

### Preserved
- All visual shell assets / branding, navigation, banners and existing lessons.
- 6,938 German word records, 467 lesson plans, previous offline/SRS features.
- Existing Supabase users, vocabulary, lessons, study events and reviews.

### Known restrictions
- Browser navigation to local URLs is blocked by the execution environment's administrator policy; real page navigation was **not** validated here.
- Auth/SRS/diagnostic client scenarios ran with **simulated Supabase responses**; server RPC deployment and grants were checked on the real project, but physical Android authenticated execution remains untested.
- The new German corpus checks only specific pattern warnings; it does not constitute full German-language correctness verification.
