#!/usr/bin/env python3
"""Audit V16.3 data without treating heuristics as official linguistic certification."""
from pathlib import Path
import json,csv,re,collections
R=Path(__file__).resolve().parents[1]
D=R/'data/german';DOC=R/'docs'
levels='A1 A2 B1 B2 C1 C2'.split()
legacy=re.compile(r'\bist hier\.|\bsteht hier\.|Was bedeutet das Wort|auf Georgisch\?|Ich möchte das Verb|wird in diesem Text verwendet|Im Text wird|In dem Text wird|Im Unterricht besprechen|wurde im Bericht erwähnt|Der Bericht behandelt|Wir sprechen heute über|Wir lernen heute den Ausdruck|steht vor einem Nomen|^(Das ist |Die Person ist |Die Darstellung wirkt |Ich sage |Der Satz ist hier\.)',re.I)
log=json.loads((D/'linguistic-edits-v16-3.json').read_text())
by_level={};queue=[];total=0;lessons=0
for lv in levels:
 words=json.loads((D/f'{lv}.json').read_text());lesson=json.loads((D/f'lessons-{lv}.json').read_text())
 total+=len(words);lessons+=len(lesson)
 unresolved=[]
 for w in words:
  generic=bool(legacy.search(w.get('example',''))) and w['id'] not in ('de-phr-0088',)
  # Some natural sentences contain a targeted question and are *not* dictionary placeholders.
  if generic and lv in ('A1','A2'):
   unresolved.append(w['id'])
  if lv in ('A1','A2'):
   flags=[]
   if generic:flags.append('pattern_check_human_review')
   if not w.get('examplePhonetic'):flags.append('sentence_text_transcription_missing')
   if w.get('v163ExampleStatus'):flags.append('v163_context_example_native_review_pending')
   if w.get('v163IpaStatus'):flags.append('v163_targeted_ipa_native_review_pending')
   if flags:
    queue.append({'level':lv,'id':w['id'],'term':w['term'],'flags':';'.join(flags),'example':w['example'],'exampleKa':w.get('exampleKa','')})
 by_level[lv]={
  'wordRecords':len(words),'lessons':len(lesson),
  'remainingLegacyPatternMatches':len(unresolved),
  'missingSentencePhonetic':sum(not w.get('examplePhonetic') for w in words),
  'v163ContextEdits':sum(bool(w.get('v163ExampleStatus')) for w in words),
  'v163NominalFormsEdited':sum(bool(w.get('v163IpaStatus')) for w in words),
  'qaGenericExampleFlagLeft':sum('generic_example' in (w.get('qaFlags') or []) for w in words)
 }
summary={
 'version':'16.3','sourceVersion':'16.2','totalWordRecords':total,'totalLessons':lessons,
 'editedBilingualExamples':log['contextualExamplesChanged'],
 'correctedNominalForms':log['nominalFormsCorrected'],
 'remainingA1A2GenericHeuristicMatches':sum(by_level[l]['remainingLegacyPatternMatches'] for l in ('A1','A2')),
 'missingA1A2SentencePhonetics':sum(by_level[l]['missingSentencePhonetic'] for l in ('A1','A2')),
 'byLevel':by_level,
 'qualifications':[
 'The older broad detector matched some natural examples (such as Was bedeutet dieses Zeichen?) and is not used as proof of error. This pass additionally replaces 82 function-word dictionary templates.',
 'All V16.3 examples are human-authored draft material, not independently proofread by a qualified native speaker.',
 'New sentence transcriptions are explicitly blank rather than synthesized or falsely labeled IPA.',
 'Browser speech synthesis uses local voices/OS facilities, so audio quality and availability vary by device.',
 'The level assignment is inherited from the V16.2 corpus; no verified alignment to Goethe A1/A2 official word lists has been asserted.'
 ]
}
(DOC/'V16_3_AUDIT_SUMMARY.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
with (DOC/'V16_3_REVIEW_QUEUE.csv').open('w',encoding='utf-8-sig',newline='') as f:
 wr=csv.DictWriter(f,fieldnames=['level','id','term','flags','example','exampleKa']);wr.writeheader();wr.writerows(queue)
print('V16.3 QA:',json.dumps({'wordRecords':total,'lessons':lessons,'edited':summary['editedBilingualExamples'],'remainingFlags':summary['remainingA1A2GenericHeuristicMatches'],'missingSentenceTranscriptions':summary['missingA1A2SentencePhonetics'],'queueRows':len(queue)},ensure_ascii=False))
for lv,row in by_level.items():print(lv,row)
