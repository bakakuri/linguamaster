#!/usr/bin/env python3
"""V16.4 full data integrity against the exact V16.3 ZIP supplied in the conversation."""
import zipfile,json,sys,collections,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/LinguaOS_V16_3_CONTEXT_PRONUNCIATION.zip')
assert SOURCE.is_file(),f'original V16.3 ZIP required: {SOURCE}'
LV=('A1','A2','B1','B2','C1','C2')
with zipfile.ZipFile(SOURCE) as z:
 base=next(x.split('/')[0] for x in z.namelist() if x.endswith('data/german/A1.json'))
 old=lambda p:json.loads(z.read(base+'/'+p))
 new=lambda p:json.loads((ROOT/p).read_text(encoding='utf8'))
 log=new('data/german/linguistic-edits-v16-4.json')
 assert log['examplesByLevel']=={'A1':136,'A2':18,'B1':75,'B2':89,'C1':74,'C2':77}
 assert log['contextualExampleChanges']==469 and log['nominalArticleCorrections']==4
 assert len(log['changes'])==473
 edits=collections.Counter((x['level'],x['id']) for x in log['changes'] if x['kind']=='contextual_example')
 articles={(x['level'],x['id']) for x in log['changes'] if x['kind']=='noun_article_correction'}
 assert len(edits)==469 and set(edits.values())=={1}
 assert articles=={('A1','de-n-0101'),('A1','de-n-0874'),('B2','de-b2-0156'),('C1','de-c1-0065')}
 total=lessons=0
 for level in LV:
  before=old(f'data/german/{level}.json');after=new(f'data/german/{level}.json')
  assert [x['id'] for x in before]==[x['id'] for x in after],(level,'IDs or order changed')
  assert old(f'data/german/lessons-{level}.json')==new(f'data/german/lessons-{level}.json'),(level,'lesson contents changed')
  total+=len(before);lessons+=len(new(f'data/german/lessons-{level}.json'))
  for a,b in zip(before,after):
   key=(level,a['id']); changed={k for k in set(a)|set(b) if a.get(k)!=b.get(k)}
   assert b['id']==a['id'] and b['level']==a['level'] and b['category']==a['category']
   if key not in edits:assert a==b,(key,'unexpected edit',changed)
   else:
    allowed={'example','exampleKa','examplePhonetic','qaFlags','v164ExampleStatus','v164PronunciationStatus'}
    if key in articles:allowed.update({'term','phonetic','phoneticKa','grammarTip','v164NounArticleStatus'})
    assert changed<=allowed,(key,'unapproved keys',changed-allowed)
    assert b['example']!=a['example'] and b['exampleKa']!=a['exampleKa'],key
    assert b['examplePhonetic']=='',key
    assert b['v164ExampleStatus'] and b['v164PronunciationStatus'],key
    assert 'generic_example' not in (b.get('qaFlags') or []),key
  print('PASS',level,'words',len(before),'lessons',len(new(f'data/german/lessons-{level}.json')),'edits',sum(k[0]==level for k in edits))
 assert total==6938 and lessons==467,(total,lessons)
 assert old('data/german/curriculum-v16.json')==new('data/german/curriculum-v16.json')
 assert new('data/german/manifest.json')['version']=='16.4'
 audit=new('docs/V16_4_AUDIT_SUMMARY.json')
 assert audit['remainingRecognizedTemplates']==2407
 assert audit['contextualExamplesEdited']==469
 assert audit['missingWrittenSentencePhonetics']==4070
 assert 'linguaos-v164-static' in (ROOT/'sw.js').read_text()
 for filename in ['js/core/example-quality-v16-4.js','css/v16-4-editorial.css']:
  assert (ROOT/filename).is_file() and filename in (ROOT/'sw.js').read_text()
 assert 'v16-4-editorial.css' in (ROOT/'index.html').read_text()
 print('PASS overall',total,'records and',lessons,'lesson mappings; only allowlisted edits made')
