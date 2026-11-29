# Android / two-device verification — LinguaOS V15.6

## Requirements

- A and B must use **the same deployed V15.6 code** on the **same HTTPS origin**. `http://127.0.0.1:8080` works only on the one device running Termux and is not sufficient for a two-phone comparison.
- Sign in to the same test account using its real password yourself. **Do not send credentials, JWTs, or recovery links** to an assistant or a support agent.
- Prefer Android Chrome/Chromium with Web Locks + BroadcastChannel; Settings diagnostics reports support.
- Back up important local changes by using **სინქრონიზაცია ახლავე** before clearing browser data. Never clear storage with a nonzero pending count.

## Test A — One-device authentication + diagnostics

1. Open V15.6 on Android A, sign in, reload the page and verify you are still signed in.
2. Open `პარამეტრები → მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა` and select `შემოწმების დაწყება`.
3. Review all checks; verify the server write/read/delete diagnostic says it succeeded **without changing your learning counts**.
4. Select `ანგარიშის კოპირება` and share only the redacted report if troubleshooting is needed.
5. Open the app in a second tab, sign out from the first, and confirm the second tab no longer displays the protected dashboard.
6. Log back in. If there was a login or refresh error, note which check failed; do not share a token.

## Test B — Learning sync between two devices

1. On Android A mark an identifiable test word as learned and/or favorite. Tap `სინქრონიზაცია ახლავე` and verify `0` pending items.
2. On Android B (same HTTPS origin, same user) open the vocabulary page and refresh. The updated state should appear.
3. On Android A enable airplane mode, mark another word as learned, and verify Settings reports at least one pending operation.
4. Reconnect A; tap `სინქრონიზაცია ახლავე`; refresh B and verify the new state appears.
5. Create a **favorite conflict**: take A offline, change a favorite; while A is offline change the **same** favorite on B and sync B; reconnect A and tap sync. A should expose a conflict under Settings rather than silently overriding B.
6. Choose `დავტოვოთ სერვერის` or `ჩემი ცვლილების გამოყენება` once. Recheck the word on both devices. Only the selected outcome should remain.
7. Reload both devices and verify no repeated events, lost learning status, or unexpected signouts.

## Test C — Offline shell and other device capabilities

1. While online open the app and A1 lessons at least once; wait for the Service Worker to activate.
2. Disconnect and reload; confirm previously cached content renders. Other language levels must be opened online at least once before relying on them offline.
3. Test speech playback and microphone with Chrome permission prompts. Microphone recognition quality is browser dependent and **not** phoneme grading.
4. After restoring connectivity, check that pending count becomes zero and Supabase diagnostics remains available.

## If a test fails

Record: the exact test, Android/browser versions, resulting diagnostic status, expected behavior, actual behavior, and whether VPN/adblock/data-saving is enabled. Do not share private credentials.

## Not yet executed here

No physical Android device has been controlled by the test environment, and no actual user-session-based two-device verification has been completed. The above steps are a validation plan, not a certification.
