#!/usr/bin/env python3
"""Best-effort real Chromium landing load; runs local-only HTTP on loopback."""
import contextlib,subprocess,socket,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
try:
 from playwright.sync_api import sync_playwright
except ImportError:
 print('NOT_RUN: playwright not installed');sys.exit(2)
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(ROOT)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(0.3)
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
  page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  response=page.goto(f'http://127.0.0.1:{port}/',wait_until='domcontentloaded',timeout=20000)
  page.wait_for_timeout(1000)
  assert response and response.status==200
  assert 'LinguaOS' in page.title()
  assert page.locator('body').count()==1
  print('PASS Chromium: HTTP 200, mobile landing DOM, title, pageerrors:',errors)
  if errors:raise AssertionError(f'Browser page errors: {errors[:3]}')
  browser.close()
except Exception as ex:
 print('BLOCKED/FAIL Chromium:',type(ex).__name__,str(ex)[:450]);sys.exit(1)
finally:
 server.terminate();server.wait(timeout=3)
