#!/usr/bin/env python3
"""Strict regressions against original supplied V16.7 ZIP; no hidden changes."""
import json
import sys
import zipfile
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/LinguaOS_V16_7_GERMAN_REVIEW.zip')
assert SOURCE.is_file(), f'Source missing {SOURCE}'
LV=('A1','A2','B1','B2','C1','C2')
ALLOWED={'example','exampleKa','examplePhonetic','qaFlags','v168ExampleStatus','v168SentencePronunciation',
         'translation','v168MeaningSource','v168MeaningStatus',
         'phonetic','phoneticKa','v168IPAScope','v168IPASource','v168PronunciationStatus'}
counts=Counter()
fields=Counter()
with zipfile.ZipFile(SOURCE) as z:
 def old(relative):
  paths=[name for name in z.namelist() if name.endswith('/'+relative)]
  assert len(paths)==1,(relative,len(paths))
  return json.loads(z.read(paths[0]))
 orig_manifest=old('data/german/manifest.json')
 assert orig_manifest['version']=='16.7'
 new_manifest=json.loads((ROOT/'data/german/manifest.json').read_text())
 assert new_manifest['version']=='16.8'
 ids=set();total_lessons=0
 for level in LV:
  old_words=old(f'data/german/{level}.json')
  new_words=json.loads((ROOT/f'data/german/{level}.json').read_text())
  assert len(old_words)==len(new_words)
  assert [w['id'] for w in old_words]==[w['id'] for w in new_words]
  for before,after in zip(old_words,new_words):
   assert (before['term'],before['level'],before['category'],before['partOfSpeech']) == (after['term'],after['level'],after['category'],after['partOfSpeech']),after['id']
   ids.add(after['id']);counts['entries']+=1
   changed={k for k in before.keys()|after.keys() if before.get(k)!=after.get(k)}
   assert changed<=ALLOWED,(after['id'],changed-ALLOWED)
   fields.update(changed)
   if 'example' in changed:
    counts['examples']+=1;counts['examples_'+level]+=1
    assert 'exampleKa' in changed and not after['examplePhonetic']
    assert after.get('v168ExampleStatus') and after['example']!=before['example']
   if 'translation' in changed:
    counts['meanings']+=1
   if 'phonetic' in changed:
    counts['headwordIPA']+=1
   if 'phoneticKa' in changed:
    assert after['phoneticKa']=='',after['id']
  old_lessons=old(f'data/german/lessons-{level}.json')
  new_lessons=json.loads((ROOT/f'data/german/lessons-{level}.json').read_text())
  assert old_lessons==new_lessons,f'{level} lessons changed!'
  total_lessons+=len(new_lessons)
 for name in ('curriculum-v16.json','curriculum-summary.json','advanced-topics-v15-1.json'):
  assert old('data/german/'+name)==json.loads((ROOT/'data/german'/name).read_text()),name
 assert len(ids)==6938 and total_lessons==467
 assert counts['examples']==1100 and counts['examples_B2']==438 and counts['examples_C1']==662,counts
 assert counts['meanings']==3 and counts['headwordIPA']==2,counts
 assert 'linguaos-v168-static' in (ROOT/'sw.js').read_text()
 log=json.loads((ROOT/'data/german/linguistic-edits-v16-8.json').read_text())
 assert len(log['changes'])==1105
 print('PASS V16.8: exact 6,938 IDs, same 467 original lesson maps, 1,100 bilingual contextual examples, 3 meaning fixes, 2 sourced HEADWORD IPA edits')
 print('Modified keys by occurrence:',dict(fields))
