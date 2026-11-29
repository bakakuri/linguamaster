# LinguaOS V15.0 — Advanced German Learning

Standalone responsive static website, Vanilla HTML/CSS/ES Modules, with Supabase authentication, learning progress, offline queue and study content from prior versions. **No backend secret keys** are included; only the existing browser publishable key is used.

## New in V15.0

- **B2:** 16 authored grammar topics, two German/Georgian examples per topic, four tasks (meaning/choice, fill-in, sentence ordering, guided German translation).
- **C1:** 16 authored grammar topics and the same task formats.
- **C2:** 12 authored grammar topics and the same task formats.
- **All German CEFR levels:** beyond the first authored grammar sequence, existing units recur explicitly as *grammar review*, without inventing hundreds of fake unique topics. The original 467 lesson IDs, word assignments and word collection are preserved.
- **B2–C2 production practice:** writing and speaking panels inside a lesson. Writing has a prompt, editable draft, structural checks (word count, punctuation, connecting words), and a self-assessment checklist. Speaking offers browser speech-to-text where supported, or manual transcript entry and the same limited structural checks.
- On explicit submission, the app logs an `exercise_completed` event with `score = null`, not an invented language grade. Only the level, lesson, word count, checklist metrics and modality are synced. Full drafts, audio and transcripts are **not uploaded** to Supabase.
- Session drafts are stored under a per-user, per-level, per-lesson key in **sessionStorage**. Closing the browser tab or clearing site storage may erase drafts; copy important writing elsewhere.
- Grammar completion remains at **4/4 for B1–C2** (A1 2/2; A2 3/3). Minimum lexical score remains 4/5. Already-completed lessons remain completed.
- PWA Service Worker cache version updated with the new JavaScript modules and stylesheet.

## Important accuracy boundary

The text analyzer only verifies **length, presence of sentence-final punctuation, and a set of connecting words**. It cannot grade German grammar, semantic relevance, pronunciation, fluency or certify CEFR. The rewrite/translation question uses a model sentence as its exact answer; alternative correct German translations may not be accepted. The browser's SpeechRecognition transcript is not a pronunciation score.

The **44 grammar topics are editorial practice material, not an officially accredited full B2–C2 curriculum**. Remaining advanced lessons reinforce those topics while teaching new vocabulary. The language dictionary is user-supplied and has not undergone complete independent linguistic review.

## Android / Termux

```bash
cd ~/storage/downloads
unzip LinguaOS_V15_0_ADVANCED.zip -d ~/
cd ~/LinguaOS_v15_0_ADVANCED
python -m http.server 8080
```

Open `http://127.0.0.1:8080`, sign into the configured Supabase `linguamaster` project and select a lesson. Advanced levels require completing the preceding levels in normal student navigation. All site and lesson display elements remain on the prior design system.

### Safety and privacy

This release does **not** edit or reset live Supabase tables. Do not clear browser storage while unsynced progress remains. The app does not send raw speech recordings or writing drafts to the database. Keep in mind the Supabase Auth leaked-password security configuration should be enabled before publicly launching the app.
