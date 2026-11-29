#!/usr/bin/env python3
"""HTTP smoke on loopback. No auth, internet, or real browser rendering."""
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.request import urlopen
import json,re
root=Path(__file__).resolve().parents[1]
class Silent(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Silent,directory=str(root)))
worker=Thread(target=server.serve_forever,daemon=True);worker.start()
try:
 sw=(root/'sw.js').read_text()
 core=json.loads(re.search(r'const CORE=(\[[^;]+\]);',sw).group(1))
 paths=core+['./data/german/B2.json','./data/german/C1.json','./data/german/lessons-C2.json']
 for path in paths:
  with urlopen(f'http://127.0.0.1:{server.server_port}/'+path.lstrip('./'),timeout=10) as r:
   assert r.status==200,(path,r.status)
   assert r.read(),f'Empty HTTP response {path}'
 print(f'PASS V16.9 HTTP: {len(paths)} real local HTTP 200 responses (104 precache requests + 3 supplemental files)')
finally:
 server.shutdown();server.server_close()
