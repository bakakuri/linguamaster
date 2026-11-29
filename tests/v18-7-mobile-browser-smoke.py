"""Emulated Chromium Android UI smoke test; NOT physical Android Chrome/Firefox testing.
Run: python tests/v18-7-mobile-browser-smoke.py
"""
import json, threading, functools, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright, Error
root=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
handler=functools.partial(Quiet,directory=str(root))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
results=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for width in [320,360,390,430,768]:
   page=browser.new_page(viewport={'width':width,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,
    user_agent='Mozilla/5.0 (Linux; Android 16; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36')
   js_errors=[]
   page.on('pageerror',lambda error:js_errors.append(str(error)))
   try:
    response=page.goto(url,wait_until='domcontentloaded',timeout=9000)
    page.wait_for_timeout(1300)
    root_exists=page.locator('#app').count()>0
    overflow=page.evaluate('document.documentElement.scrollWidth > innerWidth + 2')
    results.append({'width':width,'http':response.status if response else None,'root':root_exists,'overflow':overflow,'errors':js_errors[:3]})
   except Exception as e:results.append({'width':width,'blocked_or_failed':str(e)[:220]})
   finally:page.close()
  browser.close()
except Exception as e:results.append({'browser_start_failed':str(e)[:220]})
finally:server.shutdown()
print(json.dumps(results,ensure_ascii=False,indent=2))
if any('blocked_or_failed' in x or 'browser_start_failed' in x or x.get('overflow') or x.get('errors') or x.get('http')!=200 for x in results):raise SystemExit(1)
