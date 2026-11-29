#!/usr/bin/env python3
"""Source immutability and no accidental deletion of learner material."""
from pathlib import Path
import hashlib,json,re,zipfile
r=Path(__file__).resolve().parents[1]
zipname=Path('/mnt/data/LinguaOS_V18_7_QA_OFFLINE_SPEECH_EXAMS.zip')
if not zipname.exists():
 print('SKIP source archive not mounted; compare using supplied V18.7 ZIP');raise SystemExit(0)
with zipfile.ZipFile(zipname) as z:
 paths=[n for n in z.namelist() if n.startswith('LinguaOS/') and (n.startswith('LinguaOS/data/') or n.startswith('LinguaOS/assets/')) and not n.endswith('/')]
 count=0
 for p in paths:
  local=r/p.split('/',1)[1]
  assert local.exists(),f'missing {p}'
  assert hashlib.sha256(local.read_bytes()).digest()==hashlib.sha256(z.read(p)).digest(),f'changed learner asset: {p}'
  count+=1
 print('PASS source training datasets and media byte-identical:',count)
 level_files=[r/'data/german'/f'{level}.json' for level in 'A1 A2 B1 B2 C1 C2'.split()]
 data=[json.loads(p.read_text()) for p in level_files]
 def walk(x):
  if isinstance(x,list):return sum((walk(y) for y in x),[])
  if isinstance(x,dict):
   if 'term' in x and 'id' in x:return [x]
   return sum((walk(y) for y in x.values()),[])
  return []
 counts=[len(walk(x)) for x in data]
 print('Existing level records:',dict(zip(['A1','A2','B1','B2','C1','C2'],counts)))
 assert sum(counts)==6938,sum(counts)
 print('PASS all 6,938 German lexical entries intact')
