# LinguaOS V18.9 — Server Activation & Integration QA

Base: LinguaOS V18.8 Admin Studio. Static Vanilla HTML/CSS/JS site; Supabase API + RLS. Old German materials and key names stay intact.

## What works now

- V18.8 **database migration was actually applied** to the live `linguamaster` Supabase project and is in migration history.
- Tables for Lessons/Exercises Studio, Media metadata, Theme, Support, Error reports and Backup-status notes exist with Row Level Security.
- `linguaos-media` is a **private** Storage bucket.
- Owner and student read/write rules were tested with live Postgres transactions that were rolled back.
- The main UI still must be deployed to Vercel/GitHub for users to see it; ZIP generation alone never publishes the site.

## Main code change

In previous versions a delayed authenticated query or progress update could race with switching accounts. This is guarded in `js/core/store.js` and `js/core/supabase.js`. The V18.9 Service Worker now prefers fresh JS/CSS while allowing offline cached fallback, reducing old-version UI after redeployments.

## Full backup (requires operator credentials; **not yet run**)

Do **not** place DB URLs, service keys, auth tokens or backup files in GitHub, in this web app, or in ChatGPT screenshots. Only run backups in a private, trusted terminal and save the encrypted output to a location distinct from the deployed website.

Prerequisites: `pg_dump`, `pg_restore`, `gpg`, `tar`, Python 3, `sha256sum`, secure DB credentials and an eligible, isolated PostgreSQL+Storage test project.

1. Supply `LINGUAOS_DB_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` **through a secure terminal/secret manager**, not an `.env` committed to Git.
2. Execute `bash ops/full_backup_v189.sh`; enter a passphrase (at least 16 characters). Script creates an encrypted Postgres + Storage snapshot and checksum.
3. Prepare **separate** local disposable Postgres and a different test Supabase Storage project; supply `LINGUAOS_LOCAL_TEST_DB_URL`, `RESTORE_SUPABASE_URL`, `RESTORE_SUPABASE_SERVICE_ROLE_KEY`.
4. Execute `bash ops/restore_verify_v189.sh /absolute/path/linguaos-full-....tar.gpg` in a private terminal. Script refuses a nonlocal database or a Storage project URL matching the source.
5. Compare restored Auth/profiles/progress and Storage manifests. A hash-valid archive is not by itself proof that a full application recovery works.

**Backup limitations:** The scripts are operator-facing, require security review and a disposable environment. They have not been executed against production. Supabase Storage binary contents are not included in ordinary database backups. Management configuration, Edge Functions secrets, DNS and Vercel settings require separate inventory. If a test project is not available, the restore test remains incomplete.

## Mobile Chrome/Firefox and microphone testing

Follow `ANDROID_V18_9_TEST_PLAN.md`. A real HTTPS deployment and two test accounts are required. Chromium emulation in this environment returned `ERR_BLOCKED_BY_ADMINISTRATOR` for the app URL. This release does **not** certify Android device compatibility or microphone access.

## Automated tests (on a computer or Termux with Node/Python)

```sh
node --experimental-vm-modules tests/v18-9-session-race.test.mjs
node --experimental-vm-modules tests/sync-v14-6.mjs
node --experimental-vm-modules tests/v17-practice.test.mjs
node --experimental-vm-modules tests/v16-9-functional.test.mjs
node --experimental-vm-modules tests/v18-8-admin-studio.test.mjs
node --experimental-vm-modules tests/v18-7-integrated.test.mjs
node --experimental-vm-modules tests/v17-5-owner-motion.test.mjs
node --experimental-vm-modules tests/v18-2-learning-suite.test.mjs
python tests/v18-9-http-offline.py
python tests/v18-9-integrity.py
```

## Security notes

- No `service_role` credential is bundled; the public Supabase publishable key is deliberately public and controlled by RLS.
- **Supabase security advisor still warns** about 3 intentional-but-privileged `SECURITY DEFINER` RPC endpoints accessible to signed-in users (each checks owner permissions), and disabled leaked-password protection. Review [Supabase RLS and database linting](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) and enable [leaked-password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) where available.
- Live binary Storage upload/download, large-scale imports, penetration testing, disaster recovery and physical mobile tests still need controlled completion.
