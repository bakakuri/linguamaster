#!/usr/bin/env python3
"""Private operator-only Supabase Storage snapshot/verification. Requires service key from environment.
Never run this from the browser or commit the output. No service key is serialized.
Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... python ops/storage_snapshot_v189.py /secure/destination
"""
import os,sys,json,hashlib,pathlib,urllib.request,urllib.parse,stat,mimetypes
BASE=os.environ.get('SUPABASE_URL','').rstrip('/')
KEY=os.environ.get('SUPABASE_SERVICE_ROLE_KEY','')
BUCKET=os.environ.get('LINGUAOS_MEDIA_BUCKET','linguaos-media')
if not BASE.startswith('https://') or not KEY or not BUCKET.replace('-','').isalnum():
 raise SystemExit('Set secure SUPABASE_URL (https) and SUPABASE_SERVICE_ROLE_KEY; not in Git or frontend')
if len(sys.argv)!=2:raise SystemExit('Usage: storage_snapshot_v189.py PRIVATE_OUTPUT_FOLDER')
DEST=pathlib.Path(sys.argv[1]).resolve()
if DEST.exists() and list(DEST.iterdir()):raise SystemExit('Output directory MUST be new or empty')
DEST.mkdir(parents=True,exist_ok=True);DEST.chmod(0o700)
headers={'Authorization':'Bearer '+KEY,'apikey':KEY,'Content-Type':'application/json'}
def call(path,body=None):
 url=BASE+'/storage/v1/'+path
 request=urllib.request.Request(url,data=json.dumps(body).encode() if body is not None else None,
   headers=headers,method='POST' if body is not None else 'GET')
 with urllib.request.urlopen(request,timeout=90) as r:return r.read()
def valid_part(name):
 return isinstance(name,str) and name not in ('','.','..') and '/' not in name and '\\' not in name and not any(ord(c)<32 for c in name)
def search(prefix):
 offset=0
 while True:
  page=json.loads(call('object/list/'+BUCKET,{'prefix':prefix,'limit':1000,'offset':offset,'sortBy':{'column':'name','order':'asc'}}))
  if not isinstance(page,list):raise RuntimeError('Unexpected Storage list response')
  for item in page:yield item
  if len(page)<1000:break
  offset+=1000
queue=[''];seen=set();files=[]
while queue:
 prefix=queue.pop(0)
 if prefix in seen:continue
 seen.add(prefix)
 for item in search(prefix):
  name=item.get('name')
  if not valid_part(name):raise RuntimeError('Unexpected Storage object name; refusing traversal')
  logical=prefix+name
  if item.get('id') is None:
   if logical.count('/')<8:queue.append(logical+'/')
   continue
  parts=logical.split('/')
  if any(not valid_part(part) for part in parts):raise RuntimeError('Unsafe relative object path')
  rel=pathlib.PurePosixPath(*parts)
  target=DEST/'objects'/pathlib.Path(*parts)
  target.parent.mkdir(parents=True,exist_ok=True)
  get=urllib.request.Request(BASE+'/storage/v1/object/authenticated/'+BUCKET+'/'+urllib.parse.quote(logical,safe='/'),headers=headers)
  with urllib.request.urlopen(get,timeout=90) as reply:
   content=reply.read();mime=reply.headers.get('Content-Type','').split(';')[0].strip().lower()
  if len(content)>35*1024*1024:raise RuntimeError('Object exceeded 35 MiB safety cap')
  target.write_bytes(content);target.chmod(stat.S_IRUSR|stat.S_IWUSR)
  ext=pathlib.Path(name).suffix.lower()
  expected={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.m4a':'audio/mp4','.mp4':'video/mp4','.webm':'video/webm'}.get(ext)
  mime=expected or mime
  if mime not in ('image/png','image/jpeg','image/webp','audio/mpeg','audio/wav','audio/ogg','audio/mp4','video/mp4','video/webm'):raise RuntimeError('Unsupported backup MIME type: '+mime)
  files.append({'path':str(rel),'bytes':len(content),'mime':mime,'sha256':hashlib.sha256(content).hexdigest()})
manifest={'kind':'linguaos-storage-snapshot','bucket':BUCKET,'source_url':BASE,
          'object_count':len(files),'objects':files}
(DEST/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
(DEST/'manifest.json').chmod(0o600)
print(json.dumps({'bucket':BUCKET,'objects':len(files),'status':'snapshot created and hashed','destination':str(DEST)},ensure_ascii=False))
