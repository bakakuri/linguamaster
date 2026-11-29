#!/usr/bin/env python3
"""Compare V16.7 to the exact supplied V16.6 ZIP: strict unchanged identity/course ties."""
from pathlib import Path
import json,zipfile,sys,collections
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/LinguaOS_V16_6_GERMAN_EDITORIAL.zip')
assert SOURCE.is_file(),f'Original ZIP not found: {SOURCE}'
LEVELS=('A1','A2','B1','B2','C1','C2')
ALLOWED={'example','exampleKa','examplePhonetic','qaFlags','v167ExampleStatus','v167SentencePronunciation',
 'term','phonetic','phoneticKa','grammarTip','v167HeadwordSource','v167HeadwordStatus','v167IPAScope'}
log=json.loads((ROOT/'data/german/linguistic-edits-v16-7.json').read_text())
assert log['contextualExamplesEdited']==490 and log['referenceCheckedHeadwordCorrections']==7
all_ids=[];sentence_changes=collections.Counter();changed_ids=set();edited_keys=collections.Counter();total_lessons=0
with zipfile.ZipFile(SOURCE) as z:
 def load(relative):
  paths=[name for name in z.namelist() if name.endswith('/'+relative)]
  assert len(paths)==1,(relative,paths)
  return json.loads(z.read(paths[0]))
 for level in LEVELS:
  old=load(f'data/german/{level}.json')
  new=json.loads((ROOT/f'data/german/{level}.json').read_text())
  assert len(old)==len(new) and [w['id'] for w in old]==[w['id'] for w in new]
  for before,after in zip(old,new):
   assert before['level']==after['level'] and before['category']==after['category']
   all_ids.append(after['id'])
   changed={k for k in before.keys()|after.keys() if before.get(k)!=after.get(k)}
   assert changed<=ALLOWED,(after['id'],changed-ALLOWED)
   if changed:
    changed_ids.add(after['id']);edited_keys.update(changed)
   if 'example' in changed:
    assert 'exampleKa' in changed and not after['examplePhonetic'] and after.get('v167ExampleStatus'),after['id']
    sentence_changes[level]+=1
  old_l=load(f'data/german/lessons-{level}.json')
  new_l=json.loads((ROOT/f'data/german/lessons-{level}.json').read_text())
  assert old_l==new_l,f'Lesson mapping changed for {level}'
  total_lessons+=len(new_l)
 for name in ('curriculum-v16.json','curriculum-summary.json','advanced-topics-v15-1.json'):
  assert load('data/german/'+name)==json.loads((ROOT/'data/german'/name).read_text())
 assert len(all_ids)==6938 and len(set(all_ids))==6938
 assert total_lessons==467 and len(changed_ids)==490
 assert dict(sentence_changes)==log['examplesByLevel']
 assert len(log['changes'])==497
 assert load('data/german/manifest.json')['version']=='16.6'
 assert json.loads((ROOT/'data/german/manifest.json').read_text())['version']=='16.7'
 assert 'linguaos-v167-static' in (ROOT/'sw.js').read_text()
print('PASS 6,938 unchanged lexical IDs, 467 unchanged lesson maps, 490 limited bilingual edits, 7 linked headword corrections')
print('Changed fields:',dict(edited_keys))
