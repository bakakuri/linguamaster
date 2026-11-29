from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import mimetypes,json
ROOT=Path(__file__).resolve().parents[1]
USER={'id':'00000000-0000-4000-8000-000000000001','email':'tester@example.org','user_metadata':{'display_name':'Tester'}}
PROFILE={'user_id':USER['id'],'target_language':'de','current_level':'B2','daily_goal':15,'display_name':'Tester'}
requests=[];unknown=[]
def route(handle):
 r=handle.request;u=urlparse(r.url)
 if u.netloc=='localhost:8564':
  p=(ROOT/(u.path.lstrip('/') or 'index.html')).resolve()
  if p.is_file() and ROOT.resolve() in p.parents:
   handle.fulfill(status=200,body=p.read_bytes(),content_type=mimetypes.guess_type(str(p))[0] or 'application/octet-stream');return
  handle.fulfill(status=404,body='missing '+u.path);return
 if u.hostname=='olxszpilfdyezbxqgjio.supabase.co':
  path=u.path
  if path=='/auth/v1/token':data={'access_token':'mock-jwt','refresh_token':'mock-refresh','expires_in':3600,'user':USER}
  elif path=='/auth/v1/user':data=USER
  elif path=='/auth/v1/health':data={'status':'ok'}
  elif path=='/rest/v1/lm_profiles':data=[PROFILE]
  elif path in ['/rest/v1/lm_lesson_progress','/rest/v1/lm_word_progress','/rest/v1/lm_lesson_attempts','/rest/v1/lm_study_events']:data=[]
  elif path=='/rest/v1/rpc/lm_progress_summary':data={'learned':0,'favorites':0,'lessons':{},'exercises':0,'quizzes':0,'modes':{},'days':[]}
  elif path=='/rest/v1/rpc/lm_device_diagnostics':data={'authenticated':True,'server_time':'2026-11-29T12:00:00Z', 'word_progress_count':0,'review_count':0,'lesson_count':0}
  elif path=='/functions/v1/lm-writing-feedback':
   assert r.headers.get('authorization')=='Bearer mock-jwt'
   if r.method=='GET':
    requests.append(('GET',None))
    data={'protocol':'linguaos-assessment.v1','status':'ready','service':'lm-writing-feedback','rule_version':'de-rules-v15.4.0','patterns':47,'evaluation':'rule_based_suggestions_only','text_received':False}
   else:
    body=r.post_data_json
    assert body.get('consent') is True and body.get('mode')=='writing'
    requests.append(('POST',body))
    data={'protocol':'linguaos-assessment.v1','status':'structure_checked','mode':'writing','rubric_scores':None,'grammar_coverage':{'patterns_checked':47,'rule_families':['verb_agreement'],'matched_segments':1,'comprehensive':False},
     'grammar_matches':[{'rule_id':'present-ich-haben','original':'haben','replacement':'habe','explanation_ka':'Präsens: „ich habe“, არა „ich haben“.','confidence_label':'rule_match'}],
     'grammar_warning_ka':'წესები არასრულია','feedback_ka':'ტექსტის სტრუქტურა შეამოწმე.',
     'checks':[{'id':'length','passed':False,'description_ka':'მოცულობა: 8/65 სიტყვა'},{'id':'sentences','passed':True,'description_ka':'2 წინადადება'},{'id':'connectors','passed':False,'description_ka':'კავშირი ვერ მოიძებნა'}],
     'disclaimer':'CEFR და ფონემური გამოთქმა არ ფასდება.'}
  else:unknown.append((r.method,path));handle.fulfill(status=404,body='unmocked '+path);return
  handle.fulfill(status=200,body=json.dumps(data,ensure_ascii=False),content_type='application/json',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Cache-Control':'no-store'});return
 handle.abort('blockedbyclient')

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,768,1280]:
  context=browser.new_context(viewport={'width':width,'height':850},locale='ka-GE',service_workers='block')
  context.route('**/*',route)
  page=context.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
  page.goto('http://localhost:8564/#login',wait_until='domcontentloaded',timeout=40000)
  page.locator('#auth-form input[name=email]').fill(USER['email'])
  page.locator('#auth-form input[name=password]').fill('mockSecret123')
  page.locator('#auth-form button[type=submit]').click()
  page.locator('.dashboard-screen').wait_for(timeout=20000)
  page.evaluate('''async()=>{const c=await import('./js/data/german-course.js');await c.ensureGermanLevel('B2');const lp=await import('./js/pages/lesson-player.js');document.querySelector('#dashboard-content').innerHTML=lp.renderLessonPlayer({level:'B2',lessonNumber:1})}''')
  page.locator('#lm-writing-draft').fill('Ich haben Hunger. Ich lerne Deutsch, obwohl es schwierig ist.')
  before=len(requests)
  page.evaluate('''async()=>{const prod=await import('./js/pages/lesson-production.js');prod.productionAction('lesson-prod-writing-server-check',document,'B2',1)}''')
  assert 'თანხმობა' in page.locator('.lm-v152-server-output').inner_text()
  assert len(requests)==before
  page.locator('#lm-writing-server-consent').check()
  page.evaluate('''async()=>{const prod=await import('./js/pages/lesson-production.js');prod.productionAction('lesson-prod-writing-server-check',document,'B2',1)}''')
  page.locator('.lm-v154-grammar-results').wait_for(timeout=14000)
  assert '47' in page.locator('.lm-v154-grammar-results').inner_text()
  assert 'habe' in page.locator('.lm-v154-grammar-results').inner_text()
  assert page.locator('#lm-writing-server-consent').is_checked() is False
  if width==390:
   page.locator('.lm-v154-grammar-results').screenshot(path='/mnt/data/LinguaOS_V15_4_Grammar_390.png',animations='disabled')
   page.screenshot(path='/mnt/data/LinguaOS_V15_4_Writing_390.png',full_page=True,animations='disabled')
  overflow=page.evaluate('document.documentElement.scrollWidth - window.innerWidth')
  assert overflow<=3,(width,overflow)
  # Authenticated Edge readiness probe without learner content
  health=page.evaluate('''async()=>{const m=await import('./js/core/supabase.js');return m.checkWritingService()}''')
  assert health['status']=='ready' and health['text_received'] is False
  assert not errors,(width,errors)
  print('PASS',width,'consent, hints, remote GET, mobile overflow')
  context.close()
 assert not unknown,unknown
 browser.close()
print('PASS browser integration using simulated Supabase responses; not physical Android')
