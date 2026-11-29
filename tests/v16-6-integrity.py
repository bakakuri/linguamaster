#!/usr/bin/env python3
"""Compare V16.6 against original V16.5 zip; scoped deterministic edits only.
No network, browser, credentials or modifications to user's hosted services.
"""
import json,zipfile,collections,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1]
A=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/LinguaOS_V16_5_B1_C2_EDITORIAL.zip')
assert A.is_file(),f'Missing V16.5 baseline: {A}'
L=('A1','A2','B1','B2','C1','C2')
ALLOWED={'example','exampleKa','examplePhonetic','qaFlags','v166ExampleStatus','v166SentenceIPANote',
 'term','translation','phonetic','phoneticKa','grammarTip','v166DictionarySource','v166IPAScope','v166DictionaryReview'}
log=json.loads((R/'data/german/linguistic-edits-v16-6.json').read_text(encoding='utf-8'))
assert log['version']=='16.6' and log['bilingualExamplesEdited']==514 and log['referenceCheckedDictionaryEdits']==3
changed=collections.Counter();changed_ids=set();sentence=collections.Counter();all_ids=[]
with zipfile.ZipFile(A) as z:
 def original(rel):
  matches=[n for n in z.namelist() if n.endswith('/'+rel)]
  assert len(matches)==1,(rel,matches)
  return json.loads(z.read(matches[0]).decode('utf-8'))
 for lv in L:
  old=original(f'data/german/{lv}.json')
  new=json.loads((R/f'data/german/{lv}.json').read_text(encoding='utf-8'))
  assert len(old)==len(new)
  assert [w['id'] for w in old]==[w['id'] for w in new]
  all_ids.extend(w['id'] for w in new)
  assert original(f'data/german/lessons-{lv}.json')==json.loads((R/f'data/german/lessons-{lv}.json').read_text(encoding='utf-8'))
  for a,b in zip(old,new):
   assert a['category']==b['category'] and a['level']==b['level']
   altered={k for k in a.keys()|b.keys() if a.get(k)!=b.get(k)}
   assert altered <= ALLOWED,(b['id'],altered-ALLOWED)
   if altered:
    changed_ids.add(b['id']);changed[lv]+=1
   if 'example' in altered:
    assert 'exampleKa' in altered and not b.get('examplePhonetic') and b.get('v166ExampleStatus')
    sentence[lv]+=1
 assert original('data/german/curriculum-v16.json')==json.loads((R/'data/german/curriculum-v16.json').read_text(encoding='utf-8'))
assert len(all_ids)==6938 and len(set(all_ids))==len(all_ids)
assert dict(sentence)==log['examplesByLevel']
assert len(changed_ids)==514 # corrections affect already-edited words, not additional IDs
assert len(log['changes'])==517
assert 'linguaos-v166-static' in (R/'sw.js').read_text()
print('PASS V16.6 original ZIP parity: 6938 stable IDs, 467 unchanged lesson mappings, 514 scoped bilingual edits + 3 dictionary corrections, source curriculum retained')
