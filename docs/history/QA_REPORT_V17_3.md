# QA Report — LinguaOS V17.3

## გავლილი შემოწმებები

- **German course integrity:** A1 2 133, A2 691, B1 1 037, B2 1 087, C1 1 296, C2 694 — სულ 6 938 სიტყვა; 467 გაკვეთილი; არც ერთი წყაროს JSON არ შეცვლილა.
- **SSR markup:** თითოეული A1–C2 დონის პირველი სიტყვა ლექსიკის ქარდის HTML-შია; B1-ის ჩატვირთვა დადასტურებულია დამოუკიდებლად.
- **Lessons markup:** 467 გაკვეთილის ღილაკი კვლავ ადგილზეა. ექვსივე დონეზე სრულად არ არსებობს `.lm-v16-course-overview`, `.lm-review-panel`, `.lm-v16-module-heading`.
- **Isolated Chromium CSS test:** viewport სიგანეები 320, 360, 390, 430 px; A2/B1/B2/C1/C2 ბარათები — 20 კომბინაცია, ყველა front/back ტექსტის საზღვრებში მოთავსებით.
- **Additional long-word stress test:** 40 რეალური ლექსიკური მაგალითი A2–C2 დონეებზე, 320px სიგანით; სათაურის ან სხვა ტექსტის გადაცდენა არ გამოვლენილა.
- **Existing automated regression tests:** V17.0 Practice, V17.1 Gamification/Admin, V17.2 Frontend Security, V16.9 Functional, V16.8 Language Quality, V15.1 Assessment — გავლილია Node.js-ის შესაფერისი დროშებით.
- **JavaScript syntax:** ყველა შეცვლილი JS ფაილი და `sw.js` გაიარა `node --check`.
- **PWA cache:** CSS დამატებულია `CORE` რესურსებში და ქეშის სახელი შეიცვალა `linguaos-v173-mobile-fixes`-ით.

## შეზღუდვები

Chromium-ში ადგილობრივი `http://127.0.0.1` გვერდის გახსნა ამ გარემოში ადმინისტრაციული პოლიტიკით იბლოკება (`ERR_BLOCKED_BY_ADMINISTRATOR`). ვიზუალური CSS ტესტი შესრულდა `page.set_content()`-ით, რეალური ადგილობრივი CSS-ით და გვერდის რეალურად გენერირებული HTML-ით, მაგრამ სურათები/ავტორიზაცია არ ჩატვირთულა. ამიტომ სრული Android მობილური E2E არ არის დადასტურებული. ცოცხალი Vercel განთავსება არ შეცვლილა. B1-ში მომხმარებლის აღწერილი პრობლემა ადგილობრივ JSON-ში ვერ განმეორდა; შემოღებულია დატვირთვის კონტროლი და ცალკე retry ღილაკი.
