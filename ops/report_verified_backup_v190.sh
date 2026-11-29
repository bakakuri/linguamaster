#!/usr/bin/env bash
# Operator-only: record a backup manifest AFTER independent restore verification.
# Do not run from the website and never commit a DATABASE_URL/service key.
set -euo pipefail
umask 077
: "${LINGUAOS_DB_URL:?Set the privileged database URL only in a trusted shell}"
: "${BACKUP_ARCHIVE:?Set path to encrypted backup archive}"
: "${BACKUP_SCOPE:?postgres, storage, or full}"
: "${RESTORE_VERIFIED_AT:?Set UTC ISO8601 time when a separate restore was actually verified}"
[[ -f "$BACKUP_ARCHIVE" ]] || { echo 'Backup archive not found';exit 2; }
[[ "$BACKUP_SCOPE" == postgres || "$BACKUP_SCOPE" == storage || "$BACKUP_SCOPE" == full ]] || exit 2
command -v psql >/dev/null;command -v sha256sum >/dev/null;command -v stat >/dev/null
HASH=$(sha256sum "$BACKUP_ARCHIVE" | awk '{print $1}')
SIZE=$(stat -c%s "$BACKUP_ARCHIVE")
RUN_ID="linguaos-$(date -u +%Y%m%dT%H%M%SZ)-${HASH:0:12}"
[[ -t 0 ]] || { echo 'Interactive confirmation required'; exit 3; }
read -r -p 'Type RESTORE-VERIFIED only if a separate restore (not production) was completed and checked: ' CONFIRM </dev/tty
[[ "$CONFIRM" == 'RESTORE-VERIFIED' ]] || exit 3
# psql variable substitution escapes values through psql's quoted placeholders.
psql "$LINGUAOS_DB_URL" -v ON_ERROR_STOP=1 -v run="$RUN_ID" -v scope="$BACKUP_SCOPE" -v hash="$HASH" -v bytes="$SIZE" -v verified="$RESTORE_VERIFIED_AT" <<'SQL'
INSERT INTO public.lm_backup_manifests(run_id,scope,state,archive_bytes,sha256,verified_at,note)
VALUES (:'run',:'scope','restore_verified',:'bytes'::bigint,:'hash',:'verified'::timestamptz,'Verified on isolated environment by trusted operator');
SQL
printf 'Server manifest recorded: %s\n' "$RUN_ID"
