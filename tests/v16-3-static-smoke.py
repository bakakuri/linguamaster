#!/usr/bin/env python3
"""Static HTTP + PWA precache smoke test, not a browser E2E test."""
import json,re,subprocess,time,urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]
worker=(root/'sw.js').read_text(encoding='utf-8')
m=re.search(r'const CORE=(\[.*?\]);',worker)
assert m, 'CORE manifest not found'
core=json.loads(m.group(1))
missing=[s for s in core if s not in ('./','./index.html') and not (root/s.removeprefix('./')).is_file()]
assert not missing,f'Missing service-worker cache resources: {missing[:30]}'
from contextlib import closing
from socket import socket
with closing(socket()) as s:s.bind(('127.0.0.1',0));port=s.getsockname()[1]
proc=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 urls=['','index.html','sw.js','css/v16-3-pronunciation.css','js/core/pronunciation-v16-3.js','js/app.js','js/pages/vocabulary.js','js/pages/lesson-player.js','data/german/A1.json','data/german/A2.json','data/german/lessons-A1.json','data/german/manifest.json']
 for url in urls:
  last=None
  for i in range(12):
   try:
    with urllib.request.urlopen(f'http://127.0.0.1:{port}/{url}',timeout=5) as res:
     assert res.status==200,(url,res.status)
     body=res.read()
     assert body,(url,'empty response')
     break
   except Exception as exc:
    last=exc;time.sleep(0.08)
  else:raise AssertionError((url,last))
 print(f'PASS static server HTTP 200: {len(urls)} endpoints; PWA precache: {len(core)} entries exist')
finally:
 proc.terminate();proc.wait(timeout=4)
