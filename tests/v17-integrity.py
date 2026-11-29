#!/usr/bin/env python3
"""V17 full-project integration and byte-preservation audit.
Usage: python tests/v17-integrity.py /path/to/LinguaOS_V16_9_FUNCTIONAL_AUDIT.zip
"""
import json,re,subprocess,sys,zipfile,hashlib
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
levels=['A1','A2','B1','B2','C1','C2'];total_words=total_lessons=total_modules=0
curriculum=json.loads((ROOT/'data/german/curriculum-v16.json').read_text())
all_ids=set();coverage={}
for level in levels:
 words=json.loads((ROOT/f'data/german/{level}.json').read_text())
 lessons=json.loads((ROOT/f'data/german/lessons-{level}.json').read_text())
 ids=[w['id'] for w in words]
 assert len(ids)==len(set(ids)),level
 assert not all_ids.intersection(ids),level
 all_ids.update(ids)
 assigned=[id for item in lessons for id in item['wordIds']]
 assert Counter(ids)==Counter(assigned),level
 assert [x['number'] for x in lessons]==list(range(1,len(lessons)+1)),level
 info=curriculum['levels'][level]
 assert info['lessonCount']==len(lessons),level
 total_words+=len(words);total_lessons+=len(lessons);total_modules+=len(info['modules'])
 coverage[level]={'words':len(words),'lessons':len(lessons),'practice_sentences':sum(bool(w.get('example') and w.get('exampleKa')) for w in words)}
assert (total_words,total_lessons,total_modules)==(6938,467,27)
print('PASS DATA',total_words,total_lessons,total_modules,coverage)
pattern=re.compile(r'(?:from\s*|import\s*\(\s*)[\'"](\.{1,2}/[^\'"]+)[\'"]')
files=list((ROOT/'js').rglob('*.js'))
for f in files:
 source=f.read_text()
 for relative in pattern.findall(source):
  assert (f.parent/relative).is_file(),(f,relative)
 for name in []:print(name)
for f in [*files,ROOT/'sw.js']:
 proc=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
 assert proc.returncode==0,(f,proc.stderr)
html=(ROOT/'index.html').read_text()
assert 'css/v17-practice.css' in html
sw=(ROOT/'sw.js').read_text()
assert "const CACHE='linguaos-v172-static'" in sw
core=json.loads(re.search(r'const CORE=(\[[^;]+\]);',sw).group(1))
assert len(core)==len(set(core))
for source in core:
 if source in ['./','./index.html']:continue
 assert (ROOT/source).is_file(),source
print('PASS JS',len(files),'files and',len(core),'precache items')
if len(sys.argv)>1:
 archive=Path(sys.argv[1]);assert archive.is_file()
 with zipfile.ZipFile(archive) as z:
  assert z.testzip() is None
  originals={name.split('/',1)[1]:name for name in z.namelist() if '/' in name and not name.endswith('/')}
  critical=[k for k in originals if k.startswith(('data/','assets/','sql/','supabase/')) or k=='manifest.json']
  for key in critical:
   assert hashlib.sha256((ROOT/key).read_bytes()).digest()==hashlib.sha256(z.read(originals[key])).digest(),key
  print('PASS PRESERVED',len(critical),'original datasets/assets/backend files byte-identical')
print('PASS V17.2 INTEGRITY')
