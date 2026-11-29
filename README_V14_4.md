# LinguaOS V14.4 — Conflict-safe Supabase sync and lexical QA

## Installation on Android / Termux

```bash
cd ~/storage/downloads
unzip LinguaOS_V14_4_CONFLICT_SAFE.zip -d ~/
cd ~/LinguaOS_v14_4_CONFLICT_SAFE
python -m http.server 8080
```

Open **http://127.0.0.1:8080** in Android Chrome (or supported browser). A first online load is needed before offline resources can be cached. If an older Service Worker is installed, reload the page once more so the new `linguaos-v144-static` cache takes control.

Connected backend: **Supabase project `linguamaster`**, project ref `ezqyjcfngcpfeikzdqcu`. The only key bundled in the browser is the Supabase **publishable key**; no service-role, secret or database password is included.

## Features added

- **One RPC = one transaction** for each SRS review, lesson completion and favorite operation; uses `SECURITY INVOKER`, account-owned RLS and `auth.uid()`.
- **Idempotent SRS reviews**: UUID operation IDs persist in the IndexedDB offline queue. Replaying an operation never produces a second review or duplicate review event.
- **Out-of-order reviews**: a word's review history is replayed in ascending `(reviewed_at, UUID)` order, and the server recomputes SRS due dates, repetition count, ease and learned state. Upload arrival order does not drop another device's review. The authoritative current schedule is in `lm_word_progress`.
- **Favorite flag isolation**: favorite changes do not overwrite learned/SRS fields. Competing favorite changes use a deterministic `(client timestamp, operation UUID)` ordering. This ordering assumes reasonably synchronized device clocks.
- **Lesson completion idempotency**: the first successful completion records one completion event, subsequent retries do not duplicate it. The server does not yet independently check lesson-test answers.
- **Legacy queue support**: outstanding V14.3 word/review/lesson upserts are converted to the V14.4 RPC protocol on delivery. Preexisting queue data is not cleared.
- **Resume refresh**: when a tab reopens or an internet connection returns, the app uploads pending operations and refreshes visible vocabulary/progress from the server. The header, sidebar and banners remain unchanged.
- **Cache version bump** to `linguaos-v144-static`; no UI redesign.
- **Linguistic QA** on all 6,938 German A1–C2 entries, with CSV issues list, JSON aggregate, and reversible normalization log.

## Linguistic QA results

**Source:** user's German A1–C2 JSON (plus the 67 retained demo entries). This does **not** constitute external verification of official CEFR, translations or pronunciation.

The pre-clean audit flagged: 1,883 word IPA strings containing invisible Unicode formatting characters, 1,888 missing sentence pronunciations, 1,687 generic example sentences and 66 missing Georgian approximations. **Only the 1,883 invisible format characters were removed from the IPA field**, without replacing visible phonetic glyphs. The log is in `data/german/qa-normalizations-v14-4.json`. After this normalization, 3,292 distinct entries still have at least one QA flag (the flags overlap).

See `data/german/qa-review-v14-4.csv` for itemized issues, `data/german/qa-review-v14-4.json` for aggregate results, `tools/audit_lexicon.py` to reproduce the audit, and `tools/normalize_ipa_controls.py` for the normalization procedure. Do not treat automatic warnings as proven linguistic mistakes.

## Database migration

The additive SQL migration in `sql/stage_v14_4_conflict_safe.sql` was applied to the existing **linguamaster** project. **Do not re-run it unless moving to another database or deliberately restoring schema**. It adds two favorite conflict-tracking columns, an index and three RLS-aware RPCs. It **does not delete or reset data**.

To review the functions: **Supabase Dashboard → Database → Functions**. For RLS: **Database → Tables → lm_word_progress**, and check the RLS policies. The permissions are restricted to `authenticated` and the individual account.

## Tests and actual limits

Run:

```bash
node tests/sync-v14-4.mjs
python tools/audit_lexicon.py
```

The test uses a simulated Supabase API and a transaction-aware IndexedDB shim; it does not create real accounts. It checks sign-in logic, separate favorite/SRS flags, offline writes, reconnection, duplicate replay, out-of-order device events, lesson idempotency, legacy queued operations and progress retrieval. All JS and JSON files are syntax-checked in this package. Live backend schema, RPC visibility and RLS privileges have been inspected using the connected Supabase project.

**Still requiring a real-device / real-user test:** Android Chrome sign-up, email verification/redirects, user sign-in, full PWA caching, real REST writes, device A/B synchronization, security of user sessions, and multi-device clock drift. Browser automation cannot navigate a localhost address in this environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). We do not claim end-to-end Android validation.

**Important security warning:** The Supabase project currently reports that Leaked Password Protection is disabled. Enable it in Supabase Auth settings before launching publicly: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

**Limitations:** Authentication requires live internet on first sign-in. Queued items are tied to the correct user; clearing Chrome site data before pending=0 may lose unsynced changes. Old client-side versions can still use legacy direct table writes; for rigorous enforcement a later version should restrict legacy endpoints after everyone upgrades. XP remains informational, because clients can report exercise and quiz outcomes without authoritative server scoring. An incorrect device clock can affect favorite conflict order, and a review timestamp more than one day in the future is currently rejected by the server. Not all 6,938 words are included in the 120 lessons; the remaining words are accessible in vocabulary.

## Two-device manual smoke check

1. Open V14.4 on Android Chrome; register/sign in and complete email confirmation if required.
2. On the **vocabulary** page, mark a word learned; confirm **Pending → 0** and refresh to verify persistence.
3. Sign into the same account on a second device/browser and verify the learned word is visible.
4. Disconnect device A, rate an SRS word and change a favorite; ensure pending count increases.
5. Change the same favorite on device B after A's action; reconnect A and check newest timestamp wins, while review count retains both events.
6. Complete the same lesson on both devices, confirming progress counts it once.
7. Return to each foreground tab and refresh; verify data convergence and no duplicate XP on repeats.
8. Check `Supabase → Table Editor` for `lm_word_progress`, `lm_word_reviews`, `lm_lesson_progress`, `lm_study_events`; use **RLS policies** to ensure each account sees only its own data.
