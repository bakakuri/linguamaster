# LinguaOS V18.8 — Ultimate Admin Studio

**საწყისი ვერსია:** V18.7. ტექნოლოგიები: Vanilla HTML/CSS/JavaScript + JSON, Supabase Auth/PostgREST/Storage; ფრეიმვორკების, localStorage-ისა და service_role გასაღების გარეშე.

## ადმინისტრაციის 8 მიმართულება

1. **Lesson Builder:** ბლოკები (სათაური, ტექსტი, ლექსიკა, დიალოგი, მედია), დალაგება, რედაქტირება, პრევიუ, მონახაზი, გამოქვეყნება, ოპტიმისტური ვერსიების კონტროლი. გამოქვეყნებული დოკუმენტები ჩნდება `გაკვეთილები → დამატებითი ინტერაქტიული მასალა` განყოფილებაში. **ძირითადი 467 გაკვეთილი უცვლელია**.
2. **Exercise Builder:** არჩევითი პასუხი, გამოტოვებული სიტყვა, წინადადების აწყობა და შეცდომის გასწორება; პასუხები, განმარტებები, პრევიუ, გამოქვეყნება. ავტომატური შეფასება არის **ზუსტი ტექსტური თანხვედრა** და არა AI-ის სემანტიკური შეფასება. დამატებითი სავარჯიშოების ქულები ძირითადი CEFR სერტიფიკატის ქულად არ ითვლება.
3. **Media Manager:** კერძო Supabase Storage `linguaos-media`; PNG/JPG/WebP ≤8 MB, აუდიო ≤20 MB, MP4/WebM ≤30 MB; ალტ-აღწერები, კერძო/გამოქვეყნებული სტატუსი, დროებითი signed URL, ფაილის წაშლა (Owner). ბლოკში ჩასამატებლად გამოიყენება ატვირთული მედიის UUID.
4. **Theme Editor:** ფონი/ზედაპირი/ტექსტი, კუთხეები, ჩრდილი, შრიფტის მასშტაბი, დაშორება, ანიმაციის სიჩქარე. არსებული Site Settings ცალკე ინარჩუნებს საიტის სახელს, ყვითელ აქცენტს, შეტყობინებას და ანიმაციის რეჟიმებს. **Reduced Motion პრიორიტეტულია**.
5. **Import / Export:** JSON/CSV სიტყვები (მაქს. 3500 ერთ ფაილში), JSON სტუდიოს დოკუმენტები (მაქს. 500); დუბლირების/სქემის ვალიდაცია, ნაწილებად ჩაწერა, ყველა იმპორტი **მონახაზად**; JSON ექსპორტი შეიცავს Studio-ს დოკუმენტებს, დამატებით რედაქციებს და **მედიის მეტამონაცემებს, არა ბინარულ ფაილებს**.
6. **User Management:** არსებული მომხმარებლების/Role Owner-Editor/სასწავლო პროფილების მართვა და ახალი მომხმარებლის მხარდაჭერის მოთხოვნები (`#dashboard/support`). **Supabase Auth-ის რეალური დაბლოკვა, პაროლის შეცვლა ან ანგარიშის წაშლა ამ პანელიდან არ კეთდება**.
7. **Backup Dashboard:** ბოლო კონტენტ-ექსპორტების აღრიცხვა და ჩამოტვირთვა. **ეს არ არის სრული PostgreSQL Backup**; მაგისათვის გამოიყენე `pg_dump`, ცალკე საცავი და `pg_restore` საცდელ ბაზაზე.
8. **Error Monitoring:** Auth-სა და SQL-ით დაცული შეცდომის მოკლე კოდების ისტორია, მომხმარებლის მკაფიო ჩართვით მიმდინარე სესიაზე, Supabase-ის კავშირის შემოწმება. არ იგზავნება მომხმარებლის პაროლი, ტოკენი, stack trace ან ტექსტური ველი. ეს არ არის ცენტრალიზებული სერვერული APM.

## სავალდებულო ბაზის მომზადება

