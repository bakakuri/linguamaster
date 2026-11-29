#!/usr/bin/env python3
"""Local static server + offline cache manifests: no claim of full browser E2E."""
import json,re,subprocess,time,urllib.request
from pathlib import Path
from contextlib import closing
from socket import socket
ROOT=Path(__file__).resolve().parents[1]
worker=(ROOT/'sw.js').read_text()
m=re.search(r'const CORE=(\[.*?\]);',worker)
assert m,'missing precache list'
cache=json.loads(m.group(1));assert len(cache)==len(set(cache)),'duplicate SW entry'
assert all((ROOT/x.removeprefix('./')).is_file() for x in cache if x not in ('./','./index.html'))
with closing(socket()) as s:s.bind(('127.0.0.1',0));port=s.getsockname()[1]
proc=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 for path in ['index.html','sw.js','js/core/example-quality-v16-4.js','css/v16-4-editorial.css','js/pages/vocabulary.js','js/pages/lesson-player.js','data/german/A1.json','data/german/A2.json','data/german/B1.json','data/german/B2.json','data/german/C1.json','data/german/C2.json','docs/V16_4_AUDIT_SUMMARY.json']:
  for attempt in range(10):
   try:
    with urllib.request.urlopen(f'http://127.0.0.1:{port}/{path}',timeout=5) as response:
     assert response.status==200 and response.read(1)
     break
   except Exception:
    if attempt==9:raise
    time.sleep(.1)
 print('PASS local HTTP 200 for 13 resources; PWA core',len(cache),'unique existing paths')
finally:proc.terminate();proc.wait(timeout=4)
