# LinguaOS V14.6 — multi-device favorite conflicts & beginner lesson editing

**Project:** Supabase `linguamaster` (`ezqyjcfngcpfeikzdqcu`). **Frameworks:** none; Vanilla HTML/CSS/JavaScript, JSON, service worker, IndexedDB.

## What is genuinely new

1. **Server-versioned favorites (CAS)**. `lm_set_word_favorite_v2` runs in one SQL transaction under the signed-in user's RLS rights. Each word has a monotonic `favorite_revision` (not derived from Android clock). Same `p_operation_id` is idempotent; a stale `p_expected_revision` returns `status: conflict` without overwriting the server's newer favorite. SRS metrics are not touched by favorite changes.
2. **Persistent conflict quarantine**. IndexedDB outbox database `linguamaster-study-outbox-v143` is upgraded from version 1 to version 2, adding `conflicts`. Failed network operations remain in `operations`. Real version conflicts move atomically to `conflicts` and do not block later queue items. Previous V14.3–V14.5 *unsent favorites* are quarantined rather than silently replayed via the old timestamp-based RPC. Original offline records remain until acknowledged or explicitly resolved.
3. **User-visible conflict resolution**. In **პარამეტრები → რჩეულების სინქრონიზაციის კონფლიქტები**, use **კონფლიქტების შემოწმება**. For each conflict, choose **დავტოვოთ სერვერის** (discard that old local favorite mutation) or **ჩემი ცვლილების გამოყენება** (fresh read of the server revision; durable new queue mutation). The local operation is never silently applied over the newer server version.
4. **Device diagnostics** now report the unresolved conflict count alongside pending writes. Still no emails, access tokens or refresh tokens in the copied report.
5. **German A1 lesson editorial pass**. Twelve precise entries in the opening three A1 lessons have more natural German usage or corrected Georgian translations. Original and edited content are in `data/german/qa-edits-v14-6.json`. When the sentence changes, its previous phonetic text is intentionally cleared and flagged: it would no longer match the new sentence. The updated total is **3,300 distinct QA-flagged words** across 6,938 entries; this is not a count of confirmed errors.
6. **Three beginner dialogues** added to the first three A1 lessons, with grammar notes, Georgian translations and individual TTS play controls. Every lesson word now has both word and example sentence play controls. Other 117 lesson plans are unchanged.
7. **Offline PWA cache** version `linguaos-v146-static` now includes new CSS and dialogue JS. Shell header, sidebar and banner source files are unchanged.

## Run in Termux (Android)

```bash
cd ~/storage/downloads
unzip LinguaOS_V14_6_CONFLICTS_LESSONS.zip -d ~/
cd ~/LinguaOS_v14_6_CONFLICTS_LESSONS
python -m http.server 8080
```

Open `http://127.0.0.1:8080`, sign into the **linguamaster** Supabase Auth account, and use **პარამეტრები**. Browser data (including the offline queue) must not be cleared before the queue and conflicts are both zero. If a previous service worker is controlling the origin, reload after the new worker activates; do **not** clear site storage with unsent learning data.

## Supabase status

Migration **`linguamaster_v14_6_favorite_cas`** is already applied to the user's connected Fullstack / linguamaster database. SQL is bundled as `sql/stage_v14_6_favorite_cas.sql` for auditability; **do not rerun** it unnecessarily. New table: `public.lm_favorite_operations` with RLS and per-owner read/insert policies. New RPC: `public.lm_set_word_favorite_v2`. The RPC is `SECURITY INVOKER` and unavailable to the anon role. Existing user profiles/progress were not deleted or reset.

## Verify locally

```bash
python tests/verify-v14-6.py
node tests/sync-v14-6.mjs
```

The Node test models Supabase endpoints and IndexedDB; it is **not** a real authenticated multi-device Android test. Browser tests used an inlined HTML test harness and mocked Supabase responses. The actual backend schema, grants and Security Advisor were separately checked against the connected project.

## Honest limitations and safety

- **Real Android Chrome sign-in, PWA cache behavior, device-clock differences and simultaneous two-device writes have not been live-tested.** The above test suite simulates concurrent writes deterministically. V14.5 device diagnostics report from the user's phone is still needed for any device-specific issue.
- **Earlier websites still using V14.4's timestamp-based `lm_set_word_favorite` RPC can bypass the new versioned behavior.** The legacy RPC has *not* been disabled so existing deployments are not disrupted. Both devices should use V14.6; public launch should plan deprecation of the old RPC after checking pending old clients.
- **SRS review chronology** still uses source event timestamps; offline reviews on devices with badly wrong clocks may be ordered incorrectly. Favorite CAS solves favorites, not every conceivable SRS merge conflict.
- **Linguistic QA remains incomplete.** 3,300 entries are automatically flagged, including the 11 new sentences with intentionally missing phonetics. The dictionary is not officially certified for Goethe A1–C2. No phonetic transcriptions were invented.
- **Leaked password protection is disabled in Supabase Auth** according to Security Advisor. Turn it on before public launch: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Never put a `service_role`/secret key in the frontend. The shipped publishable key is intended for public frontend usage with RLS.
