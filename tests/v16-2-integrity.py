#!/usr/bin/env python3
"""V16.2 source-preserving regression test. Optionally compare an actual V16.1 source ZIP."""
from pathlib import Path
import json,os,re,collections,zipfile,subprocess
R=Path(__file__).resolve().parents[1];D=R/'data/german'
levels='A1 A2 B1 B2 C1 C2'.split()
ledger=json.loads((D/'linguistic-edits-v16-2.json').read_text())
assert ledger['version']=='16.2' and ledger['editedContextExamples']==310 and ledger['ipaRecordsChanged']==31
assert len(ledger['changes'])==341
manifest=json.loads((D/'manifest.json').read_text());assert manifest['version']==manifest['editorialVersion']=='16.2'
assert 'linguaos-v162-static' in (R/'sw.js').read_text()
assert 'v16-2-pronunciation.css' in (R/'index.html').read_text()
assert 'v16-2-pronunciation.css' in (R/'sw.js').read_text()
assert 'v162SoundHints' in (R/'js/pages/lesson-player.js').read_text()
assert 'v162-ka-reading' in (R/'js/pages/vocabulary.js').read_text()
assert len((R/'docs/V16_2_CURATED_A1_EXAMPLES.tsv').read_text().splitlines())==185
assert len((R/'docs/V16_2_CURATED_A2_EXAMPLES.tsv').read_text().splitlines())==125
changedids=collections.Counter(x['id'] for x in ledger['changes'])
assert len(changedids)>=310
source=Path(os.environ.get('LINGUA_V161_BASE_ZIP','/mnt/data/LinguaOS_V16_1_LINGUISTIC_AUDIT.zip'))
z=zipfile.ZipFile(source) if source.is_file() else None
pfx='LinguaOS_V16_1_LINGUISTIC_AUDIT/'
def origin(rel):return json.loads(z.read(pfx+rel)) if z else None
allowed_meta={'v162WordTranscriptionSource','v162GeorgianReadingNote','v162SoundHints'}
example_keys={'example','exampleKa','examplePhonetic','qaFlags','v162ExampleStatus','v162PronunciationStatus'}
ipa_keys={'phonetic','phoneticKa','v162IpaStatus'}
changes={(r['level'],r['id'],r['type']) for r in ledger['changes']}
ids=set();total_words=total_lessons=0
for level in levels:
 words=json.loads((D/f'{level}.json').read_text());lessons=json.loads((D/f'lessons-{level}.json').read_text())
 original_words=origin(f'data/german/{level}.json');original_lessons=origin(f'data/german/lessons-{level}.json')
 if z:
  assert len(original_words)==len(words)
  assert [(l['number'],l['wordIds']) for l in original_lessons]==[(l['number'],l['wordIds']) for l in lessons]
 for i,w in enumerate(words):
  wid=w['id'];assert wid not in ids;ids.add(wid)
  assert w['level']==level
  if level in ('A1','A2'):
   assert w['v162WordTranscriptionSource'] and w['v162GeorgianReadingNote']
  else:assert not any(k.startswith('v162') for k in w)
  if z:
   old=original_words[i];assert old['id']==wid
   diff={k for k in set(old)|set(w) if old.get(k)!=w.get(k)}
   allowed=allowed_meta if level in ('A1','A2') else set()
   if (level,wid,'contextual_example') in changes:allowed|=example_keys
   if (level,wid,'targeted_ipa') in changes:allowed|=ipa_keys
   assert diff<=allowed, (level,wid,sorted(diff-allowed))
   for k in ('term','translation','level','source','quizDistractors','category','partOfSpeech'):
    assert old.get(k)==w.get(k),(level,wid,k)
 for n,lesson in enumerate(lessons,1):
  assert lesson['number']==n
  assert 13<=len(lesson['wordIds'])<=15
  assert len(lesson['wordIds'])==len(set(lesson['wordIds']))
  assert set(lesson['wordIds'])<=set(w['id'] for w in words)
 total_words+=len(words);total_lessons+=len(lessons)
 print('PASS',level,len(words),'words',len(lessons),'lessons')
assert total_words==6938 and total_lessons==467
for ch in ledger['changes']:
 w=next(w for w in json.loads((D/f"{ch['level']}.json").read_text()) if w['id']==ch['id'])
 for k,v in ch['after'].items():assert w.get(k)==v,(ch['id'],k)
 if ch['type']=='contextual_example':
  assert w['examplePhonetic']=='' and 'missing_example_phonetic' in w['qaFlags']
  assert w['v162ExampleStatus']
js=list((R/'js').rglob('*.js'))+[R/'sw.js']
for file in js:
 result=subprocess.run(['node','--check',str(file)],capture_output=True,text=True)
 assert result.returncode==0,(str(file),result.stderr)
 for item in re.findall(r'''(?:from\s*|import\s*\(\s*)['"](\.{1,2}/[^'"]+)['"]''',file.read_text()):
  assert (file.parent/item).resolve().is_file(),(file,item)
summary=json.loads((R/'docs/V16_2_QA_SUMMARY.json').read_text())
assert summary['totalWords']==6938 and summary['remainingA1A2GenericExamples']==1315
print('PASS 341 logged edits, 310 contextual examples, 31 IPA records; all 6938 IDs and 467 lessons intact')
print('PASS file syntax, all JS imports, manifest, PWA offline cache, UI references')
print('PASS exact V16.1 allowlisted diff' if z else 'SKIP V16.1 source ZIP diff: set LINGUA_V161_BASE_ZIP to verify')
