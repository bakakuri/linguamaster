#!/usr/bin/env bash
# Production Postgres + Storage operator-side snapshot, encrypted at rest.
# Prerequisites: pg_dump, pg_restore, gpg, tar, Python 3. Credentials only in environment.
set -euo pipefail
umask 077
for bin in pg_dump pg_restore gpg tar python3 sha256sum mktemp; do command -v "$bin" >/dev/null || { echo "Missing $bin" >&2; exit 2; }; done
: "${LINGUAOS_DB_URL:?Set private production PostgreSQL URL in an environment secret.}"
: "${SUPABASE_URL:?Set production Supabase HTTPS URL.}"
: "${SUPABASE_SERVICE_ROLE_KEY:?Set production secret key ONLY in secure shell.}"
if [[ ! -t 0 ]];then echo 'Interactive terminal required to enter passphrase' >&2;exit 2;fi
OUT_DIR=${LINGUAOS_BACKUP_DIR:-"$HOME/linguaos-private-backups"}
mkdir -p "$OUT_DIR";chmod 700 "$OUT_DIR"
TMP=$(mktemp -d);trap 'rm -rf "$TMP"' EXIT
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
OUT="$OUT_DIR/linguaos-full-$STAMP.tar.gpg"
read -r -s -p 'Encryption passphrase (minimum 16 characters): ' PASS </dev/tty;echo
[[ ${#PASS} -ge 16 ]] || { echo 'Passphrase too short' >&2;exit 3; }
mkdir -p "$TMP/payload" && chmod 700 "$TMP/payload"
pg_dump --dbname="$LINGUAOS_DB_URL" --format=custom --no-owner --no-acl --file="$TMP/payload/postgres.dump"
pg_restore --list "$TMP/payload/postgres.dump" >/dev/null
python3 "$(dirname "$0")/storage_snapshot_v189.py" "$TMP/payload/storage"
( cd "$TMP/payload"; sha256sum postgres.dump storage/manifest.json > SHA256SUMS )
# Avoid exposing any plaintext backup at the output destination.
tar -C "$TMP" -cf - payload | gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 --output "$OUT" 3<<<"$PASS"
sha256sum "$OUT" >"$OUT.sha256"
# Integrity only; restoration into a separate disposable DB must be separately executed.
gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --decrypt "$OUT" 3<<<"$PASS" | tar -tf - | grep -q '^payload/postgres.dump$'
unset PASS
printf 'Created encrypted Postgres + Storage artifact: %s\n' "$OUT"
echo 'This is NOT a completed restoration test. Restore on a separate isolated test project.'
