#!/usr/bin/env bash
# Applies every migration in production order to a throwaway database, re-applies 010
# (must be idempotent) and runs behavioural checks. Uses PGHOST/PGPORT/PGUSER/PGPASSWORD.
set -euo pipefail
cd "$(dirname "$0")/../.."
DB=${LM_TEST_DB:-lm_migration_test}
psql -v ON_ERROR_STOP=1 -q -d postgres -c "drop database if exists $DB" -c "create database $DB"
run(){
 echo "apply $1"
 local log; log=$(mktemp)
 if ! psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$1" >"$log" 2>&1; then cat "$log"; echo "FAILED: $1"; exit 1; fi
 grep -v -E 'NOTICE' "$log" | grep -v '^$' || true
}
run tests/sql/supabase-stub.sql
for f in supabase/001_linguamaster_stage1.sql supabase/002_event_trigger_security.sql \
 supabase/003_linguamaster_stage2_progress_summary.sql sql/stage_v14_2_srs.sql sql/stage_v14_4_conflict_safe.sql \
 sql/stage_v14_5_device_diagnostics.sql sql/stage_v14_6_favorite_cas.sql \
 supabase/migration-v15-2-assessment-requests.sql supabase/migration-v15-5-sync-roundtrip.sql \
 supabase/004_v17_1_gamification_analytics_admin.sql supabase/005_v17_2_owner_access_and_timestamps.sql \
 supabase/006_v17_5_owner_console.sql supabase/007_v18_6_pronunciation_quota_OPTIONAL.sql \
 supabase/008_v18_8_admin_studio.sql supabase/009_v19_0_admin_operations.sql \
 supabase/010_v19_1_audit_fixes.sql supabase/010_v19_1_audit_fixes.sql \
 supabase/012_v19_2_profile_social.sql supabase/012_v19_2_profile_social.sql; do run "$f"; done
psql -v ON_ERROR_STOP=1 -q -d "$DB" -f tests/sql/checks-v19-1.sql
psql -v ON_ERROR_STOP=1 -q -d "$DB" -f tests/sql/checks-v19-2.sql
echo "ALL SQL MIGRATION CHECKS PASSED"
