# LinguaOS V16.2 — A1/A2 context and pronunciation provenance

Release: 2026-11-29. Based on the supplied **V16.1** archive. Static app; no database migration or deployment.

## Actual edits

- Replaced **310** clearly weak/metalinguistic vocabulary examples with topic-specific German sentences and Georgian translations: **185 A1** and **125 A2**. These were written as **editorial drafts**, not certified German-language reference material.
- Corrected **31** selected A1 IPA and Georgian-pronunciation pairs to editorial standard-IPA approximations (see `data/german/linguistic-edits-v16-2.json`). These still need an independent dictionary/native-speaker review.
- Annotated **all 2,824 A1+A2 word entries** with a clear distinction between legacy / editorial transcription and verified pronunciation. Optional word-specific orthographic hints explain common sounds without claiming an exact Georgian match.
- The word card now displays the existing Georgian pronunciation approximation next to IPA for A1/A2. Lesson word details explain IPA limitations and show pronunciation notes where available.
- **Cleared the stale sentence transcription** on each of the 310 rewritten examples. The German sentence audio button remains available where browser `speechSynthesis` works. Do not confuse browser TTS with native-speaker audio or a verified transcription.
- B1–C2 vocabulary untouched; no changes to word IDs, CEFR assignments, original source/progress, lesson numbers, module objectives, auth, IndexedDB, server, SQL or sync.
- New PWA cache key `linguaos-v162-static` and `css/v16-2-pronunciation.css` in precache.

## Provenance and QA

- `docs/V16_2_CURATED_A1_EXAMPLES.tsv` / `V16_2_CURATED_A2_EXAMPLES.tsv` contain the exact curated pairs by lemma.
- `data/german/linguistic-edits-v16-2.json` is a structured before/after ledger for **341** changed word records/fields (310 example edits + 31 IPA edits; counts represent changes, not necessarily distinct IDs).
- `docs/V16_2_QA_SUMMARY.json` and `docs/V16_2_A1_A2_REVIEW_QUEUE.csv` track unresolved issues.
- There are still **1,315 A1/A2 potentially generic examples** (A1 **895**, A2 **420**); these are regex review flags, not proof of ungrammatical German. Further **B1–C2 examples** remain in the original review backlog.
- **396 A1/A2 examples** have no written sentence-level pronunciation (A1 239, A2 157); **310** of those are new sentences whose outdated phonetics were removed. In all six levels there are 2,369 missing example transcriptions.
- IPA/Georgian reading are not externally verified for the whole corpus. Goethe-exam vocabulary coverage and CEFR classifications were not certified.

## Validation

- `python tests/v16-2-integrity.py` — **PASS**, including a diff against the actual original V16.1 ZIP: stable 6,938 IDs, 467 lessons and all word allocations; only allowlisted modifications.
- `node --experimental-default-type=module tests/v16-runtime.mjs` — **PASS**, six level modules and course data.
- Historic V15.6 / V16.0 structural tests, narrow grammar, speech and corpus/assessment unit tests — **PASS** (these do not verify native-speaker accuracy).
- **Browser E2E blocked by environment** (`net::ERR_BLOCKED_BY_ADMINISTRATOR`) with both local HTTP and `file://` attempts, so do not claim visual/browser verification.
- No live Supabase, GitHub, Vercel, account or Android device test was performed.

Next priority: V16.3—finish weak A1/A2 examples, prioritize sentence-level natural-language proofreading and replace approximate transcription with checked native-speaker audio or reviewed IPA.
