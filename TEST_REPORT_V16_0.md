# LinguaOS V16.0 — test report

## Passed local tests

- `python tests/v16-integrity.py`: **PASS**, all 6 levels and 6,938 IDs, 467 exact lesson assignments compared with V15.6, plus 27 new modules, all lesson goal fields and 43 JS syntax checks.
- `node --experimental-default-type=module tests/v16-runtime.mjs`: **PASS**, all 6 CEFR levels loaded, all lesson references, metadata and module ranges verified.
- PWA cache now `linguaos-v160-static`, new CSS / JSON resources present in core list.

## Unverified

- `python tests/v16-browser.py` attempted but Chromium navigation to localhost was **blocked by policy** (`ERR_BLOCKED_BY_ADMINISTRATOR`), so UI behavior on Android, actual login and real Supabase sync remain untested in this environment.
- CEFR certification, total phonetic accuracy and full native-speaker linguistic proofreading have not been performed.
- Source data still has **3,236 lexical records with `qaFlags`** that require follow-up, not necessarily incorrect. 112 written terms recur across CEFR levels and may be legitimate different contexts; no automatic deduplication performed.

## No destructive operations

The ZIP creation touched no live GitHub, Vercel, Supabase project or user data. All original assets and source/backend files are included.
