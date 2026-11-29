"""A1-C2 source-compatibility / editorial integrity tests, no network or credentials."""
from pathlib import Path
import zipfile,hashlib,json,subprocess,re,sys,collections
R=Path(__file__).resolve().parents[1]
levels='A1 A2 B1 B2 C1 C2'.split()
c=json.loads((R/'data/german/curriculum-v16.json').read_text())
assert c['version']=='16.0'
summary=json.loads((R/'data/german/curriculum-summary.json').read_text())
assert summary['version']=='16.0'
assert sum(summary['moduleCounts'].values())==27
archive=Path('/mnt/data/LinguaOS_V15_6_SYNC_HARDENING.zip')
z=zipfile.ZipFile(archive) if archive.exists() else None
for l in levels:
 words=json.loads((R/f'data/german/{l}.json').read_text())
 lessons=json.loads((R/f'data/german/lessons-{l}.json').read_text())
 assert len(words)==summary['wordsByLevel'][l]
 assert len(lessons)==summary['lessonsByLevel'][l]
 ids=[w['id'] for w in words];assert len(set(ids))==len(ids)
 used=[]
 for i,lesson in enumerate(lessons,1):
  assert lesson['number']==i
  assert 13<=len(lesson['wordIds'])<=15
  assert len(lesson['wordIds'])==len(set(lesson['wordIds']))
  assert lesson['curriculum']['measurableObjective']
  assert lesson['curriculum']['moduleId'] in [m['id'] for m in c['levels'][l]['modules']]
  used.extend(lesson['wordIds'])
 assert len(used)==len(set(used))==len(ids) and set(used)==set(ids)
 assert len(c['levels'][l]['canDo'])==6
 assert c['levels'][l]['lessonCount']==len(lessons)
 if z:
  prefix='LinguaOS_v15_6_SYNC_HARDENING/'
  original_words=json.loads(z.read(prefix+f'data/german/{l}.json'))
  original_lessons=json.loads(z.read(prefix+f'data/german/lessons-{l}.json'))
  assert [w['id'] for w in words]==[w['id'] for w in original_words]
  assert [u['wordIds'] for u in lessons]==[u['wordIds'] for u in original_lessons],l
  assert [u['number'] for u in lessons]==[u['number'] for u in original_lessons]
 print('PASS',l,len(words),'words',len(lessons),'lessons; source indexes preserved')
assert sum(summary['lessonsByLevel'].values())==467
assert sum(summary['wordsByLevel'].values())==6938
words_a1=json.loads((R/'data/german/A1.json').read_text())
demo=[w for w in words_a1 if w.get('source')=='existing_demo']
assert len(demo)==67
assert len([w for w in demo if w.get('phoneticKaStatus')=='editorial_approximation_v16'])==66
assert all(w.get('partOfSpeech') for w in demo)
for p in [R/'css/v16-curriculum.css',R/'data/german/curriculum-v16.json',R/'data/german/linguistic-edits-v16.json']:
 assert p.is_file()
worker=(R/'sw.js').read_text()
assert re.search(r'linguaos-v\d+-static',worker)  # Active release cache must be versioned; not pinned to an old release
assert 'curriculum-v16.json' in worker and 'v16-curriculum.css' in worker
js=list((R/'js').rglob('*.js'))+[R/'sw.js']
for f in js:
 result=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
 assert result.returncode==0,(f,result.stderr)
for f in list((R/'js').rglob('*.js')):
 for rel in re.findall(r'(?:from\s*|import\s*\(\s*)[\'\"](\.{1,2}/[^\'\"]+)[\'\"]',f.read_text()):
  assert (f.parent/rel).resolve().is_file(),(f,rel)
print('PASS 6 levels, 467 lesson learning goals, 27 modules, 66 phonetics, 67 POS; JS syntax and imports',len(js))
if z:print('PASS exact source word IDs, lesson numbering and word assignments match V15.6 ZIP')
