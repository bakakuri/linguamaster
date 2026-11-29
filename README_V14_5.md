# LinguaOS V14.5 — Android diagnostics & vocabulary QA

## What changed

1. **Settings → Device & synchronization diagnostics** (Georgian UI). Run on the *actual Android phone*: checks HTTPS / localhost, IndexedDB write/read, Service Worker and A1 offline cache, live Supabase health, pending outbox count, signed-in account/RLS diagnostic RPC and device-vs-server time difference. A copyable **sanitized report** includes no login email, account ID, password, refresh token or access token. Statuses distinguish OK, warning and error. The page is not a simulated status screen: actual checks run at button click.
2. **Supabase RPC `lm_device_diagnostics()`** installed in project `ezqyjcfngcpfeikzdqcu` (Fullstack / linguamaster). SQL is included in `sql/stage_v14_5_device_diagnostics.sql`. Runs as `SECURITY INVOKER`; anon execution revoked. Counts only user-owned records under existing RLS.
3. **PWA cache repair:** V14.4 pre-cache lacked `css/v14-3-offline.css`. V14.5 includes that CSS along with its own diagnostics CSS and JavaScript, and bumps cache to `linguaos-v145-static`.
4. **German A1–C2 quality flags**: 3,292 source entries (out of 6,938) carry QA labels based on reproducible audits; in lesson details, contextual warnings appear for generic examples or absent phonetics. No source wording or claimed CEFR level was silently changed. Reproduce annotations with `python tools/annotate_qa_v14_5.py`; summary in `data/german/qa-v14-5-integrated.json`.
5. Existing design, CSS classes of the shell, sticky header/sidebar, banners, 3D cards and prior learning logic remain in place.

## Run on Android Termux

```bash
cd ~/storage/downloads
unzip LinguaOS_V14_5_DEVICE_QA.zip -d ~/
cd ~/LinguaOS_v14_5_DEVICE_QA
python -m http.server 8080
```

Open **http://127.0.0.1:8080** in Android Chrome. Sign in using an account in the **linguamaster** Supabase project. An old browser-only IndexedDB account from V13 or earlier is not the same as a Supabase account. If email confirmation is required, first configure **Supabase → Authentication → URL Configuration** for the intended URL; a production deployment needs HTTPS.

### Run a real device diagnostic

1. Open **პარამეტრები** via the yellow left navigation.
2. Scroll to **მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა**.
3. Tap **შემოწმების დაწყება**. The six checks run in sequence; a missing login or cache is reported as a **warning**, not a success.
4. If an issue appears, tap **ანგარიშის კოპირება**, then paste the diagnostic text into ChatGPT. It contains no auth tokens or email.
5. Repeat once online, once offline. Before clearing Chrome app data, confirm pending operations = 0. Repeat on a second device signed into the same account to verify multi-device convergence.

### Actual online two-device checklist

- Device A: mark a word learned, wait until pending outbox = 0, refresh, confirm learned status.
- Device B: sign into the same account and refresh; confirm matching status.
- Device A offline: submit an SRS review; pending should increase. Reconnect; pending should drop to zero and the same review count appear on B.
- Complete a lesson on both: only one completion should count (backend idempotency).
- Try with clock automatic synchronization enabled; if clock differs from Supabase by >5 minutes, the diagnostic warns. Client-timestamp ordering of favorites is still clock-sensitive.

## Testing and limitations

- **Confirmed**: real Supabase RPC created; `SECURITY INVOKER`, member execution granted, anon execution denied; no actual user data was modified. Local browser *inline* tests (simulated backend) passed diagnostics, navigation and 320/390/768/1280px widths. JavaScript syntax, JSON integrity and the V14.4 regression suite passed.
- **Not confirmed from this environment**: Android microphone permissions, true Android Chrome sign-in/email deep links, Service Worker offline fetch on Android, real REST writes on two devices and clock-skew conflict resolution. Only the user can run the on-device check and share the result.
- The lexicon is user supplied, **not officially Goethe certified**. 3,292 records need human review; automatic flags are not established errors. The 120 lesson plans still cover 1,800 selected words, not all 6,938.
- Supabase Security Advisor currently reports **Leaked Password Protection Disabled**. This Auth setting must be enabled in the dashboard before public launch. It has not been changed automatically: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Only public publishable client key is bundled; no `service_role` key should ever be copied to the frontend.