**ცოცხალ `linguamaster` Supabase-ზე ამ გამოშვების ახალი SQL არ გაშვებულა.** ახალ Studio ფუნქციებს მუშაობისთვის სჭირდებათ **დამატებითი RLS მიგრაცია** `supabase/008_v18_8_admin_studio.sql`.

1. შეინახე Supabase-ის **ნამდვილი მონაცემთა ბაზის** Backup და ცალკე გარემოში შეამოწმე მისი აღდგენა.
2. Supabase Dashboard → `linguamaster` → SQL Editor. გახსენი მიგრაციის ფაილი, გადაამოწმე და გაუშვი. მიგრაცია დამატებითია — არ შლის ძველ ცხრილებს, პროგრესს ან როლებს.
3. Database → Tables და Storage → Buckets შეამოწმე ახალი ცხრილები და კერძო `linguaos-media`.
4. Auth/Role: უკვე არსებულ Owner ანგარიშს იგივე უფლებები რჩება. RLS არ უნდა ჩანაცვლდეს ფრონტენდის დამალვით.
5. GitHub/Vercel-ზე ატვირთე **განახლებული სტატიკური კოდი**. ძველი V18.7 კლიენტით ახალი მართვის პანელი არ გამოჩნდება.
6. Login → ადმინისტრაცია → `🧰 Studio Pro`.

> შენიშვნა: მხოლოდ მიგრაციის ჩაწერა არ ნიშნავს, რომ მედიის ასატვირთი და სტრუქტურული ცვლილებები რეალურ Android/Firefox/Chrome-ზე შემოწმებულია. სატესტო გეგმა იხილე `QA_REPORT_V18_8.md`.

## Offline / Caching

`sw.js` ქეში შეიცვალა `linguaos-v188-studio-pro`-ზე. ახალი JavaScript და CSS ოფლაინ შელისთვისაა დაკეშილი, **მაგრამ Studio რედაქტირება/მედიის ატვირთვა ინტერნეტისა და მოქმედი Supabase სესიის გარეშე არ იმუშავებს**. მოსწავლის ძირითადი ოფლაინ ლექსიკა და SRS არ შეცვლილა.

## Backup-ის პრაქტიკული გეგმა

Database URL მიიღე მხოლოდ Supabase Dashboard-იდან და შეინახე **ტერმინალის უსაფრთხო გარემოში** (არა HTML/JS ფაილში ან საჯარო GitHub-ში). მაგალითად:

```sh
# დაცულ ლოკალურ კომპიუტერზე/CI secret გარემოში, არა ვებსაიტის JS-ში:
pg_dump --format=custom --no-owner --file=linguamaster-db.backup "$DATABASE_URL"
# აღდგენის ტესტი ცალკე, ცარიელ ბაზაში (არა production!):
pg_restore --list linguamaster-db.backup
pg_restore --no-owner --exit-on-error --dbname="$RESTORE_TEST_DATABASE_URL" linguamaster-db.backup
```

Supabase Storage-ის ფაილები და Auth/Storage სპეციფიკური სერვისული პარამეტრები შესაძლოა ცალკე საექსპორტო/აღდგენის პროცესს მოითხოვდეს. Browser-ის Content Export მათი შემცვლელი არ არის.

## ლოკალური გაშვება Android / Termux

```sh
pkg install python unzip nodejs-lts
unzip LinguaOS_V18_8_ADMIN_STUDIO.zip -d ~/linguaos-v188
cd ~/linguaos-v188/LinguaOS
python -m http.server 8080
# ბრაუზერში: http://127.0.0.1:8080
```

## ტესტები

```sh
node --experimental-default-type=module tests/v18-8-admin-studio.test.mjs
node --experimental-vm-modules tests/v17-5-owner-motion.test.mjs
node --experimental-vm-modules tests/v17-practice.test.mjs
node --experimental-vm-modules tests/v16-9-functional.test.mjs
node --experimental-vm-modules tests/v18-2-learning-suite.test.mjs
python tests/v18-8-integrity.py
python tests/v18-8-http-smoke.py
```
