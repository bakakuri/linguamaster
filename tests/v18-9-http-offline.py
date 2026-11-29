#!/usr/bin/env python3
import re,json,threading,functools,http.server,urllib.request,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
src=(root/'sw.js').read_text()
m=re.search(r'const CORE=(\[.*?\]);',src,re.S)
assert m,'Missing service worker core manifest'
files=json.loads(m.group(1))
assert len(files)>130,len(files)
assert len(files)==len(set(files)),'Duplicate offline asset entry'
assert not any('/rest/v1' in x or 'supabase.co' in x for x in files)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
failed=[]
try:
 for f in files:
  with urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{server.server_port}/{f.lstrip("./")}',method='HEAD'),timeout=6) as resp:
   if resp.status!=200:failed.append((f,resp.status))
finally:server.shutdown()
assert not failed,failed[:20]
print(f'PASS {len(files)} SW assets HTTP 200, no Supabase API cache paths')
