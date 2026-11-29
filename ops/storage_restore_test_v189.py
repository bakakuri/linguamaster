#!/usr/bin/env python3
"""Restore private Storage bytes to DIFFERENT test Supabase project; verify object hashes.
Environment: RESTORE_SUPABASE_URL, RESTORE_SUPABASE_SERVICE_ROLE_KEY.
Only use a disposable test project; NEVER run against production.
"""
import os,sys,json,hashlib,pathlib,urllib.request,urllib.parse
DEST=os.environ.get('RESTORE_SUPABASE_URL','').rstrip('/')
KEY=os.environ.get('RESTORE_SUPABASE_SERVICE_ROLE_KEY','')
if not DEST.startswith('https://') or not KEY:raise SystemExit('Set separate test project URL and service key')
if len(sys.argv)!=2:raise SystemExit('Usage: storage_restore_test_v189.py PRIVATE_SNAPSHOT_FOLDER')
root=pathlib.Path(sys.argv[1]).resolve()
data=json.loads((root/'manifest.json').read_text(encoding='utf-8'))
if data.get('kind')!='linguaos-storage-snapshot':raise SystemExit('Invalid snapshot manifest')
if data.get('source_url','').rstrip('/').lower()==DEST.lower():raise SystemExit('REFUSED: test restore target matches production URL')
bucket=data.get('bucket')
if bucket!='linguaos-media':raise SystemExit('Unexpected bucket')
headers={'Authorization':'Bearer '+KEY,'apikey':KEY}
# Test bucket must already exist and be private, provisioned in the disposable test project.
count=0
for row in data['objects']:
 name=row['path'];parts=name.split('/')
 if any(p in ('','.','..') or '\\' in p for p in parts):raise SystemExit('Unsafe path')
 content=(root/'objects'/pathlib.Path(*parts)).read_bytes()
 if hashlib.sha256(content).hexdigest()!=row['sha256']:raise SystemExit('Source file hash mismatch: '+name)
 endpoint=DEST+'/storage/v1/object/'+bucket+'/'+urllib.parse.quote(name,safe='/')
 mime=row.get('mime','')
 if mime not in ('image/png','image/jpeg','image/webp','audio/mpeg','audio/wav','audio/ogg','audio/mp4','video/mp4','video/webm'):raise SystemExit('Invalid MIME in manifest')
 req=urllib.request.Request(endpoint,method='POST',data=content,headers={**headers,'Content-Type':mime,'x-upsert':'false'})
 with urllib.request.urlopen(req,timeout=90) as response:response.read()
 get=urllib.request.Request(DEST+'/storage/v1/object/authenticated/'+bucket+'/'+urllib.parse.quote(name,safe='/'),headers=headers)
 with urllib.request.urlopen(get,timeout=90) as response:restored=response.read()
 if hashlib.sha256(restored).hexdigest()!=row['sha256']:raise SystemExit('Restored file hash mismatch: '+name)
 count+=1
print('Verified Storage objects in independent test project:',count)
