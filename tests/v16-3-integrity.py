#!/usr/bin/env python3
"""Reproducible V16.3 data-integrity test against the actual V16.2 source archive.
Run: python tests/v16-3-integrity.py /mnt/data/LinguaOS_V16_2_PRONUNCIATION_EDITORIAL.zip
"""
import sys,json,zipfile,collections
from pathlib import Path
root=Path(__file__).resolve().parents[1]
zpath=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'LinguaOS_V16_2_PRONUNCIATION_EDITORIAL.zip'
assert zpath.exists(),f'Provide original V16.2 ZIP: {zpath}'
levels=('A1','A2','B1','B2','C1','C2')
with zipfile.ZipFile(zpath) as z:
 zr=next(s.split('/')[0] for s in z.namelist() if s.endswith('data/german/A1.json'))
 def old(path):return json.loads(z.read(f'{zr}/{path}'))
 def new(path):return json.loads((root/path).read_text(encoding='utf8'))
 ledger=new('data/german/linguistic-edits-v16-3.json')
 assert ledger['contextualExamplesChanged']==1397
 assert ledger['byLevel']=={'A1':977,'A2':420}
 assert ledger['nominalFormsCorrected']==3
 assert len(ledger['changes'])==1400
 edits=collections.Counter((e['level'],e['id']) for e in ledger['changes'] if e['type']=='contextual_example')
 assert len(edits)==1397 and set(edits.values())=={1}
 forms={(e['level'],e['id']) for e in ledger['changes'] if e['type']=='targeted_nominal_form'}
 assert len(forms)==3
 all_words=all_lessons=0
 for level in levels:
  a=old(f'data/german/{level}.json');b=new(f'data/german/{level}.json')
  assert len(a)==len(b),(level,'number changed')
  assert [x['id'] for x in a]==[x['id'] for x in b],(level,'ids/order changed')
  lessons_old=old(f'data/german/lessons-{level}.json')
  lessons_new=new(f'data/german/lessons-{level}.json')
  assert lessons_old==lessons_new,(level,'lesson content or assignment changed')
  assert [x['number'] for x in lessons_new]==list(range(1,len(lessons_new)+1)),level
  all_lessons+=len(lessons_new);all_words+=len(a)
  for before,after in zip(a,b):
   key=(level,before['id'])
   assert after['level']==before['level'],key
   assert before['category']==after['category'],key
   allowed={'example','exampleKa','examplePhonetic','qaFlags','v163ExampleStatus','v163PronunciationStatus'} if key in edits else set()
   if key in forms:allowed.update({'term','phonetic','phoneticKa','grammarTip','v163IpaStatus'})
   changes={field for field in (set(before)|set(after)) if before.get(field)!=after.get(field)}
   assert changes<=allowed,(key,changes-allowed)
   if key not in edits and key not in forms:assert before==after,key
   if key in edits:
    assert after['example']!=before['example'],key
    assert after['exampleKa'] and after['exampleKa']!=before.get('exampleKa'),key
    assert after['examplePhonetic']=='',key
    assert 'generic_example' not in after.get('qaFlags',[]),key
    assert after.get('v163ExampleStatus'),key
    assert after.get('v163PronunciationStatus'),key
   if key in forms: assert before['term']!=after['term'],key
  print('PASS',level,'words',len(a),'lessons',len(lessons_new),'context edits',sum(1 for k in edits if k[0]==level))
 assert all_words==6938 and all_lessons==467
 assert new('data/german/manifest.json')['version']=='16.3'
 audit=new('docs/V16_3_AUDIT_SUMMARY.json')
 assert audit['totalWordRecords']==6938 and audit['totalLessons']==467
 assert audit['remainingA1A2GenericHeuristicMatches']==0
 assert audit['missingA1A2SentencePhonetics']==1792
 for css_js in ('js/core/pronunciation-v16-3.js','css/v16-3-pronunciation.css'):
  assert (root/css_js).is_file()
  assert css_js in (root/'sw.js').read_text(),(css_js,'not precached')
 assert 'v16-3-pronunciation.css' in (root/'index.html').read_text()
 assert "linguaos-v163-static" in (root/'sw.js').read_text()
 print('PASS total',all_words,'records',all_lessons,'lessons',len(ledger['changes']),'audited edits; compatible with V16.2')
