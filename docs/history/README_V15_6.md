# LinguaOS V15.6 — Multi-tab session and offline sync hardening

## What this release changes

This is a **full, framework-free LinguaOS web application** built on the V15.5 sources. It preserves the existing header, sidebar, page banners, PNG assets, vocabulary, and lesson contents. The Supabase project remains `ezqyjcfngcpfeikzdqcu` (`linguamaster`). No production user records were deleted or altered during packaging.

### Functional improvements

- **Serialized refresh-token rotation:** the browser's Web Locks API coordinates refresh between tabs on the same origin. A waiting tab rereads the committed IndexedDB session rather than blindly refreshing with an old token.
- **Cross-tab sign-out/session updates:** BroadcastChannel sends only notification types, **not JWTs or passwords**. A sign-out or different-account sign-in triggers a fresh session load so protected content is not left visible in an outdated tab.
- **Reliable authentication cache commits:** new tokens are considered saved only after IndexedDB transaction completion, avoiding cross-tab races.
- **Serialized offline outbox flush:** only one tab at a time replays stored operations when Web Locks are available; SQL RPC idempotency still protects repeated sends.
- **Atomic favorite-conflict decisions:** queuing a user-selected replacement and retiring the old conflict are one IndexedDB transaction.
- **Sync now button:** Settings > Device and sync diagnostics shows successfully sent, still queued and conflicted operations. A remaining queue is not falsely marked "synced".
- **Browser feature diagnosis:** displays support for Web Locks and BroadcastChannel and warns about reduced guarantees in unsupported browsers.
- **Updated PWA cache:** `linguaos-v156-static`.

## Running in Termux

```bash
cd ~/storage/downloads
unzip LinguaOS_V15_6_SYNC_HARDENING.zip -d ~/
cd ~/LinguaOS_v15_6_SYNC_HARDENING
python -m http.server 8080
```

Open `http://127.0.0.1:8080` on the same Android device. On two separate physical devices, host the V15.6 site on an HTTPS origin (e.g., your Vercel project); the loopback address is accessible only to the device running the server. The original Vercel deployment **has not been updated by creating this ZIP**.

## What this release does NOT guarantee

- A real signed-in physical Android device or two-device synchronization test has **not yet been completed**; no diagnostic report from the actual device was supplied.
- The Playwright full-site localhost E2E test was blocked by the execution environment: `net::ERR_BLOCKED_BY_ADMINISTRATOR`. It is included in `tests/v15-6-browser.py` for running in a less restrictive environment.
- Multi-tab serialization requires the browser's Web Locks API. Unsupported browsers still have same-tab protection and server-side idempotency, but parallel-tab coordination is not guaranteed.
- Profile edits across separate physical devices still use last-write-wins updates. The existing word-review and favorite APIs have their own conflict/idempotency rules.
- Writing grammar hints are narrow pattern matches, not comprehensive linguistic evaluation; pronunciation "accuracy" remains text-recognition agreement, not acoustic phoneme analysis.
- User-controlled study events are not suitable for a fraud-resistant public XP competition.

## Security

The existing Supabase backend was **not migrated** in V15.6. Previously deployed RPC `lm_sync_roundtrip_diagnostic()` and `lm-writing-feedback` Edge Function V4 remain in place. Read `SECURITY_AUDIT_V15_6.md` and `ANDROID_V15_6_TEST_PLAN.md` before public release.

Do **not** post raw access or refresh tokens, passwords, or recovery links into support messages. The app's copied diagnostic report redacts common token, email, UUID and URL patterns but cannot guarantee removal of every arbitrary personal phrase.
