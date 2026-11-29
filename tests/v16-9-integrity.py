#!/usr/bin/env python3
"""V16.9 complete integrity check; optional exact V16.8 baseline comparison.
Usage: python tests/v16-9-integrity.py [/path/to/LinguaOS_V16_8.zip]
"""
from pathlib import Path
from collections import Counter
import json,re,subprocess,sys,zipfile,hashlib
ROOT=Path(__file__).resolve().parents[1]
LEVELS=['A1','A2','B1','B2','C1','C2']
words_total=lessons_total=modules_total=0
all_ids=set()
curr=json.loads((ROOT/'data/german/curriculum-v16.json').read_text())
for level in LEVELS:
 words=json.loads((ROOT/f'data/german/{level}.json').read_text())
 lessons=json.loads((ROOT/f'data/german/lessons-{level}.json').read_text())
 ids={w['id'] for w in words}
 assert len(ids)==len(words),f'duplicate {level} IDs'
 assert not(all_ids&ids),f'cross-level ID duplicate {level}'
 all_ids.update(ids)
 assigned=[]
 for number,lesson in enumerate(lessons,1):
  assert lesson['number']==number,(level,number)
  assigned.extend(lesson['wordIds'])
 assert Counter(assigned)==Counter(ids),f'Words not assigned exactly once in {level}'
 info=curr['levels'][level]
 assert info['lessonCount']==len(lessons)
 modules_total+=len(info['modules'])
 words_total+=len(words);lessons_total+=len(lessons)
print('COURSE',words_total,'words',lessons_total,'lessons',modules_total,'modules')
assert (words_total,lessons_total,modules_total)==(6938,467,27)

# All concrete ES module imports and on-disk referenced resources resolve.
files=list((ROOT/'js').rglob('*.js'))
import_pattern=re.compile(r'(?:from\s*|import\s*\(\s*)[\'\"](\.{1,2}/[^\'\"]+)[\'\"]')
for file in files:
 for match in import_pattern.finditer(file.read_text()):
  assert (file.parent/match.group(1)).is_file(),(file,match.group(1))
 for err in []:print(err)
for file in files+[ROOT/'sw.js']:
 r=subprocess.run(['node','--check',str(file)],capture_output=True,text=True)
 assert r.returncode==0,(file,r.stderr)
html=(ROOT/'index.html').read_text()
for relative in re.findall(r'(?:href|src)="((?:css|js|assets)/[^"]+)"',html):
 assert (ROOT/relative).is_file(),relative
sw=(ROOT/'sw.js').read_text()
assert "const CACHE='linguaos-v169-static'" in sw
core=json.loads(re.search(r'const CORE=(\[[^;]+\]);',sw).group(1))
for relative in core:
 if relative in ('./','./index.html'):continue
 assert (ROOT/relative).is_file(),f'missing PWA precache resource {relative}'
print('RESOURCES',len(files),'JS modules',len(core),'PWA core files; syntax and relative imports OK')

# Optional original ZIP is required to prove unchanged bytes, not to run app.
if len(sys.argv)>1:
 archive=Path(sys.argv[1]);assert archive.is_file(),archive
 with zipfile.ZipFile(archive) as z:
  assert z.testzip() is None
  originals={name.split('/',1)[1]:name for name in z.namelist() if '/' in name and not name.endswith('/')}
  for rel,member in originals.items():
   if rel.startswith(('data/','assets/','sql/','supabase/','css/')) or rel=='manifest.json':
    assert (ROOT/rel).read_bytes()==z.read(member),f'Unexpected dataset or asset change: {rel}'
  permitted={'js/app.js','js/core/store.js','js/pages/vocabulary.js','js/pages/exercises.js','sw.js','README.md','CHANGELOG.md'}
  changed=[]
  for rel,member in originals.items():
   if not (ROOT/rel).is_file():raise AssertionError('Missing old file '+rel)
   if (ROOT/rel).read_bytes()!=z.read(member):
    changed.append(rel)
    assert rel in permitted,f'Unexpected modified file {rel}'
 print('BASELINE',len(originals),'original files; modified',sorted(changed))
 assert set(changed)==permitted,set(changed)^permitted
 print('PASS byte-for-byte identical 6,938 vocabulary rows, 467 lessons, assets, CSS, SQL, Supabase, and manifest')
print('ALL V16.9 STATIC INTEGRITY CHECKS PASSED')
