#!/usr/bin/env python3
import http.server,threading,socketserver,pathlib,re,json,urllib.request
root=pathlib.Path(__file__).resolve().parents[1]
source=(root/'sw.js').read_text()
core=json.loads(re.search(r'const CORE=(\[.*?\]);',source).group(1))
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
try:
 for path in core:
  with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:'+str(server.server_port)+'/'+path.lstrip('./'),method='HEAD'),timeout=5) as response:
   assert response.status==200,(path,response.status)
 print('PASS HTTP 200 for',len(core),'PWA core resources')
finally:server.shutdown();server.server_close()
