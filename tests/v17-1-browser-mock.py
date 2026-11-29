#!/usr/bin/env python3
"""Mocked-browser workflow; NEVER connects to live Supabase. This tests DOM only."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from datetime import datetime,timezone
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Q,directory=str(root)))
Thread(target=srv.serve_forever,daemon=True).start()
USER={'id':'11111111-1111-4111-8111-111111111111','email':'tester@example.invalid','user_metadata':{'display_name':'ტესტერი'}}
TODAY=datetime.now(timezone.utc).strftime('%Y-%m-%d')
summary={'learned':10,'favorites':2,'lessons':{'A1':3},'exercises':12,'quizzes':4,'modes':{'listening':5,'grammar':7},'days':[{'date':TODAY,'count':9}]}
def respond(route):
 path=urlparse(route.request.url).path
 if '/auth/v1/token' in path:return {'access_token':'mock-test-access','refresh_token':'mock-test-refresh','expires_in':3600,'user':USER}
 if path.endswith('/auth/v1/user'):return USER
 if path.endswith('/lm_profiles'):return [{'user_id':USER['id'],'display_name':'ტესტერი','daily_goal':10,'target_language':'de','current_level':'A1'}]
 if path.endswith('/lm_admin_roles'):return [{'role':'owner'}]
 if path.endswith('/rpc/lm_daily_game_v171'):return {'date':TODAY,'total':9,'reviews':3,'practices':2,'lessons':1}
 if path.endswith('/rpc/lm_progress_summary'):return summary
 if path.endswith('/lm_lesson_progress') or path.endswith('/lm_lesson_attempts') or path.endswith('/lm_word_progress') or path.endswith('/lm_content_overrides'):return []
 if path.endswith('/rpc/lm_device_diagnostics'):return {}
 return []
errors=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
  page=browser.new_page(viewport={'width':390,'height':844})
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.route('https://olxszpilfdyezbxqgjio.supabase.co/**',lambda route:route.fulfill(status=200,content_type='application/json',body=json.dumps(respond(route),ensure_ascii=False)))
  page.goto(f'http://127.0.0.1:{srv.server_port}/#login',wait_until='domcontentloaded',timeout=12000)
  page.locator('input[name="email"]').fill('tester@example.invalid')
  page.locator('input[name="password"]').fill('test-password-123')
  page.locator('#auth-form button[type="submit"]').click()
  page.wait_for_url('**/#dashboard/home',timeout=12000)
  page.goto(f'http://127.0.0.1:{srv.server_port}/#dashboard/trophy')
  page.locator('.v171-mission').first.wait_for(timeout=9000)
  assert page.locator('.v171-mission').count()==6
  assert 'დონე' in page.locator('.v171-level-panel').inner_text()
  print('PASS CHROMIUM mocked login, 6 missions, XP rank')
  page.goto(f'http://127.0.0.1:{srv.server_port}/#dashboard/progress')
  page.locator('.v171-accuracy').wait_for(timeout=9000)
  assert page.locator('.v171-accuracy-row').count()==6
  print('PASS CHROMIUM progress charts and 6 CEFR accuracy rows')
  page.goto(f'http://127.0.0.1:{srv.server_port}/#dashboard/admin')
  page.locator('.v171-admin-form').wait_for(timeout=9000)
  page.locator('[data-action="admin-load"]').click()
  page.locator('#admin-editor textarea').first.wait_for(timeout=9000)
  print('PASS CHROMIUM protected admin course editor loads')
  assert not errors,errors
  print('PASS CHROMIUM no uncaught JS errors')
  browser.close()
finally:
 srv.shutdown();srv.server_close()
