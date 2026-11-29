#!/usr/bin/env python3
"""Compare V16.5 to the *actual* V16.4 ZIP: IDs, levels and lesson word mappings immutable."""
from pathlib import Path
from zipfile import ZipFile
import json,sys,collections
ROOT=Path(__file__).resolve().parents[1]
ZIP=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/LinguaOS_V16_4_LINGUISTIC_REVIEW.zip')
assert ZIP.exists(),f'Need V16.4 source ZIP: {ZIP}'
D=ROOT/'data/german';LV=('A1','A2','B1','B2','C1','C2')
log=json.loads((D/'linguistic-edits-v16-5.json').read_text())
allowed={'example','exampleKa','examplePhonetic','qaFlags','v165ExampleStatus','v165SentenceIPANote',
         'term','phonetic','phoneticKa','grammarTip','v165NounArticleStatus','v165WordIPASource','v165WordIPANote'}
changes=set(); modified=collections.Counter(); currentIDs=[]
with ZipFile(ZIP) as archive:
 def before(filename):
  matches=[p for p in archive.namelist() if p.endswith('/'+filename)]
  assert len(matches)==1,(filename,matches)
  return json.loads(archive.read(matches[0]))
 for lv in LV:
  a=before('data/german/'+lv+'.json');b=json.loads((D/f'{lv}.json').read_text())
  assert len(a)==len(b)
  assert [x['id'] for x in a]==[x['id'] for x in b],f'ids/ordering changed {lv}'
  currentIDs.extend(x['id'] for x in b)
  assert before('data/german/lessons-'+lv+'.json')==json.loads((D/f'lessons-{lv}.json').read_text()),f'lesson changed {lv}'
  for x,y in zip(a,b):
   assert x['level']==y['level'] and x['category']==y['category'],x['id']
   altered={k for k in x.keys()|y.keys() if x.get(k)!=y.get(k)}
   assert altered<=allowed,(lv,x['id'],altered-allowed)
   if altered:
    changes.add((lv,y['id']))
    if 'example' in altered:
     assert y.get('v165ExampleStatus') and y['exampleKa']!=x['exampleKa'] and y['examplePhonetic']==''
     modified[lv]+=1
 assert len(currentIDs)==6938 and len(currentIDs)==len(set(currentIDs))
 assert len(changes)==len({(item['level'],item['id']) for item in log['changes']}) # includes 1 gender-only fix
 assert dict(modified)==log['examplesByLevel']
 assert json.loads((D/'curriculum-v16.json').read_text())==before('data/german/curriculum-v16.json')
assert len(log['changes'])==log['bilingualExamplesEdited']+log['verifiedNounGenders']
assert 'linguaos-v165-static' in (ROOT/'sw.js').read_text()
print('PASS V16.5: 6,938 IDs, 467 lesson maps, 27-module source curriculum, scoped edits and cache')
