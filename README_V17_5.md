# LinguaOS V17.5 — Owner Control Center + Motion System

## საფუძველი

ეს გამოშვება ეფუძნება V17.4-ის სრულ ZIP-ს და ინარჩუნებს არსებულ სასწავლო JSON/PNG/JPG მასალას, Supabase Auth-ს, SRS-სა და პროგრესს. Vanilla HTML/CSS/ES Modules; build step და localStorage არ სჭირდება.

## მმართველის გვერდი

`#dashboard/admin` → შვიდი განყოფილება:

1. **მიმოხილვა:** აქტიური Supabase ბაზის საერთო მაჩვენებლები და ბოლო 7 დღის აქტივობის გრაფიკი.
2. **სასწავლო მასალა:** კურსების, გაკვეთილების და ლექსიკური ჩანაწერების მართვა არსებული override სისტემით; დრაფტები, გამოქვეყნება, რედაქციის გაუქმება.
3. **რედაქციები:** არსებული ცვლილებების სია და შესაბამისი რედაქტორის გახსნა.
4. **მომხმარებლები:** მხოლოდ owner — მომხმარებლის პროფილის სასწავლო მიზანი/დონე/სახელი; როლების owner/editor/learner ცვლილება დამატებითი server-verified RPC-ით.
5. **საიტი:** სახელწოდება, ქვესათაური, აქტიური შეტყობინება, ფერი, ანიმაციების რეჟიმი და რვა სასწავლო განყოფილების ჩართვა/გამორთვა.
6. **ისტორია:** ბოლო ადმინისტრაციული ცვლილებები, audit trigger-ებით.
7. **სისტემა:** კავშირის, მიგრაციისა და owner როლის შემოწმება.

**მნიშვნელოვანი საზღვრები:** ეს არ არის Supabase Service Role/Root კონსოლი. Auth პაროლებს, მომხმარებლის წაშლას, ორგანიზაციის ბილინგს, DNS-ს, Vercel Deployments-ს, SMTP-ს, API keys-სა და სერვერის ფაილებს ამ გვერდიდან ვერ ცვლით. ეს მოქმედებები შესაბამის დაცულ პლატფორმაში კეთდება. პლატფორმის 100%-იანი გარე მართვა ვებ-ბრაუზერის ფრონტენდით არც უსაფრთხოა და არც განხორციელებული.

## ანიმაციები

`css/v17-5-motion.css` და `js/core/motion-v175.js` ავრცელებს ეფექტებს dashboard, sidebar, ტესტებზე, გაკვეთილებზე, ლექსიკაზე, პროგრესსა და ადმინისტრაციაზე. კარტების გამოჩენა viewport-ზე, დახვეწილი მოძრაობა, hover/tap feedback, გრაფიკების და progress bar-ების ანიმაციები. ინტენსივობა: **full**, **calm**, **off**. `prefers-reduced-motion` ყოველთვის აჩერებს მოძრაობას.

## Supabase (საწყისი live პროექტი)

დამატებითი SQL არის `supabase/006_v17_5_owner_console.sql`. ის შეიქმნა იმავე `linguamaster` პროექტისთვის, სადაც უკვე იყო V17.2 მიგრაციები. ამ ჩატის შესრულებისას ცოცხალ პროექტზე შესაბამისი მიგრაცია უკვე წარმატებით გაეშვა; ხელახლა გაშვება საჭირო არ არის, თუ იმავე პროექტს იყენებთ. **სხვა Supabase პროექტებზე ჯერ წინასწარი backup, შემდეგ მიგრაცია.** პროექტის იდენტიფიკატორი: `ezqyjcfngcpfeikzdqcu`.

ცხრილები: `lm_site_settings`, `lm_admin_audit`; RPC: `lm_admin_metrics_v175`, `lm_admin_users_v175`, `lm_admin_set_role_v175`; private audit trigger. RLS ყველგან ჩართულია. owner როლის მინიჭება/მოხსნა საკუთარი თავისთვის იკრძალება; ადმინისტრაციული კოდის ყველა მუტაცია Supabase-ის უფლებებით მოწმდება.

## გაშვება Android / Termux

```sh
pkg install python unzip
unzip LinguaOS_V17_5_OWNER_MOTION.zip -d ~/linguaos-v175
cd ~/linguaos-v175/LinguaOS_V17_5_OWNER_MOTION
python -m http.server 8080
```

გახსენი `http://127.0.0.1:8080`, შედი ანგარიშით, რომელსაც `owner` როლი აქვს, შემდეგ მენიუში გახსენი **ადმინისტრაცია**. HTTPS/Vercel-ზე იგივე სტატიკური ფაილები უნდა ატვირთო. თუ ადრე ჩაიტვირთა PWA, ახალი `sw.js` ქეშს გადაანაცვლებს; საჭიროების შემთხვევაში განაახლე გვერდი ერთხელ.

## ტესტები

```sh
node --experimental-vm-modules tests/v17-5-owner-motion.test.mjs
node --experimental-vm-modules tests/v17-5-site-settings.test.mjs
node --experimental-vm-modules tests/v17-4-ui-cleanup.test.mjs
node --experimental-vm-modules tests/v17-practice.test.mjs
```

ტესტირების ზუსტი შეზღუდვები იხილე `QA_REPORT_V17_5.md`-ში. Preview `previews/v17_5_admin_mobile_static_qa.png` არის სინთეზური სტატიკური mock მონაცემებით, არა რეალური ანგარიშის სქრინი.
