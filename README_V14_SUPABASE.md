# LinguaOS V14.0 — Supabase integration (Stage 1)

## Actual project
- Supabase project name: **linguamaster** (Fullstack organization)
- Project ref: `ezqyjcfngcpfeikzdqcu`
- Region: EU West (`eu-west-1`)
- API: `https://ezqyjcfngcpfeikzdqcu.supabase.co`
- This ZIP's frontend is preconfigured in `js/core/supabase.js` with the **public publishable key**. No secret/service_role key is included.
- Backend migrations **have already been applied** to the project. DO NOT run them again against the same project.

## What is connected
1. Supabase Auth: email/password registration, sign-in, token refresh, sign-out, email password-recovery request, recovery-link handling.
2. IndexedDB-backed persistent Supabase session (does not use `localStorage`). User is rechecked via `/auth/v1/user` on startup.
3. Authenticated `lm_profiles` row. Target language and selected CEFR level update it.
4. Learned/favorite word flags update `lm_word_progress`, then are restored after login/reload.
5. Completed lesson IDs update `lm_lesson_progress`. A1 percentage is calculated from *distinct* completed lessons, not incremented blindly.
6. Learning, quiz, and exercise events append to `lm_study_events`.
7. RLS policies: each authenticated user can access only their own rows. `anon` has no read privilege for these tables.

## Critical manual Supabase Auth configuration
In the Supabase Dashboard open Authentication → URL Configuration.
Set the **Site URL** to the actual website URL (if deployed), and add exact **Redirect URLs** for the deployed address and for your Termux local testing address, such as `http://127.0.0.1:8080/**`.
Supabase redirects need an allowlisted URL. If email confirmation is enabled, a newly registered user must click the verification link before signing in. Use a working SMTP provider when moving beyond testing (the default mail service has limits).
Authentication → Providers → Email must be enabled.

## Termux
```sh
cd ~/storage/downloads
unzip LinguaOS_V14_SUPABASE_STAGE1.zip -d ~/
cd ~/LinguaOS_v14_SUPABASE
python -m http.server 8080
```
Open `http://127.0.0.1:8080/` and create a **new Supabase account**. Pre-existing V13 demo-only IndexedDB accounts do not transfer automatically; do not expect the old local password to work. The old files are not removed.

## Boundaries and remaining work
- This is stage 1, **not** the complete A1–C2 backend. Learning content and many charts remain demo JSON/derived placeholder values.
- Active learning word/status and lesson-completion data are backed by Supabase. Some quiz sub-state, topic selection, achievements, time-series charts and detailed settings still use browser session/demo state.
- No server-side grade validation; client-side XP/events are not trusted for contests or rankings.
- We did not deploy to a hosting provider as part of this work.
- First-party REST client avoids a build step or external JS library. Auth and database rely on internet access; offline UX remains to be built.
- Verify signup, email confirmation, password recovery and microphone on a *real Android device* before a production release.

## Test results
- Supabase live schema: four tables, RLS enabled, owner-only policies verified.
- Supabase security advisor: 0 warnings after securing a pre-existing event trigger's API execute privileges.
- 23+ JavaScript syntax checks: pass.
- `node --experimental-default-type=module tests/integration.mjs`: pass with fake API responses (no real user created).
- Full browser-driven end-to-end test: not completed, local URL navigation blocked by the test environment.

## Backward compatibility
The original ZIP and the old standalone folder are preserved. Existing demo IndexedDB and session storage keys were not deleted, but are no longer accepted as an authenticated user in V14.
