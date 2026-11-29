#!/usr/bin/env python3
"""Second, strictly id-targeted V16.3 editorial pass for A1 function words.
Requires the first apply_v16_3_edits.py pass; fails closed if target changed.
"""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
tsv=R/'docs/A1_SUPPLEMENT_FUNCTION_WORDS.tsv'; a_path=R/'data/german/A1.json'; log_path=R/'data/german/linguistic-edits-v16-3.json'
a=json.loads(a_path.read_text(encoding='utf-8')); log=json.loads(log_path.read_text(encoding='utf-8'))
idx={w['id']:w for w in a}; seen=set(); edits=[]; phonetic_cleared=0
for no,row in enumerate(tsv.read_text(encoding='utf-8').splitlines(),1):
 if not row.strip(): continue
 fields=row.split('|')
 assert len(fields)==3,(no,row)
 key,de,ka=fields
 assert key not in seen and key in idx, key
 seen.add(key); w=idx[key]
 assert w['level']=='A1',key
 old={k:w.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags')}
 assert not w.get('v163ExampleStatus'), ('Already edited',key)
 assert de.strip() and ka.strip() and de!=old['example'],key
 if old.get('examplePhonetic'):phonetic_cleared+=1
 w['example']=de
 w['exampleKa']=ka
 w['examplePhonetic']=''
 w['v163ExampleStatus']='contextual_bilingual_editorial_example_independent_native_review_pending'
 w['v163PronunciationStatus']='sentence_text_transcription_unverified_tts_device_dependent'
 flags=[f for f in w.get('qaFlags',[]) if f not in ('generic_example','missing_example_phonetic')]
 w['qaFlags']=flags+['missing_example_phonetic']
 after={k:w.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v163ExampleStatus','v163PronunciationStatus')}
 edits.append(dict(type='contextual_example',level='A1',id=key,termAtEdit=w['term'],sourceFile=tsv.name,sourceLine=no,before=old,after=after))
assert len(edits)==82,len(edits)
log['changes'].extend(edits)
log['contextualExamplesChanged']+=len(edits)
log['byLevel']['A1']+=len(edits)
log['oldExampleTranscriptionsClearedByLevel']['A1']+=phonetic_cleared
log['editorialPolicy']=f"{log['contextualExamplesChanged']} individually written German + Georgian example contexts; not official Goethe certification or independent native-speaker proofing. Replaced sentences do not retain stale phonetic transcriptions."
assert log['contextualExamplesChanged']==1397
assert len(log['changes'])==1400
assert len(a)==2133
# patch one clearly inverted Georgian assistant-facing translation from the supplement
w=idx['de-pro-0030']
assert w['example']=='Kann ich Ihnen bitte helfen?'
w['exampleKa']='შემიძლია დაგეხმაროთ?'
for ed in edits:
 if ed['id']=='de-pro-0030':ed['after']['exampleKa']=w['exampleKa'];break
else: raise AssertionError('Missing correction')
a_path.write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
log_path.write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('PASS supplementary',len(edits),'A1 only; cleared',phonetic_cleared,'obsolete transcriptions; ledger',len(log['changes']))
