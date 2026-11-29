# LinguaOS V14.1 — Supabase Stage 2: synchronized learning activity

## Project
Uses existing **Fullstack / linguamaster** Supabase project, ref `ezqyjcfngcpfeikzdqcu`. **Do not link this ZIP to the old 4.6 or Peera databases.**

## Running in Termux
```sh
cd ~/storage/downloads
unzip LinguaOS_V14_1_PROGRESS_SYNC.zip -d ~/
cd ~/LinguaOS_v14_1_PROGRESS_SYNC
python -m http.server 8080
```
Open `http://127.0.0.1:8080` in Android's browser. Configure this address and your published URL in Supabase Authentication > URL Configuration for confirmation and recovery links.

## Stage 2 implemented
1. Read-only authenticated RPC `public.lm_progress_summary(language)` (already deployed; `supabase/003_linguamaster_stage2_progress_summary.sql` included for review). `SECURITY INVOKER`, RLS-backed, anonymous RPC execution revoked.
2. Unified server-side counts: learned/favorite words, completed lessons by CEFR level, finished quizzes/exercises, exercise modes, activity by UTC date.
3. Progress and achievements screen now use this Supabase snapshot; sample chart percentages and placeholder counts removed.
4. 7/30/90-day graph now shows the cumulative percentage of *recorded activity in that range*, not an estimate of CEFR mastery. Weekly bars show event counts; the summary days cover the most recent 94 days.
5. XP is an **informational score** based on learned word count, completed lesson count and activity events. It is not anti-cheat protected.
6. Lesson unlock is now sequential and depends on recorded completion of the previous lesson. Higher CEFR level opens after all 20 prior-level lesson rows have been completed. A1 first lesson no longer appears finished by default.
7. Quiz completion, exercise results, grammar answers, listening quizzes/dictation and browser-recognized speaking attempts record activity events; browser microphone/TTS support still varies.
8. Home daily goal is based on recorded activity; target (5/10/15/20/30 actions/day) can be changed in Settings, stored in `lm_profiles.daily_goal`.
9. Header, sidebar, hero assets, other page structure and existing content retained. Framework-free HTML/CSS/ES modules; no localStorage or service_role key.

## Limitations
- **Content still demo:** 84 vocabulary items per language, 20 lesson titles per CEFR level, short demo quizzes/dialogues. Backend progress working does not imply course content completeness.
- Session storage still holds current lesson/quiz UI selection and unsynced UI preferences. Server status totals are authoritative for statistics.
- The client can submit its own lesson completions and scores. Server-side anti-cheat, assessment attestation and competitive XP/leaderboards must be implemented before real-world rewards.
- No offline write queue. Lost connectivity may prevent saving; toast error should be reviewed. A further version should implement retry and conflict resolution.
- Daily streak and time-window charts use **UTC** and the latest **94 days** of events. A local time-zone-aware system is future work.
- Actual Supabase sign-up, email delivery, Android microphone permissions and live end-to-end behavior need verification on the user's device. No user test account was created by this change.
- No existing production tables or users were deleted or altered destructively.
