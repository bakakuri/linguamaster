# V15.2 — ტექნიკური ტესტირების ანგარიში

| ტესტი | შედეგი | მეთოდი |
|---|---|---|
| 6,938 ჩანაწერის, 467 გაკვეთილის კონსისტენტურობა | PASS | ადგილობრივი JSON integrity |
| 18 ძველი თემატური საკითხავი | PASS | არსებული V15.1 ტესტი |
| 24 ახალი რედაქტირებული მაგალითი | PASS | ID და QA ცვლილებების ჟურნალი |
| Edge Function deployment | ACTIVE | Supabase MCP list/get |
| Edge Function `verify_jwt=true` | PASS | Supabase deployment metadata |
| RPC `lm_assessment_claim` ანონიმებისთვის აკრძალული | PASS | Supabase SQL privilege check |
| `lm_assessment_requests` RLS | PASS | Supabase SQL |
| პირდაპირი რეალური JWT-ით Edge Function POST | NOT TESTED | არ გვაქვს მომხმარებლის შესვლის სესიის JWT; არ გამოვიყენეთ გამოგონილი ტოკენი |
| ჩართული consent-მდე მოთხოვნის აკრძალვა | PASS | Chromium inline HTML, mocked API |
| სერვერული პასუხის ქართული ჩვენება | PASS | Chromium inline HTML, mocked API |
| 320/390/768/1280px overflow | PASS | Chromium inline HTML, mocked API |
| სტრუქტურული შეფასება არ აჩენს გამოგონილ CEFR/გამოთქმის ქულას | PASS | Pure engine unit tests |
| Edge Function runtime, consent / quota / JWT cases | PASS — SIMULATED | Node mock Deno API / request stream; no live user account |
| რეალური Android/მიკროფონი/ორ-მოწყობილობიანი სინქრონიზაცია | NOT TESTED | მხოლოდ მობილურ მოწყობილობაზე შეიძლება დასრულდეს |

**სატესტო გარემოს შეზღუდვა:** Chromium-ში ლოკალური URL `ERR_BLOCKED_BY_ADMINISTRATOR` შეცდომით იბლოკება. UI ტესტისთვის გამოყენებულია სრულად ჩაშენებული HTML-პრევიუ იმიტირებული Auth/Edge API-ით. ამიტომ Edge Function-ის ცოცხალი ანგარიში-to-ანგარიში სცენარი გავლილად არ უნდა ჩაითვალოს.

**სისტემური უსაფრთხოების დარჩენილი გაფრთხილება:** Supabase Auth leaked password protection disabled — Dashboard-ში ჩასართავია საჯარო გაშვებამდე.
