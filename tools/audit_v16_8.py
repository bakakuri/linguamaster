#!/usr/bin/env python3
"""Conservative V16.8 data-audit: flags are review candidates, not certified errors."""
import csv
import json
from collections import Counter
from pathlib import Path
from linguistic_patterns_v16 import is_template
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data/german'
DOCS=ROOT/'docs'
DOCS.mkdir(exist_ok=True)
LEVELS=('A1','A2','B1','B2','C1','C2')
log=json.loads((DATA/'linguistic-edits-v16-8.json').read_text(encoding='utf8'))
summary={}
seen=set()
all_entries=[]
lessons_total=0
reviews=[]
phonetics=[]
template_rows=[]
for lv in LEVELS:
 entries=json.loads((DATA/f'{lv}.json').read_text(encoding='utf8'))
 lessons=json.loads((DATA/f'lessons-{lv}.json').read_text(encoding='utf8'))
 c=Counter()
 for w in entries:
  assert w['id'] not in seen,('duplicate id',w['id'])
  seen.add(w['id']);all_entries.append(w)
  c['words']+=1
  if is_template(w.get('example','')):
   c['recognizedTemplates']+=1
   template_rows.append({'level':lv,'id':w['id'],'term':w['term'],'example':w.get('example','')})
  if not w.get('examplePhonetic'):
   c['missingWrittenSentencePronunciation']+=1
  if not w.get('phonetic'):
   c['missingWordIPA']+=1
  if not w.get('phoneticKa'):
   c['missingWordGeorgianApproximation']+=1
  if 'ɾ' in (w.get('phonetic') or ''):
   c['ipaTapRVariantNotNecessarilyError']+=1
  if w.get('v168ExampleStatus'):
   c['v168ExampleDrafts']+=1
   assert w['example'] and w['exampleKa'] and not is_template(w['example']) and not w.get('examplePhonetic')
   reviews.append({'level':lv,'id':w['id'],'term':w['term'],'example':w['example'],
    'exampleKa':w['exampleKa'],'status':'independent bilingual German and Georgian editorial review pending'})
  if not (w.get('phonetic') and w.get('phoneticKa') and w.get('examplePhonetic')):
   phonetics.append({'level':lv,'id':w['id'],'term':w['term'],
    'wordIPA':w.get('phonetic',''),'wordGeorgianReading':w.get('phoneticKa',''),
    'sentencePhonetic':w.get('examplePhonetic',''),
    'headwordIPAStatus':'dictionary_checked_headword_only' if w.get('v168IPAScope') else 'legacy_unverified_or_missing'})
 used=[wid for lesson in lessons for wid in lesson['wordIds']]
 assert len(entries)==len(used)==len(set(used))
 assert set(used)==set(w['id'] for w in entries)
 assert [l['number'] for l in lessons]==list(range(1,len(lessons)+1))
 c['lessons']=len(lessons)
 lessons_total+=len(lessons)
 summary[lv]=dict(c)
assert len(seen)==6938 and lessons_total==467,(len(seen),lessons_total)
assert sum(x.get('recognizedTemplates',0) for x in summary.values())==0,summary
assert summary['B2']['v168ExampleDrafts']==438 and summary['C1']['v168ExampleDrafts']==662
assert len(reviews)==1100==log['contextualExamplesEdited']
assert len(log['changes'])==1105

def write_csv(path,rows,fields):
 with (DOCS/path).open('w',encoding='utf-8-sig',newline='') as file:
  writer=csv.DictWriter(file,fieldnames=fields);writer.writeheader();writer.writerows(rows)
write_csv('V16_8_BILINGUAL_REVIEW_QUEUE.csv',reviews,['level','id','term','example','exampleKa','status'])
write_csv('V16_8_PRONUNCIATION_REVIEW_QUEUE.csv',phonetics,['level','id','term','wordIPA','wordGeorgianReading','sentencePhonetic','headwordIPAStatus'])
write_csv('V16_8_RECOGNIZED_TEMPLATES.csv',template_rows,['level','id','term','example'])
counts={'totalWords':len(seen),'totalLessons':lessons_total,
 'newBilingualContextDrafts':len(reviews),
 'remainingRegexRecognizedTemplates':len(template_rows),
 'missingWrittenSentencePronunciation':sum(not w.get('examplePhonetic') for w in all_entries),
 'missingWordIPA':sum(not w.get('phonetic') for w in all_entries),
 'missingWordGeorgianApproximation':sum(not w.get('phoneticKa') for w in all_entries),
 'ipaTapRVariantNotNecessarilyError':sum('ɾ' in (w.get('phonetic') or '') for w in all_entries),
 'pronunciationCandidates':len(phonetics)}
report={'version':'16.8','fromVersion':'16.7','counts':counts,'byLevel':summary,
 'auditType':'regex pattern coverage and data integrity, NOT independent German/Georgian human editing or official CEFR certification',
 'caveats':[
 'Zero recognized patterns does not prove grammar, semantic alignment, accurate Georgian translation, or representative CEFR level.',
 'All 1,100 examples are individually drafted and await qualified independent bilingual proofreading.',
 'Replaced example phonetic strings cleared; browser TTS is synthetic and browser/device-dependent.',
 'Only 2 headword IPA readings were checked against dictionary sources, NOT their German articles or Georgian phonetic spellings.',
 'German [ɾ] is a valid /r/ variant in some pronunciations and is not automatically a pronunciation mistake.',
 'No live Supabase, actual Android, Vercel production or real-browser E2E tests are covered by this audit.'
 ]}
(DOCS/'V16_8_AUDIT_SUMMARY.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(counts,ensure_ascii=False,indent=2))
print('By level:',{lv:{'words':x['words'],'v168Drafts':x.get('v168ExampleDrafts',0),'legacyTemplates':x.get('recognizedTemplates',0)} for lv,x in summary.items()})
