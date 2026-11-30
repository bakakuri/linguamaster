# LinguaOS (LinguaMaster)

ქართულენოვანი პლატფორმა უცხო ენების (ძირითადად გერმანულის) შესასწავლად. აპი არის Vanilla HTML/CSS/JS PWA, მონაცემებს ინახავს Supabase-ში და მასპინძლობს Vercel-ზე.

- **მიმდინარე ვერსია:** V19.1 (აუდიტის 18 შესწორება)
- **საიტი:** https://linguamaster-rx16.vercel.app (მოგვიანებით `linguamaster.site`)
- **Supabase პროექტი:** `linguamaster` (`olxszpilfdyezbxqgjio`; ძველი `ezqyjcfngcpfeikzdqcu` აღარ გამოიყენება)
- **ცვლილებები:** [V19.1](docs/history/CHANGELOG_V19_1.md) · [ძველი ვერსიების ისტორია](docs/history/README_HISTORY.md)

## სტრუქტურა

| საქაღალდე | რა არის შიგნით |
| --- | --- |
| `index.html`, `sw.js`, `manifest.json` | აპის გარსი, Service Worker, PWA |
| `js/config.js` | Supabase-ის URL და publishable key, **მხოლოდ აქ** |
| `js/core/` | სინქრონიზაცია, ავტორიზაცია, ოფლაინ რიგი, SRS |
| `js/pages/` | გვერდები |
| `css/app.css` | ყველა სტილი ერთ ფაილში (ახალი წესები — ბოლო სექციაში) |
| `data/`, `assets/` | სასწავლო მასალა (JSON) და სურათები |
| `supabase/` | SQL მიგრაციები და Edge Functions |
| `tests/` | ავტომატური ტესტები (`npm test`) |
| `ops/` | backup/restore სკრიპტები ოპერატორისთვის |

`docs/`, `tests/`, `ops/`, `supabase/`, `sql/`, `tools/` საიტზე არ ქვეყნდება (იხ. `.vercelignore`).

## ახალი ვერსიის ატვირთვისას

1. **`js/config.js` არ გადააწერო.** მასშია სწორი Supabase გასაღები. ადრე ყოველი ახალი ZIP ძველ გასაღებს აბრუნებდა.
2. ატვირთვამდე გაუშვი `npm test`. GitHub-ზე იგივე ტესტები ყოველ push-ზე ავტომატურად ეშვება.
3. ახალი JS/CSS ფაილი დაამატე `sw.js`-ის `CORE` სიაში და შეცვალე `CACHE` სახელი.

## Supabase მიგრაციები (თანმიმდევრობით)

`supabase/001` → `002` → `003` → `sql/stage_v14_2` → `sql/stage_v14_4` → `sql/stage_v14_5` → `sql/stage_v14_6` → `supabase/migration-v15-2` → `supabase/migration-v15-5` → `004` … `009` → **`010_v19_1_audit_fixes.sql`**.

`010` გაუშვი SQL Editor-ში ერთხელ (განმეორებით გაშვებაც უსაფრთხოა). ის არცერთ მომხმარებელს და პროგრესს არ შლის.

## ლოკალურად გაშვება (Termux / კომპიუტერი)

```bash
python -m http.server 8080
# ბრაუზერში: http://localhost:8080
```

## ტესტები

```bash
npm test            # ყველა აქტიური Node ტესტი
bash tests/sql/run-migrations.sh   # SQL მიგრაციები ლოკალურ PostgreSQL-ზე (PGHOST/PGUSER)
python3 tests/v19-1-browser-e2e.py # ბრაუზერის შემოწმება (Playwright + Chromium)
node tests/run-all.mjs --list
```
