#!/usr/bin/env python3
"""Static HTTP/PWA smoke; does NOT claim to run a browser or live microphone."""
from pathlib import Path
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.request import urlopen
import json,re
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 core=json.loads(re.search(r'const CORE=(\[[^;]+\]);',(root/'sw.js').read_text()).group(1))
 extra=['./data/german/B2.json','./data/german/C1.json','./data/german/C2.json','./js/data/practice-deck-v17.js','./js/core/practice-engine-v17.js']
 for path in core+extra:
  with urlopen(f'http://127.0.0.1:{server.server_port}/'+path.removeprefix('./'),timeout=12) as response:
   assert response.status==200,(path,response.status)
   assert response.read(),(path,'empty')
 print('PASS V17 HTTP',len(core+extra),'resources returned nonempty 200')
finally:
 server.shutdown();server.server_close()
