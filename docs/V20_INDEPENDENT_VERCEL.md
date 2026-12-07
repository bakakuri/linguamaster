# V20.0.1 — independent Vercel preview

This branch is based directly on main, not the earlier Supabase-dependent backend PR. It never calls Supabase in its independent API. Existing production frontend is unchanged and still uses its existing backend; do not merge until the remaining modules are migrated.

## Provisioning (Vercel only)
1. Create/import project linguamaster from bakakuri/linguamaster, framework Other; deploy this branch as Preview.
2. Connect a **private** Vercel Blob store to this project, preview environment only. The server uses the managed BLOB_READ_WRITE_TOKEN. Do not expose it in browser or GitHub.
3. Set preview-only LM_PILOT_INVITE and LM_ACCOUNT_KEY to separately generated random secrets of at least 32 characters. Keep account key stable. Set LM_PILOT_ENABLED=1 only on a protected preview after configuring Vercel Firewall rate limits for POST /api/standalone and enabling deployment protection. No secrets in code.
4. Verify GET /api/health, POST /api/standalone and /standalone.html with test accounts only. Production is hard-disabled. Test private store reads/writes, duplicate account handling, concurrency, logout, cross-account isolation and WAF. Unit tests use in-memory fake storage; they do not prove live storage.
5. The standalone page is a technical test harness, not a lesson player. Completed lesson numbers and word IDs are bounded but not yet checked against a real curriculum.

## Remaining work before public launch
- Replace existing JS backend adapter and every dependent module, including SRS/word progress, lesson attempts, exams, favorites, admin permissions/content, chat, leaderboards, media and sync. Preserve the existing UI.
- Add validated curriculum identifiers and server-side scoring; account recovery/verification policy, multi-device sessions, account deletion, audit/backup/restore, durable abuse controls, security review.
- Decide separately about existing users and historic data. No migration or external access is authorized; independent accounts start empty.
- Private Blob is an object store, not a relational database. Per-account ETag CAS avoids lost writes for the pilot, but production scaling, indexes, query/transaction needs and quota must be assessed. No paid integration has been enabled.
