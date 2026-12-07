# V20.0 — Vercel backend foundation

This change adds Node.js Vercel Functions without replacing the existing Supabase database, Auth, RLS or atomic SQL RPCs.

- GET /api/health: runtime liveness only; it does not check database connectivity.
- POST /api/learning: authenticated progress summary and daily game summary. Only these two existing RPCs are allowed; user JWT is verified by Supabase Auth and passed through to PostgREST, with no privileged key.
- The deployed web client uses this API for those two read-only requests on *.vercel.app and linguamaster.site. Local static/Termux testing retains the original transport. Other features still use the existing Supabase backend.
- No SQL migration, user migration, or new paid service is required. Existing js/config.js remains the source of the public publishable key. Never add a service-role key there.
- Before production release: run npm test, deploy a Git preview, check /api/health, verify unauthorized POST returns 401, verify authenticated progress with a test account, and confirm offline/session behavior. Do not merge a failing preview.
