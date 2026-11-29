# LinguaOS V18.7 — Android QA, Offline Sync, Phoneme Adapter, Mock Exams & Backup Operations

**Basis:** V18.2 Learning Suite. All 6,938 vocabulary entries, 467 lessons, 27 learning modules and existing Supabase migrations/data are preserved. No real production deployment in this archive-generation task.

## Implemented

- **V18.3 Android QA:** repeatable Chromium mobile viewport smoke runner `tests/v18-7-mobile-browser-smoke.py`, physical Android Chrome/Firefox acceptance plan `ops/ANDROID_CHROME_FIREFOX_CHECKLIST_V18_7.md`. Full on-device test **NOT performed**.
- **V18.4 Database backup:** operator-only `ops/backup_and_restore_check.sh` creates **AES-256 encrypted GPG output** using `pg_dump` in memory and verifies the dump's structure using `pg_restore --list`. Optional local **disposable database** restore with explicit confirmation. Database credentials, full user data and any real backup **NOT included in ZIP**. No full database backup/restore was run during this task because backup credentials and an isolated restore target were not available.
- **V18.5 Offline sync:** additional auth-switch check before replay and after server response. Existing RLS-protected RPCs, idempotency keys, conflict decisions and IndexedDB snapshot isolation retained. A first login and downloads still require online access; offline operations are retried when connected. Manual two-device QA pending.
- **V18.6 Real provider integration:** optional Azure Speech Pronunciation Assessment Edge Function `supabase/functions/lm-pronunciation-v186/index.ts`, WAV encoder/recorder `js/core/phoneme-assessment-v186.js`, UI consent and provider result view. **Not functional until Azure subscription configured, quota migration applied, function deployed, and end-to-end verified.** Audio is only sent with explicit permission; no secret keys or audio are saved in the app. Existing acoustic practice remains available without Azure.
- **V18.7 Examination:** original A1–C2 practice questions across listening, reading, writing and speaking, 6 tasks per level. Reading and listening grade automatically; writing and speaking show manual-review status. This is **not** an official Goethe test and **not** an independently CEFR-calibrated/certified examination.

## How to run

```sh
unzip LinguaOS_V18_7_QA_OFFLINE_SPEECH_EXAMS.zip -d ~/LinguaOS-v187
cd ~/LinguaOS-v187/LinguaOS
python -m http.server 8080
```
Open `http://127.0.0.1:8080` on the same phone. Real microphone permission requires HTTPS or localhost. Go to **ჩემი გეგმა → A1–C2 გამოცდა**.

## Optional phonemic provider setup

1. Obtain a speech subscription and **review its pricing/retention policy**. Azure Speech supports phoneme-granularity scoring via Pronunciation Assessment REST/SDK (but available phoneme labels vary by language/locale).
2. On Supabase secure infrastructure, apply `supabase/007_v18_6_pronunciation_quota_OPTIONAL.sql` after backup. The function is owner-agnostic but checks authenticated user and limits quota to 30 requests/day.
3. Set protected Edge Function environment variables: `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `PUBLIC_APP_ORIGIN` (your exact deployed HTTPS origin). Never place the key in JavaScript, GitHub or user files.
4. Deploy `lm-pronunciation-v186` from this ZIP; review Supabase function JWT verification settings. Run provider-backed tests, quota tests and error/cost monitoring before enabling publicly.
5. If the provider is not configured, the microphone-based local acoustic feedback still works, and the optional remote score reports that the service is unavailable; **it never invents phoneme scores**.

**Privacy:** Audio may be transmitted to Azure only with user consent. Check provider region, data residency, retention and user notice before rollout. The Edge Function does not store WAV files, but the provider's own retention policy applies.

## Full database disaster recovery

The operator must provide a privileged `LINGUAOS_DB_URL` through a secure environment, a strong GPG passphrase, and (for a genuine restore drill) a separate disposable local/staging Supabase-compatible PostgreSQL database.

```sh
pkg install postgresql gnupg
bash ops/backup_and_restore_check.sh
# Optional, only after a disposable compatible local database exists:
bash ops/backup_and_restore_check.sh --verify-restore-on-local
```

Commands require `LINGUAOS_DB_URL`; the restore test also requires `LINGUAOS_LOCAL_TEST_DB_URL` and explicit confirmation. **Never run restore against production.** A generic PostgreSQL instance may not have Supabase Auth/Storage roles/extensions; validate in an isolated compatible environment. Keep database backups encrypted, offsite, tested and inaccessible to anonymous users.

Official guide: https://supabase.com/docs/guides/platform/backups and https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

## Tests

```sh
node --experimental-vm-modules --experimental-default-type=module tests/v18-7-integrated.test.mjs
node --experimental-vm-modules --experimental-default-type=module tests/v18-2-learning-suite.test.mjs
node --experimental-vm-modules --experimental-default-type=module tests/v17-practice.test.mjs
node tests/v18-2-security-audit.mjs
python tests/v18-7-mobile-browser-smoke.py
```

Mobile browser test is expected to be blocked in environments with restricted loopback browsing, which must be reported as **BLOCKED**, not PASS.

## Known high-priority remaining work

- Android Chrome and Firefox: physical device, microphone permissions, audio, offline reconnect, low-memory/resume, all navigation and forms (not automated here).
- Real encrypted backup of current Supabase database and verified full restore drill (not run here).
- Azure Speech keys/subscription, secure Edge Function deployment, real WAV accuracy checks, quota/cost/region monitoring (not configured here).
- Official exam calibration, native speaking/writing evaluation and certificate authorization are not included. Current exams are short practice assessments.
- Production monitoring, security linter warnings, and actual disaster recovery policy remain to be validated by the site operator.
