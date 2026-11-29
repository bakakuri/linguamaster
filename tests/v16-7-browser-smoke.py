#!/usr/bin/env python3
"""Best-effort headless Chromium smoke. Does not access hosted user account."""
import subprocess,time,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['python','-m','http.server','8317','--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
try:
 time.sleep(.5)
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
  errs=[]
  page.on('pageerror',lambda err:errs.append(str(err)))
  try:
   page.goto('http://127.0.0.1:8317/',wait_until='domcontentloaded',timeout=12000)
   page.wait_for_timeout(1400)
   out={'status':'loaded','title':page.title(),'url':page.url,'bodyTextPreview':page.locator('body').inner_text()[:350],
       'errors':errs[:8],'appVisible':page.locator('#app').count()==1,'vw':390}
   if page.locator('body').inner_text().strip():
    page.screenshot(path=str(root/'docs/V16_7_BROWSER_MOBILE.png'),full_page=False)
  except Exception as ex:
   out={'status':'blocked','error':str(ex).splitlines()[0], 'errors':errs[:8]}
  finally:
   browser.close()
  (root/'docs/V16_7_BROWSER_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
  print(json.dumps(out,ensure_ascii=False,indent=2))
finally:
 server.terminate()
 try:server.wait(timeout=2)
 except subprocess.TimeoutExpired:server.kill()
