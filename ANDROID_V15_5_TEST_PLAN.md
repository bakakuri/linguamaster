# V15.5 — real Android test checklist

## First device

1. Make sure the newest V15.5 files are served (avoid loading a stale service-worker cache). Open the page in Chrome over HTTPS on Vercel or `http://127.0.0.1:8080` on the Termux phone.
2. Sign in to the **actual** `linguamaster` Supabase account; test logout and sign-in again. Do not send your password or session token in chat.
3. Go to **პარამეტრები → მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა → შემოწმების დაწყება**.
4. Expect **„Supabase ჩაწერა/წაკითხვა/წაშლა“** to be green after login. If it fails, copy the redacted diagnostic report and send it here. No persistent word, lesson or XP count should change just because the probe ran.
5. Confirm **„წერის შეფასების სერვისი“** is green and reports approximately 47 pattern rules. This sends **no essay**, only an authenticated GET readiness request.
6. In a B2 lesson, type a short text with `Ich haben Zeit.`, deliberately **do not** check consent, press the server-check button and verify nothing is transmitted. Check consent and try again; it should suggest `habe` and explain the narrow rule.

## Offline and second device

7. Turn off Wi-Fi/mobile data **after** the lesson has loaded. Mark a vocabulary card as learned; verify the queued state persists across a page reload. Reconnect and repeat diagnostics. Do not clear browser storage before the queue is empty.
8. On a second phone signed in as the same user, change a favorite word. Make a conflicting offline change on the first phone, reconnect, and confirm that **Settings → Sync conflicts** offers a decision instead of silently overwriting either device.
9. Confirm lesson completion and SRS due dates appear consistently on both phones. Note the clock times and current selected language/level if there is a discrepancy.
10. Test microphone permission and speaking recognition using the supported Android browser. Speech-to-text matching is not phonetic accuracy scoring.

## Report to share

Copy the text from **„ანგარიშის კოპირება“** and indicate which manual step failed. The exported diagnostic redacts account identifiers and common secret formats, but review it yourself before sharing. Never share passwords, session tokens or Supabase service-role keys.

## Not automatically covered

Physical-device microphone permissions, push notifications, cross-device conflicts, browser background evictions, on-device HTTPS/Service Worker installation and user-specific Supabase Auth settings cannot be conclusively verified from the isolated test environment.
