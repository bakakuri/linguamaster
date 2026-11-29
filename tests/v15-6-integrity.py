"""V15.6 static data/module checks; no network, no user account."""
from pathlib import Path
import json,re,subprocess,collections
root=Path(__file__).resolve().parents[1]
levels=['A1','A2','B1','B2','C1','C2']
summary=json.loads((root/'data/german/curriculum-summary.json').read_text())
words_total=lessons_total=0
for level in levels:
 words=json.loads((root/f'data/german/{level}.json').read_text())
 lessons=json.loads((root/f'data/german/lessons-{level}.json').read_text())
 ids=[w['id'] for w in words]
 assert len(ids)==len(set(ids)),(level,'duplicate word IDs')
 used=set()
 for lesson in lessons:
  selection=lesson.get('wordIds',[])
  assert 0<len(selection)<=15,(level,lesson.get('number'),len(selection))
  assert len(set(selection))==len(selection),(level,'duplicate IDs inside lesson')
  assert set(selection).issubset(set(ids)),(level,'lesson references unknown word')
  used.update(selection)
 assert used==set(ids),(level,len(set(ids)-used),'words absent from lesson list')
 assert len(lessons)==summary['lessonsByLevel'][level]
 assert len(words)==summary['wordsByLevel'][level]
 words_total+=len(words);lessons_total+=len(lessons)
 print('PASS',level,'words',len(words),'lessons',len(lessons),'all word IDs assigned')
assert words_total==6938 and lessons_total==467
# Ensure every relative JavaScript ES import resolves (dynamic import() strings too)
files=list((root/'js').rglob('*.js'))
pattern=re.compile(r'(?:from\s*|import\s*\(\s*)[\'\"](\.{1,2}/[^\'\"]+)[\'\"]')
for f in files:
 for match in pattern.finditer(f.read_text()):
  path=(f.parent/match.group(1)).resolve()
  assert path.is_file(),(f,match.group(1))
# Check all JS modules parse in Node without executing browser-specific code.
for f in files+[root/'sw.js']:
 r=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
 assert r.returncode==0,(f,r.stderr)
print('PASS',len(files),'JavaScript files: syntax and relative module imports')
# Newly edited files target specific page content; core styles and shared banner unchanged.
assert 'linguaos-v166-static' in (root/'sw.js').read_text()  # Updated active release cache (V16.5)
assert 'study-settings-sync-now' in (root/'js/pages/study-settings.js').read_text()
assert "'tabs'" in (root/'js/core/device-diagnostics.js').read_text()
print('ALL V15.6 CONTENT AND SYNTAX CHECKS PASSED')
