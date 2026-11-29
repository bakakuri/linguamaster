#!/usr/bin/env bash
# Explicitly opt-in, encrypted PostgreSQL logical backup. No secrets bundled in this ZIP.
# Requires a privileged DB connection string supplied ONLY by the operator environment.
set -euo pipefail
umask 077
for program in pg_dump pg_restore gpg sha256sum; do command -v "$program" >/dev/null || { echo "Missing $program"; exit 2; }; done
: "${LINGUAOS_DB_URL:?Set LINGUAOS_DB_URL securely in the environment, NEVER in this repository.}"
[[ -t 0 ]] || { echo 'Run in an interactive terminal to enter an encryption passphrase'; exit 2; }
OUT_DIR=${LINGUAOS_BACKUP_DIR:-"$HOME/linguaos-secure-backups"}
mkdir -p "$OUT_DIR"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
FILE="$OUT_DIR/linguaos-$STAMP.dump.gpg"
read -r -s -p 'Enter a strong encryption passphrase: ' PASSPHRASE </dev/tty
echo
[[ ${#PASSPHRASE} -ge 16 ]] || { echo 'Passphrase must be at least 16 characters';exit 3; }
# The plain-text SQL/custom archive never touches a user-facing file on disk.
pg_dump --dbname="$LINGUAOS_DB_URL" --format=custom --no-owner --no-acl |
  gpg --batch --yes --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 --output "$FILE" 3<<<"$PASSPHRASE"
gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --decrypt "$FILE" 3<<<"$PASSPHRASE" |
  pg_restore --list >/dev/null
sha256sum "$FILE" >"$FILE.sha256"
echo "Encrypted backup created and pg_restore --list verified: $FILE"
echo 'Keep encrypted backups outside your public app and verify independent copies.'
if [[ ${1:-} == '--verify-restore-on-local' ]]; then
 : "${LINGUAOS_LOCAL_TEST_DB_URL:?Set LINGUAOS_LOCAL_TEST_DB_URL to a disposable LOCAL PostgreSQL test DB.}"
 case "$LINGUAOS_LOCAL_TEST_DB_URL" in
  *localhost*|*127.0.0.1*) ;;
  *) echo 'REFUSED: test restore DB must point explicitly to localhost';exit 3;;
 esac
 [[ "$LINGUAOS_LOCAL_TEST_DB_URL" != "$LINGUAOS_DB_URL" ]] || { echo 'REFUSED: test DB equals production';exit 3; }
 echo 'CAUTION: Target localhost DB MUST be disposable and have a Supabase-compatible schema/extensions.'
 read -r -p 'Type RESTORE-LOCAL to continue: ' CONFIRM </dev/tty
 [[ "$CONFIRM" == 'RESTORE-LOCAL' ]] || { echo 'Restore cancelled';exit 3; }
 gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --decrypt "$FILE" 3<<<"$PASSPHRASE" |
   pg_restore --dbname="$LINGUAOS_LOCAL_TEST_DB_URL" --no-owner --no-acl --exit-on-error
 echo 'Local restore completed. Verify RLS, auth users, storage metadata and table counts separately.'
fi
unset PASSPHRASE
