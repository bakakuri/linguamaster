# LinguaOS V16.6 — შესრულებული ტესტები

წყარო: მომხმარებლის `LinguaOS_V16_5_B1_C2_EDITORIAL.zip`.

| შემოწმება | შედეგი | მტკიცებულება |
|---|---|---|
| ექვსივე ლექსიკონის JSON და 467 გაკვეთილის wordIds / ID რიგი | **PASS** | `tests/v16-6-integrity.py`, ზუსტი შედარება V16.5 ZIP-თან |
| სილაბუსი, 27 მოდული და 6 938 უნიკალური ID | **PASS** | `tests/v16-integrity.py`, `tests/v16-runtime.mjs` |
| 514 გერმანულ-ქართული მაგალითი და 3 ლექსიკური შესწორება | **PASS (სტრუქტურული)** | `tests/v16-6-quality.test.mjs` და 517-ჩანაწერიანი JSON ჟურნალი |
| დარჩენილი შაბლონების ამოცნობა და სწავლების UI-ში გაფრთხილება | **PASS (Regex/HTML)** | `tests/v16-6-quality.test.mjs`, `tests/v16-6-render-smoke.mjs` |
| წინადადებების წერილობითი IPA არ არის მოგონილი | **PASS** | რედაქტირებულ 514 მაგალითში `examplePhonetic` ცარიელია |
| ძველი V16.4/V16.5 HTML smoke | **PASS** | ძველი hard-coded ID ტესტები ადაპტირებულია მიმდინარე მონაცემებზე |
| გერმანული TTS JS და 123 ფიქსირებული გრამატიკული წინადადება | **PASS (ავტომატური)** | `tests/v16-3-pronunciation.test.mjs`, `tests/v15-4-german-corpus.test.mjs` |
| HTTP/PWA 101 რესურსი | **PASS** | `tests/v16-4-static-smoke.py` |
| ხელახლა აგება სუფთა V16.5-დან | **PASS** | 8 გენერირებული ფაილის SHA256 თანხვედრა, `docs/V16_6_REPRODUCIBILITY.json` |
| რეალური Chromium/Playwright viewport | **BLOCKED** | `net::ERR_BLOCKED_BY_ADMINISTRATOR`, `docs/V16_6_BROWSER_SMOKE.log` |
| რეალურ Android მოწყობილობაზე TTS, Supabase login/sync და Vercel | **NOT RUN** | მხოლოდ ლოკალური კოდი და მონაცემები შემოწმდა |
| დამოუკიდებელი გერმანულენოვანი პროფესიონალური ლინგვისტური კორექტურა | **NOT DONE** | 514 მაგალითი სარედაქციო მონახაზია; ხარისხის დამატებითი შემოწმება აუცილებელია |

**შენიშვნა:** შაბლონების Regex-ის ნულამდე შემცირება მხოლოდ ცნობილ ფორმებს ეხება. ბუნებრივი მაგალითების რაოდენობა ან ლინგვისტური სიზუსტე მთლიანად ავტომატურად ვერ დასტურდება.
