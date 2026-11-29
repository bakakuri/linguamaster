"""Visual smoke-test of the V15.6 settings diagnostic component.
This is a *static fixture* with illustrative sample statuses, NOT a screenshot of a real signed-in Android session.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
css='\n'.join((root/'css'/name).read_text() for name in ['v13-settings.css','v14-5-diagnostics.css'])
markup='''<section class="study-settings">
 <div class="settings-section study-card">
   <h3>📱 მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა</h3>
   <p class="lm-diag-help">Supabase, ოფლაინ მონაცემები და ახალი უსაფრთხო ჩაწერა/წაკითხვა/წაშლა</p>
   <div class="lm-diag-actions">
      <button class="settings-pill lm-diag-start">შემოწმების დაწყება</button>
      <button class="settings-pill">სინქრონიზაცია ახლავე</button>
      <button class="settings-pill">ანგარიშის კოპირება</button>
   </div>
   <p class="lm-diag-status">საჩვენებელი მონაცემები · 8/9 შემოწმება</p>
   <div class="lm-diag-results">
     <div class="lm-diag-row lm-diag-ok"><b>✓ უსაფრთხო მისამართი</b><span>HTTPS / localhost</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ რამდენიმე ტაბის უსაფრთხოება</b><span>Web Locks: მხარდაჭერილია; BroadcastChannel: მხარდაჭერილია</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ ადგილობრივი შენახვა</b><span>IndexedDB — ჩაწერა და წაკითხვა წარმატებულია</span></div>
     <div class="lm-diag-row lm-diag-warning"><b>! ოფლაინ სისტემა</b><span>Service Worker-ის პირველად გააქტიურება აუცილებელია</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ Supabase ქსელური კავშირი</b><span>Auth API პასუხობს</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ წერის შეფასების სერვისი</b><span>JWT დამოწმებულია · 47 წესობრივი ნიმუში · მომხმარებლის ტექსტი არ გაგზავნილა</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ Supabase ჩაწერა/წაკითხვა/წაშლა</b><span>RLS-ით დაცული დროებითი ჩანაწერი შეიქმნა, წაიკითხა და წაიშალა; პროგრესი არ შეცვლილა</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ გასაგზავნი რიგი</b><span>0 გასაგზავნი ცვლილება · 0 კონფლიქტი</span></div>
     <div class="lm-diag-row lm-diag-ok"><b>✓ ანგარიში, RLS და პროგრესი</b><span>ონლაინ ანგარიში დამოწმებულია</span></div>
   </div>
   <p class="lm-diag-help">სიმულირებული ვიზუალური მაგალითი. Android მოწყობილობაზე შედეგები ინდივიდუალურად მოწმდება.</p>
 </div>
 </section>'''
html=f'''<!doctype html><html lang="ka"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
*{{box-sizing:border-box}} body{{margin:0;padding:12px;background:linear-gradient(152deg,#fff0d0 0%,#fffdf9 50%,#f7e8fd 100%);color:#402619;font-family:system-ui,DejaVu Sans,sans-serif}}
.study-settings{{width:100%;max-width:670px;margin:auto}}
.study-card{{background:#fffaf2;border:1px solid #f3dfb8;border-radius:23px;box-shadow:0 10px 26px rgba(120,83,29,.14);padding:17px;}}
h3{{font-size:18px;color:#3d241a;line-height:1.4}} .lm-diag-status{{font-size:12px}}
{css}</style></head><body>{markup}</body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,768,1280]:
  page=browser.new_page(viewport={'width':width,'height':900},device_scale_factor=1)
  page.set_content(html)
  diff=page.evaluate('document.documentElement.scrollWidth-window.innerWidth')
  assert diff<=0,(width,diff)
  if width==390:page.screenshot(path='/mnt/data/LinguaOS_V15_6_Diagnostics_390.png',full_page=True,animations='disabled')
  print('PASS static settings diagnostic layout',width,'no x overflow')
  page.close()
 browser.close()
