#!/usr/bin/env bash
# Decrypt and restore into a disposable LOCAL test PostgreSQL DB and a separate TEST Supabase project.
# NEVER pass production URLs as targets. Requires: pg_restore, psql, gpg, tar, python3, sha256sum.
set -euo pipefail;umask 077
for c in pg_restore psql gpg tar python3 sha256sum mktemp;do command -v "$c" >/dev/null||{ echo "Missing $c" >&2;exit 2;};done
[[ $# == 1 ]] || { echo 'Usage: restore_verify_v189.sh ENCRYPTED_FULL_BACKUP.tar.gpg' >&2;exit 2; }
[[ -t 0 ]] || { echo 'Interactive terminal required' >&2;exit 2; }
: "${LINGUAOS_LOCAL_TEST_DB_URL:?Set disposable LOCAL PostgreSQL restore DB URL (not production)}"
: "${RESTORE_SUPABASE_URL:?Set a SEPARATE disposable Supabase project URL for media test}"
: "${RESTORE_SUPABASE_SERVICE_ROLE_KEY:?Set its own secret key only in this secure terminal}"
case "$LINGUAOS_LOCAL_TEST_DB_URL" in *localhost*|*127.0.0.1*) ;; *) echo 'REFUSED: DB restore target must be local' >&2;exit 3;; esac
if [[ "${LINGUAOS_LOCAL_TEST_DB_URL:-}" == "${LINGUAOS_DB_URL:-SENTINEL}" ]];then echo 'REFUSED: same production DB connection' >&2;exit 3;fi
TMP=$(mktemp -d);trap 'rm -rf "$TMP"' EXIT
read -r -s -p 'Enter full-backup encryption passphrase: ' PASS </dev/tty;echo
mkdir -p "$TMP/restore";chmod 700 "$TMP/restore"
gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --decrypt "$1" 3<<<"$PASS" | tar -C "$TMP/restore" -xf -
unset PASS
cd "$TMP/restore/payload";sha256sum -c SHA256SUMS
pg_restore --list postgres.dump >/dev/null
# Only empty local test DB. Does not touch production data.
TABLES=$(psql "$LINGUAOS_LOCAL_TEST_DB_URL" -tAc "SELECT count(*) FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema')")
[[ "$TABLES" == 0 ]] || { echo "REFUSED: restore DB is not empty ($TABLES tables)" >&2;exit 3; }
read -r -p 'Type RESTORE-TO-LOCAL-TEST to proceed: ' CONFIRM </dev/tty
[[ "$CONFIRM" == 'RESTORE-TO-LOCAL-TEST' ]] || { echo 'Cancelled' >&2;exit 3; }
pg_restore --no-owner --no-acl --exit-on-error --dbname="$LINGUAOS_LOCAL_TEST_DB_URL" postgres.dump
psql "$LINGUAOS_LOCAL_TEST_DB_URL" -tAc "SELECT count(*) FROM pg_tables WHERE schemaname='public'"
python3 "$(dirname "$0")/storage_restore_test_v189.py" storage
printf 'Restore test finished; compare users/roles/SQL functions and Auth/Storage metadata separately.\n'
