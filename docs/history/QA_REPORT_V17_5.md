# QA — LinguaOS V17.5 (2026-11-29)

## ავტომატური შემოწმებები

- JavaScript სინტაქსი, JS ES Modules: გავლილია.
- 7 ადმინისტრაციული განყოფილება: `v17-5-owner-motion.test.mjs` გავლილია.
- owner/editor/learner როლების UI გამიჯვნა: გავლილია.
- Site settings sanitization, fallback, owner-only save, session reset: `v17-5-site-settings.test.mjs` გავლილია.
- Existing V17.4: 6,938 ლექსიკური ჩანაწერი / 467 გაკვეთილი, ორ-რიგიანი horizontal topics, SRS/quiz/audio UI: გავლილია.
- V17.0 Speaking, Listening, SRS, exercises: regression გავლილია.
- V16.9 functional and V17.1/17.2 security regression: გავლილია.
- 12 ლოკალური HTTP რესურსი: 200 response.
- Isolated Chromium responsive preview, **set_content**: 320, 360, 390, 430, 768, 1100 CSS px — document overflow 0.
- `file://` Chromium navigation ადმინისტრაციული შეზღუდვით დაიბლოკა; გამოყენებულია იზოლირებული `set_content`, არა ავტორიზებული live E2E.

## ცოცხალი Supabase (`linguamaster`)

- მიგრაცია განხორციელდა წარმატებით.
- RLS ჩართულია `lm_site_settings` და `lm_admin_audit` ცხრილებზე.
- owner-ით RPC `lm_admin_metrics_v175`, `lm_admin_users_v175` გამართულია.
- owner-ით როლის შეცვლის საცდელი ფუნქცია წარმატებულია — ოპერაცია `ROLLBACK`-ით გაუქმდა.
- learner-ით `lm_admin_metrics_v175` იძლევა `42501` (დაბლოკილია).
- learner-ით საიტის პარამეტრის UPDATE: 0 შეცვლილი რიგი.
- owner-ით settings UPDATE + audit trigger: წარმატებული ტესტი `ROLLBACK`-ით, სატესტო ცვლილება არ დარჩა.
- მომხმარებლების, SRS-ისა და სასწავლო პროგრესის წაშლა/გადაწერა მიგრაციას არ შეუსრულებია.

## მიკვლევადობა და შეზღუდვები

- რეალური Android Firefox/Chrome-ში მიკროფონი, ავტორიზაცია და ყველა UI ქმედება ხელით **არ არის** გავლილი.
- დასრულებულად არ ითვლება წარმოების Vercel-ზე deployment, GitHub upload, SEO/accessibility automated audit, billing/DNS/Supabase Auth Users მართვა.
- საიტის პარამეტრებს სხვა მოწყობილობები მიიღებენ ახალი login/refresh შემდეგ; realtime push ამ ვერსიაში არაა.
- დეკორატიული ანიმაციები დაპროექტებულია reduced-motion-ით, მაგრამ სამიზნე დაბალბიუჯეტიან Android მოწყობილობაზე FPS არ გაზომილა.
- განათლებაში არსებული შინაარსის სრული პროფესიონალური ლინგვისტური შემოწმება ამ UI ვერსიის ფარგლებს გარეთაა.
