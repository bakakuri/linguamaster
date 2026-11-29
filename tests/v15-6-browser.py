from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone
import mimetypes,json
ROOT=Path(__file__).resolve().parents[1]
USER={'id':'00000000-0000-4000-8000-000000000001','email':'tester@example.org','user_metadata':{'display_name':'Tester'}}
PROFILE={'user_id':USER['id'],'target_language':'de','current_level':'B2','daily_goal':15,'display_name':'Tester'}
requests=[];unknown=[];expire_next=[False]

def route(handle):
 r=handle.request;u=urlparse(r.url)
 if u.netloc=='localhost:8565':
  file=(ROOT/(u.path.lstrip('/') or 'index.html')).resolve()
  if file.is_file() and ROOT.resolve() in file.parents:
   handle.fulfill(status=200,body=file.read_bytes(),content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream');return
  handle.fulfill(status=404,body='missing '+u.path);return
 if u.hostname=='ezqyjcfngcpfeikzdqcu.supabase.co':
  path=u.path
  requests.append((r.method,path))
  if path=='/auth/v1/token':
   token='mock-jwt-refreshed' if u.query=='grant_type=refresh_token' else 'mock-jwt'
   data={'access_token':token,'refresh_token':'mock-refresh','expires_in':3600,'user':USER}
  elif path=='/auth/v1/user':data=USER
  elif path=='/auth/v1/health':data={'status':'ok'}
  elif path=='/rest/v1/lm_profiles':data=[PROFILE]
  elif path in ['/rest/v1/lm_lesson_progress','/rest/v1/lm_word_progress','/rest/v1/lm_lesson_attempts','/rest/v1/lm_study_events']:data=[]
  elif path=='/rest/v1/rpc/lm_progress_summary':data={'learned':0,'favorites':0,'lessons':{},'exercises':0,'quizzes':0,'modes':{},'days':[]}
  elif path=='/rest/v1/rpc/lm_device_diagnostics':data={'authenticated':True,'server_time':datetime.now(timezone.utc).isoformat(), 'word_progress_count':0,'review_count':0,'lesson_count':0}
  elif path=='/rest/v1/rpc/lm_sync_roundtrip_diagnostic':
   assert r.method=='POST';assert r.headers.get('authorization','').startswith('Bearer mock-jwt')
   data={'authenticated':True,'server_time':datetime.now(timezone.utc).isoformat(), 'write_read_delete':True,'permanent_progress_changed':False}
  elif path=='/functions/v1/lm-writing-feedback':
   assert r.headers.get('authorization','').startswith('Bearer mock-jwt')
   if r.method=='GET':
    if expire_next[0]:
     expire_next[0]=False
     handle.fulfill(status=401,body=json.dumps({'message':'JWT expired'}),content_type='application/json',headers={'Access-Control-Allow-Origin':'*'});return
    data={'protocol':'linguaos-assessment.v1','status':'ready','service':'lm-writing-feedback','rule_version':'de-rules-v15.5.0','patterns':47,'evaluation':'rule_based_suggestions_only','text_received':False}
   else:
    body=r.post_data_json
    assert body.get('consent') is True and body.get('mode')=='writing'
    data={'protocol':'linguaos-assessment.v1','status':'structure_checked','mode':'writing','rubric_scores':None,'grammar_coverage':{'patterns_checked':47,'rule_families':['verb_agreement'],'matched_segments':1,'comprehensive':False},
      'grammar_matches':[{'rule_id':'present-ich-haben','original':'haben','replacement':'habe','explanation_ka':'Präsens: „ich habe“, არა „ich haben“.','confidence_label':'rule_match'}],
      'grammar_warning_ka':'წესები არასრულია','feedback_ka':'ტექსტის სტრუქტურა შეამოწმე.',
      'checks':[{'id':'length','passed':False,'description_ka':'მოცულობა: 8/65 სიტყვა'},{'id':'sentences','passed':True,'description_ka':'2 წინადადება'},{'id':'connectors','passed':False,'description_ka':'კავშირი ვერ მოიძებნა'}],
      'disclaimer':'CEFR და ფონემური გამოთქმა არ ფასდება.'}
  else:
   unknown.append((r.method,path));handle.fulfill(status=404,body='unmocked '+path);return
  handle.fulfill(status=200,body=json.dumps(data,ensure_ascii=False),content_type='application/json',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Cache-Control':'no-store'});return
 handle.abort('blockedbyclient')

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,768,1280]:
  context=browser.new_context(viewport={'width':width,'height':850},locale='ka-GE',service_workers='block')
  context.route('**/*',route)
  page=context.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
  page.goto('http://localhost:8565/#login',wait_until='domcontentloaded',timeout=40000)
  page.locator('#auth-form input[name=email]').fill(USER['email'])
  page.locator('#auth-form input[name=password]').fill('mockSecret123')
  page.locator('#auth-form button[type=submit]').click()
  page.locator('.dashboard-screen').wait_for(timeout=20000)
  page.evaluate('''async()=>{const c=await import('./js/data/german-course.js');await c.ensureGermanLevel('B2');const lp=await import('./js/pages/lesson-player.js');document.querySelector('#dashboard-content').innerHTML=lp.renderLessonPlayer({level:'B2',lessonNumber:1})}''')
  page.locator('#lm-writing-draft').fill('Ich haben Hunger. Ich lerne Deutsch, obwohl es schwierig ist.')
  before=len([r for r in requests if r[1]=='/functions/v1/lm-writing-feedback'])
  page.evaluate('''async()=>{const p=await import('./js/pages/lesson-production.js');p.productionAction('lesson-prod-writing-server-check',document,'B2',1)}''')
  assert 'თანხმობა' in page.locator('.lm-v152-server-output').inner_text()
  assert len([r for r in requests if r[1]=='/functions/v1/lm-writing-feedback'])==before
  page.locator('#lm-writing-server-consent').check()
  page.evaluate('''async()=>{const p=await import('./js/pages/lesson-production.js');p.productionAction('lesson-prod-writing-server-check',document,'B2',1)}''')
  page.locator('.lm-v154-grammar-results').wait_for(timeout=14000)
  assert 'habe' in page.locator('.lm-v154-grammar-results').inner_text()
  assert not page.locator('#lm-writing-server-consent').is_checked()
  if width==390:
   page.locator('.lm-v154-grammar-results').screenshot(path='/mnt/data/LinguaOS_V15.6_Grammar_390.png',animations='disabled')
  # Render just settings content; leave shared header, sidebar and banner shell untouched.
  page.evaluate('''async()=>{const s=await import('./js/pages/study-settings.js');document.querySelector('#dashboard-content').innerHTML=s.renderSettingsCenter()}''')
  page.evaluate('''async()=>{const s=await import('./js/pages/study-settings.js');s.settingsAction('study-settings-diagnostics',{},document)}''')
  page.wait_for_function("document.querySelector('.lm-diag-status')?.textContent.includes('შემოწმება დასრულდა')",timeout=22000)
  labels=page.locator('.lm-diag-results').inner_text()
  assert 'Supabase ჩაწერა/წაკითხვა/წაშლა' in labels
  assert 'RLS-ით დაცული' in labels
  assert 'Supabase ქსელური' in labels
  assert any(x==('POST','/rest/v1/rpc/lm_sync_roundtrip_diagnostic') for x in requests)
  # Report redaction is useful when the user sends screenshots/logs to support.
  safe=page.evaluate('''async()=>{const m=await import('./js/core/device-diagnostics.js');return m.redactDiagnostics('Bearer abcdef sb_secret_supersecret tester@domain.org 00000000-0000-4000-8000-000000000001 https://example.com/path')}''')
  assert 'abcdef' not in safe and 'supersecret' not in safe and 'tester@' not in safe and 'example.com' not in safe and '00000000-0000' not in safe,safe
  if width==390:
   page.locator('.study-settings .settings-section').last.screenshot(path='/mnt/data/LinguaOS_V15.6_Diagnostics_390.png',animations='disabled')
  overflow=page.evaluate('document.documentElement.scrollWidth-window.innerWidth')
  assert overflow<=3,(width,overflow)
  if width==390:
   # Exercise one expired-JWT -> refresh-token -> retry scenario
   expire_next[0]=True
   health=page.evaluate('''async()=>{const m=await import('./js/core/supabase.js');return m.checkWritingService()}''')
   assert health['status']=='ready' and health['text_received'] is False
   assert ('POST','/auth/v1/token') in requests
  assert not errors,(width,errors)
  print('PASS',width,'consent, rule UI, RPC roundtrip, privacy redaction, no overflow')
  context.close()
 assert not unknown,unknown
 browser.close()
print('PASS V15.6 Chromium integration with simulated Supabase responses — NOT a physical Android test')
