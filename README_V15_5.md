# LinguaOS V15.5 — Android diagnostics and German grammar QA

## What changed

- **Real Supabase RPC deployed**: `public.lm_sync_roundtrip_diagnostic()` (`SECURITY INVOKER`; `authenticated` only). The function inserts, reads and deletes a unique *temporary study-progress row* in one database transaction, without changing users' completed lessons, SRS or vocabulary records. Anonymous users cannot execute it.
- **Settings diagnostics** adds a write/read/delete test and continues the existing online Auth, progress, IndexedDB, Service Worker and Edge Function GET checks. It deliberately sends **no essay, audio, password or access token inside its copied report**.
- **Auth retry reliability**: For the writing Edge Function, an expired JWT with HTTP 401 triggers a single refresh and retry. Network errors and 403 responses do **not** trigger automatic replay of submitted essays.
- **Log privacy**: Email addresses, Bearer tokens, publishable/secret key strings, UUIDs, full URLs and JWT-like strings are redacted from copied diagnostic reports.
- **Grammar QA**: 204 newly authored German sentences in `data/assessment/v15-5-independent-corpus.json`, separate from the earlier 123-sentence suite. One missed example (`Wir glauben das er ...`) motivated a narrow addition to the existing `das/dass` pattern. The 47-pattern deterministic rules are now `de-rules-v15.5.0`.
- **Supabase Edge Function** `lm-writing-feedback` redeployed **V4 ACTIVE** with the updated rules. The UI and all existing learning functionality remain in place.
- **PWA cache identifier** moved to `linguaos-v155-static` to prevent stale script reuse.

## Run on Android / Termux

```sh
cd ~/storage/downloads
unzip LinguaOS_V15_5_ANDROID_QA.zip -d ~/
cd ~/LinguaOS_v15_5_ANDROID_QA
python -m http.server 8080
```

Open `http://127.0.0.1:8080` on the same phone. Go to **პარამეტრები → მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა → შემოწმების დაწყება**.

See `ANDROID_V15_5_TEST_PLAN.md` for real-device validation.

## Safety and limits

- `sb_publishable_...` is a **public** client API key; never put service-role or secret keys in the browser.
- An authenticated request to the Edge Function still requires explicit per-submission consent for sending a learner's writing draft.
- The `lm_sync_roundtrip_diagnostic()` probe changes **no persistent learning records** after success; if a step fails, the database transaction rolls back.
- The independent test set is a **human-written, narrowly labelled pattern-checking corpus**, not an externally certified linguistic benchmark, not an independent professional annotation panel, and not evidence of comprehensive German grammar accuracy.
- The speech module **compares transcribed words**, not acoustic phonemes; it is not a CEFR or accent score.
- Physical Android login, microphone, multi-device synchronization and offline PWA installation remain **unverified** in this execution environment.
- Existing Supabase data were not deleted or reset. The new RPC was applied non-destructively.
- This ZIP does not update the Vercel deployment.
