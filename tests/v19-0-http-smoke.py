#!/usr/bin/env python3
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from contextlib import contextmanager
from urllib.request import urlopen
import os,re,json
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
@contextmanager
def server():
 cwd=os.getcwd();os.chdir(ROOT);srv=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
 t=Thread(target=srv.serve_forever,daemon=True);t.start()
 try:yield srv.server_address[1]
 finally:srv.shutdown();srv.server_close();os.chdir(cwd)
js=(ROOT/'sw.js').read_text();m=re.search(r'const CORE=(\[.*?\]);',js,re.S);assert m
urls=json.loads(m.group(1))
assert len(urls)>=135,len(urls)
assert len(urls)==len(set(urls)),'duplicate cache paths'
with server() as port:
 for path in urls:
  with urlopen('http://127.0.0.1:'+str(port)+'/'+path.lstrip('./'),timeout=7) as resp:
   assert resp.status==200,(path,resp.status)
   assert resp.read(1),path
 print(f'PASS PWA: {len(urls)} resources responded HTTP 200')
for level in ['A1','A2','B1','B2','C1','C2']:
 rows=json.loads((ROOT/f'data/german/{level}.json').read_text())
 print(level, type(rows).__name__)
print('PASS static resources & level JSON')
