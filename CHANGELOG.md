# Changelog

## V11.0
- Vocabulary mobile flashcard height from 150px to 173px (15.3% increase).
- Added achievements view according to supplied mobile mockup: stats, CEFR progress, recent goals, collectible achievement cards.
- Added 16 individually cropped transparent PNG assets from the supplied asset atlas.
- Added interactive award detail dialog, expanded awards, keyboard dismiss, and per-session exercise count tracking.
- Kept shared header, navigation, course banner, lessons and existing exercise modes unchanged.

## v12.0 — Progress Dashboard
- Replaced the progress-page placeholder with functional responsive dashboards and charts.
- Header, sidebar, and internal page banner remain unchanged.
- Time-range selector swaps illustrated graph datasets without remounting shared navigation.
- Live figures derive from existing local session demo counters; where historical data does not exist, charts explicitly label illustrative series.
- Progress reference images preserved in assets/progress/reference-*.png; interactive charts rendered in CSS and Canvas, not flattened images.


## V13 — ხუთი განახლებული გვერდი
- მოსმენა, საუბარი, ქვიზი, გრამატიკა და პარამეტრები — ახალი ვიზუალი/ქმედებები მოწოდებული ნიმუშების მიხედვით.
- 16 იზოლირებული PNG მეექვსე გამოსახულებიდან; ჰედერი, ნავიგაცია, ბანერის კომპონენტი შენარჩუნებულია.
- ახალი კოდი Vanilla JS ES Modules + scoped CSS.

## V14.0 — Supabase Stage 1
- Connected to the new Fullstack `linguamaster` Supabase project, not the old `4.6` or Peera projects.
- Added first-party vanilla JS Supabase Auth/REST integration with IndexedDB session persistence.
- Added protected user profiles, word learned/favorite flags, lesson completions and study-event logging.
- Fixed zero-progression fallback: new accounts start at real 0%, and A1 progress derives from distinct completed lessons.
- Kept the existing layout components, assets and other pages intact.
- Added schema migrations, integration test and deployment instructions.

## V14.1 — Unified Supabase progress / activity
- Read-only RLS-aware progress RPC added to the `linguamaster` Supabase project.
- Real lesson completion, learned words, exercise/quiz statistics and day-by-day activity in dashboard and achievements.
- Lesson locking corrected (sequential, no automatically completed first lesson).
- Grammar/listening/speaking/exercises now record relevant completion events.
- Daily goal uses actual study activity, configurable in Settings.
- Existing header/navigation/banners and frontend framework constraints preserved.
