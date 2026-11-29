"""V16 curriculum UI smoke test using route-mocked static files; no real login."""
from pathlib import Path
from urllib.parse import urlparse
import mimetypes
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
def route(handler):
 url=urlparse(handler.request.url)
 if url.hostname=='localhost':
  target=(R/(url.path.lstrip('/') or 'index.html')).resolve()
  if target.is_file() and R.resolve() in target.parents:
   handler.fulfill(status=200,body=target.read_bytes(),content_type=mimetypes.guess_type(str(target))[0] or 'application/octet-stream');return
  handler.fulfill(status=404,body='missing');return
 handler.abort('blockedbyclient')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,768,1280]:
  context=browser.new_context(viewport={'width':width,'height':850},locale='ka-GE',service_workers='block')
  context.route('**/*',route)
  page=context.new_page()
  page.goto('http://localhost:8600/#login',wait_until='domcontentloaded',timeout=35000)
  result=page.evaluate('''async()=>{
    const data=await import('./js/data/german-course.js');
    for(const level of data.cefrLevels){await data.ensureGermanLevel(level);const c=data.germanCurriculum(level);if(!c||c.modules.length<2||!data.germanLesson(level,1)?.curriculum?.measurableObjective)throw Error('Invalid curriculum '+level);}
    const lessons=await import('./js/pages/lessons.js');
    document.querySelector('#app').innerHTML=lessons.renderLessons({level:'A1'});
    const modules=document.querySelectorAll('.lm-v16-module-heading').length;
    if(modules!==data.germanCurriculum('A1').modules.length)throw Error('Module display mismatch');
    const description=document.querySelector('.lm-v16-course-overview')?.innerText||'';
    if(!description.includes('A1'))throw Error('Level descriptor missing');
    return {modules,lessons:document.querySelectorAll('.lesson-row').length,loaded:data.cefrLevels.length};
  }''')
  assert result['loaded']==6 and result['lessons']==143,result
  hscroll=page.evaluate('document.documentElement.scrollWidth-window.innerWidth')
  assert hscroll<=3,(width,hscroll)
  if width==390:
   page.screenshot(path='/mnt/data/LinguaOS_V16_0_Curriculum_390.png',full_page=False,animations='disabled')
  second=page.evaluate('''async()=>{
    const detail=await import('./js/pages/lesson-player.js');
    document.querySelector('#app').innerHTML=detail.renderLessonPlayer({level:'B2',lessonNumber:21});
    return {objective:!!document.querySelector('.lm-v16-objectives'),words:document.querySelectorAll('.lm-lesson-word').length,questions:document.querySelectorAll('.lm-lesson-quiz .lm-lesson-question').length};
  }''')
  assert second['objective'] and second['words']==15 and second['questions']==5,(width,second)
  detailoverflow=page.evaluate('document.documentElement.scrollWidth-window.innerWidth')
  assert detailoverflow<=3,(width,detailoverflow)
  if width==390:page.screenshot(path='/mnt/data/LinguaOS_V16_0_Lesson_390.png',full_page=False,animations='disabled')
  print('PASS',width,result,'lesson detail',second,'overflow',hscroll,detailoverflow)
  context.close()
 browser.close()
