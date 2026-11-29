#!/usr/bin/env python3
"""V16.2 focused A1/A2 QA backlog; source-only heuristics, not certified linguistic judgment."""
from pathlib import Path
import csv,json,re,collections
R=Path(__file__).resolve().parents[1]
D=R/'data/german';DOC=R/'docs'
pat=re.compile(r'\bist hier\.|\bsteht hier\.|Was bedeutet|auf Georgisch\?|Ich möchte das Verb|wird in diesem Text verwendet|Im Text wird|In dem Text wird|Im Unterricht besprechen|wurde im Bericht erwähnt|Der Bericht behandelt|Wir sprechen heute über|Wir lernen heute den Ausdruck|steht vor einem Nomen|^(Das ist |Die Person ist |Die Darstellung wirkt |Ich sage |Der Satz ist hier\.)',re.I)
ledger=json.loads((D/'linguistic-edits-v16-2.json').read_text())
rows=[];by_level={};total=0
for level in ['A1','A2','B1','B2','C1','C2']:
 words=json.loads((D/f'{level}.json').read_text());total+=len(words)
 counts=collections.Counter()
 for w in words:
  issues=[]
  if pat.search(w.get('example','')):issues.append('remaining_generic_example')
  if not w.get('examplePhonetic'):issues.append('missing_sentence_text_transcription')
  if w.get('v162ExampleStatus'):issues.append('v162_editorial_native_review_pending')
  if w.get('v162IpaStatus'):issues.append('v162_ipa_native_review_pending')
  for issue in issues:counts[issue]+=1
  if level in ('A1','A2'):
   for issue in issues:
    rows.append({'level':level,'id':w['id'],'term':w['term'],'issue':issue,'example':w['example'],'status':'review_required_not_proven_error'})
 by_level[level]={'entries':len(words),**counts}
summary={'version':'16.2','scope':'A1/A2 targeted editorial QA. Counts are heuristic review flags, not verified linguistic mistakes.','totalWords':total,'totalLessons':467,'edits':{'contextualExamples':ledger['editedContextExamples'],'ipaSelectedRecords':ledger['ipaRecordsChanged']},'byLevel':by_level,'remainingA1A2GenericExamples':sum(by_level[l].get('remaining_generic_example',0) for l in ('A1','A2')),'missingA1A2SentenceTranscriptions':sum(by_level[l].get('missing_sentence_text_transcription',0) for l in ('A1','A2')),'disclaimer':'Browser speech synthesis is device-dependent; no native-speaker or Goethe-certified verification. CEFR levels and lesson assignments not changed.'}
(DOC/'V16_2_QA_SUMMARY.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
with (DOC/'V16_2_A1_A2_REVIEW_QUEUE.csv').open('w',encoding='utf-8-sig',newline='') as f:
 writer=csv.DictWriter(f,fieldnames=['level','id','term','issue','example','status']);writer.writeheader();writer.writerows(rows)
print(json.dumps({k:v for k,v in summary.items() if k!='byLevel'},ensure_ascii=False,indent=2))
for level,record in by_level.items(): print(level,record)
