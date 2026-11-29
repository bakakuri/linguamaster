#!/usr/bin/env python3
"""Deterministic V16.6 structural / review-queue audit (not a native German grammar certification)."""
from collections import Counter
from pathlib import Path
import csv,json,re,sys
from linguistic_patterns_v16 import is_template

ROOT=Path(__file__).resolve().parents[1]; DATA=ROOT/'data/german';DOCS=ROOT/'docs';DOCS.mkdir(exist_ok=True)
LEVELS=('A1','A2','B1','B2','C1','C2')
EXPECT={'A1':0,'A2':0,'B1':330,'B2':517,'C1':743,'C2':0}
log=json.loads((DATA/'linguistic-edits-v16-6.json').read_text(encoding='utf-8'))
queue=[];ipa=[];summary={};ids=set();total_lessons=0;missing_sentence=0;candidate_r=0;total_edits=0
for lv in LEVELS:
 entries=json.loads((DATA/f'{lv}.json').read_text(encoding='utf-8'))
 lessons=json.loads((DATA/f'lessons-{lv}.json').read_text(encoding='utf-8'))
 seen=set();flags=Counter();total_lessons+=len(lessons)
 for e in entries:
  wid=e['id'];assert wid not in ids,(lv,wid);ids.add(wid);seen.add(wid)
  if is_template(e.get('example','')):
   flags['remainingTemplates']+=1
   queue.append({'level':lv,'id':wid,'term':e.get('term',''),'translation':e.get('translation',''),
        'partOfSpeech':e.get('partOfSpeech',''),'reason':'recognized_legacy_template',
        'example':e.get('example',''),'exampleKa':e.get('exampleKa','')})
  if e.get('v166ExampleStatus'):
   flags['v166Drafts']+=1;total_edits+=1
   assert not is_template(e['example']),wid
   assert e['exampleKa'] and not e.get('examplePhonetic'),wid
  if not e.get('examplePhonetic'):
   flags['noWrittenSentencePronunciation']+=1;missing_sentence+=1
  if 'ɾ' in e.get('phonetic',''):
   flags['rTapVariantCandidates']+=1;candidate_r+=1
  if not e.get('phonetic'):flags['missingWordIPA']+=1
  if e.get('phonetic') and (not e['phonetic'].startswith('/') or not e['phonetic'].endswith('/')):
   flags['malformedIPADelimiter']+=1
  if e.get('v166DictionarySource'):
   flags['lexicalCorrections']+=1
  if e.get('v166IPAScope')=='headword_only_no_article':
   assert e['phonetic'] and e['v166DictionarySource']
  if e.get('phonetic') and ('ɾ' in e['phonetic'] or not e['phonetic'].startswith('/') or not e['phonetic'].endswith('/')):
   ipa.append({'level':lv,'id':wid,'term':e['term'],'ipa':e['phonetic'],
     'flag':'r_variant_not_automatic_error' if 'ɾ' in e['phonetic'] else 'ipa_delimiter_to_review'})
 used=[]
 for lesson in lessons:
  used.extend(lesson['wordIds'])
 assert len(used)==len(set(used))==len(entries) and set(used)==seen,(lv,'lesson mapping')
 assert flags['remainingTemplates']==EXPECT[lv],(lv,flags['remainingTemplates'],EXPECT[lv])
 summary[lv]={'words':len(entries),'lessons':len(lessons),**flags}
assert len(ids)==6938 and total_lessons==467
assert total_edits==514 and sum(x.get('v166Drafts',0) for x in summary.values())==log['bilingualExamplesEdited']
assert sum(x.get('lexicalCorrections',0) for x in summary.values())==3
assert sum(x.get('remainingTemplates',0) for x in summary.values())==1590
assert sum(x.get('rTapVariantCandidates',0) for x in summary.values())==candidate_r

for name,rows,cols in [
 ('V16_6_REMAINING_TEMPLATES.csv',queue,['level','id','term','translation','partOfSpeech','reason','example','exampleKa']),
 ('V16_6_IPA_VARIANT_QUEUE.csv',ipa,['level','id','term','ipa','flag'])]:
 with (DOCS/name).open('w',newline='',encoding='utf-8-sig') as f:
  writer=csv.DictWriter(f,fieldnames=cols);writer.writeheader();writer.writerows(rows)
out={'version':'16.6','sourceVersion':'16.5','totalWordEntries':len(ids),'lessons':total_lessons,
 'bilingualExampleEdits':total_edits,'dictionaryEdits':3,'templatesRemaining':len(queue),
 'missingWrittenSentencePronunciation':missing_sentence,'rTapVariantCandidatesNotErrors':candidate_r,
 'wordLevel':summary,'limitations':[
  'Recognized legacy patterns are not equivalent to all low-quality content; the filter has false negatives.',
  'New bilingual sentences are editorial drafts and have not been independently validated by native-level reviewers.',
  'Text written-pronunciation absence does not imply absence of browser TTS.',
  'A tap-r variant [ɾ] is not automatically a German pronunciation error.',
  'Headword-only dictionary IPA does not include the German article.',
  'No authoritative external review of all 6,938 CEFR allocations, word IPA or all sentences has been performed.',
  'Browser and Android E2E plus live Supabase verification must be done separately.'
 ]}
(DOCS/'V16_6_AUDIT_SUMMARY.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:out[k] for k in ('totalWordEntries','lessons','bilingualExampleEdits','dictionaryEdits','templatesRemaining','missingWrittenSentencePronunciation','rTapVariantCandidatesNotErrors')},ensure_ascii=False,indent=2))
print('Remaining templates by level:',{lv:summary[lv].get('remainingTemplates',0) for lv in LEVELS})
