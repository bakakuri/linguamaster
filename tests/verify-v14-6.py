"""Read-only V14.6 data, lesson, asset and static import verification."""
import json,re,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
levels=['A1','A2','B1','B2','C1','C2']
all_words=[]
for level in levels:
    words=json.loads((root/f'data/german/{level}.json').read_text())
    lessons=json.loads((root/f'data/german/lessons-{level}.json').read_text())
    assert len(lessons)==20,(level,len(lessons))
    ids={w['id'] for w in words}
    assert len(ids)==len(words),(level,'duplicate ID')
    assert all(w['level']==level for w in words)
    for lesson in lessons:
        assert len(lesson['wordIds'])==15
        assert len(set(lesson['wordIds']))==15
        assert set(lesson['wordIds']).issubset(ids)
    all_words+=words
assert len(all_words)==6938,len(all_words)
assert len({w['id'] for w in all_words})==len(all_words)
flags=sum(bool(w.get('qaFlags')) for w in all_words)
summary=json.loads((root/'data/german/qa-summary-v14-6.json').read_text())
assert flags==summary['flagged_words']
assert summary['reviewed_examples']==12
script=(root/'sw.js').read_text()
precache=re.search(r'const CORE=\[(.*?)\];',script,re.S).group(1)
core_paths=re.findall(r'"(\./[^"]+)"',precache)
missing=[path for path in core_paths if not (root/path).exists()]
assert not missing,missing
html=(root/'index.html').read_text()
css=re.findall(r'href="(css/[^"]+\.css)"',html)
assert all((root/path).exists() for path in css)
for js in (root/'js').rglob('*.js'):
    subprocess.run(['node','--check',str(js)],check=True,stdout=subprocess.DEVNULL)
for js in (root/'js').rglob('*.js'):
    for rel in re.findall(r'from\s+[\'\"](\.[^\'\"]+)[\'\"]',js.read_text()):
        assert (js.parent/rel).resolve().is_file(),(str(js),rel)
subprocess.run(['node','--check',str(root/'sw.js')],check=True)
print(f'PASS: {len(all_words)} entries, 120 lessons, {flags} QA-flagged records, {len(core_paths)} precache files, {len(css)} stylesheets, all JS syntax and module imports')
