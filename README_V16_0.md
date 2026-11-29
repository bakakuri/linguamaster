# LinguaOS V16.0 — A1–C2 Curriculum & Linguistic Editorial Pass

## Compatibility and versioning

Based directly on user-supplied V15.6 archive. All **467 lesson numbers**, **6,938 word IDs** and their per-lesson assignments are preserved in-place; prior progress keys continue to resolve. The V15.6 UI, authentication, backend, assets and data files are retained. This package is local/offline output, **not a live Vercel or Supabase deployment**.

## Changes

- New `data/german/curriculum-v16.json`: level-specific six-skill **can-do goals**, six suggested grammar strands per level, and **27 consecutive modules**.
- Each of the 467 `lessons-XX.json` entries now contains `curriculum` metadata: actual-word-based lexical focus, measurable vocabulary objective, optional language-practice task, skills, stage and source-preservation marker.
- Replaced the 347 vague post-20 block titles with accurate examples of words **actually in those lessons** (not invented topics). Existing lesson #20 was renamed "the first 20 lessons' review" rather than falsely declaring the entire level completed.
- Updated `js/data/german-course.js`, `js/pages/lessons.js`, `js/pages/lesson-player.js`, new `css/v16-curriculum.css`: display level objectives, course modules, lesson-by-lesson skill focus, and optional practice, with escapeHTML on learner-visible data.
- Filled **66 previously empty Georgian phonetic approximations** among the inherited 67 demo words, marked with a provenance flag; filled **67 missing parts of speech** on those words. **Did not assert official IPA verification.**
- Bumped PWA cache to `linguaos-v160-static`; includes curriculum metadata and CSS in offline shell.
- Added independent QA and test artifacts. The source lexicon is **not officially verified by Goethe-Institut**; the curriculum is an authorial adaptation of the CEFR approach, not a certification.

## Local Termux run

```bash
cd ~/storage/downloads
unzip LinguaOS_V16_0_GERMAN_CURRICULUM.zip -d ~/
cd ~/LinguaOS_V16_0_GERMAN_CURRICULUM
python -m http.server 8080
```

Open `http://127.0.0.1:8080`. The source requires login for protected account routes and an existing configured Supabase project for real progress. No Supabase rows are changed by extracting this ZIP.

## Review remaining

- **Source phonetics:** existing IPA (including synthetic stress and r-transcription) is not fully verified. Georgian transliterations are approximate.
- **CEFR labeling:** words were inherited from the supplied lexical data, with no full Goethe / CEFR term-by-term mapping.
- **Skill tests:** functional CEFR speaking/listening/writing/reading exams are **not** present. Existing vocabulary + grammar assessments are implemented; further self-study tasks are recommendations, not scored checks.
- **Order preservation:** legacy vocabulary assignment and sequence are deliberately preserved to avoid progress migration. The new module sequencing makes the learning path more explicit, but does not relocate each word to a semantically ideal lesson.
- **E2E limitation:** this environment blocks Chromium `http://localhost` navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`; full browser/Android E2E and live Supabase tests have not passed. Static/data/ES-module tests are supplied.

## Source references for editorial goal language

- CEFR Companion Volume (2020): https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-companion-volume-and-its-language-versions
- Goethe-Institut CEFR levels: https://www.goethe.de/en/spr/kur/stu.html

Goals are Georgian editorial paraphrases, **not officially endorsed translations**.
