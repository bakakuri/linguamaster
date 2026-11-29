#!/usr/bin/env python3
"""Read-only V16.7 language-audit heuristics and provenance reports.
Produces candidate queues, not linguistic certification or proof of error.
"""
from pathlib import Path
from collections import Counter
import json,csv,re
from linguistic_patterns_v16 import is_template
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data/german';DOCS=ROOT/'docs';DOCS.mkdir(parents=True,exist_ok=True)
LV=('A1','A2','B1','B2','C1','C2')
log=json.loads((DATA/'linguistic-edits-v16-7.json').read_text())
counts=Counter();remaining=[];phonetic=[];ipa_review=[];summary={};ids=set();total_lessons=0
for level in LV:
 words=json.loads((DATA/(level+'.json')).read_text())
 lessons=json.loads((DATA/('lessons-'+level+'.json')).read_text())
 local=Counter();word_set=set()
 for w in words:
  assert w['id'] not in ids,('duplicate',w['id'])
  ids.add(w['id']);word_set.add(w['id']);local['words']+=1
  if is_template(w.get('example','')):
   local['templatesRemaining']+=1
   remaining.append({k:w.get(k,'') for k in ('id','term','translation','partOfSpeech','example','exampleKa')}|{'level':level,'issue':'recognized_legacy_template'})
  if w.get('v167ExampleStatus'):
   local['v167EditedExamples']+=1
   assert w.get('example') and w.get('exampleKa') and not is_template(w['example'])
   assert not w.get('examplePhonetic'),w['id']
  if not w.get('examplePhonetic'):
   local['missingSentenceWrittenPronunciation']+=1
  if not w.get('phonetic'):
   local['missingWordIPA']+=1
  if not w.get('phoneticKa'):
   local['missingWordGeorgianReading']+=1
  if not w.get('phonetic') or not w.get('phoneticKa'):
   phonetic.append({'level':level,'id':w['id'],'term':w['term'],'wordIPA':w.get('phonetic',''),
     'georgianReading':w.get('phoneticKa',''),'IPAStatus':'missing' if not w.get('phonetic') else 'present_unverified',
     'GeorgianReadingStatus':'missing' if not w.get('phoneticKa') else 'present_approximate_unverified',
     'reviewType':'lexical_correction' if w.get('v167HeadwordSource') else 'missing_or_partial_pronunciation'})
  ipa=w.get('phonetic','')
  if 'ɾ' in ipa:
   local['tapRVariantCandidatesNotErrors']+=1
  if ipa and (not ipa.startswith('/') or not ipa.endswith('/')):
   local['delimiterReviewCandidates']+=1
  if w.get('v167HeadwordSource'):
   local['sourcedHeadwordCorrections']+=1
   assert not ipa and not w.get('phoneticKa'),w['id']
  if 'ɾ' in ipa or (ipa and (not ipa.startswith('/') or not ipa.endswith('/'))):
   ipa_review.append({'level':level,'id':w['id'],'term':w['term'],'ipa':ipa,
      'reason':'[ɾ] is a possible German /r/ variant; NOT automatically an error' if 'ɾ' in ipa else 'IPA delimiter format review'})
 used=[wid for les in lessons for wid in les['wordIds']]
 assert len(used)==len(set(used))==len(words) and set(used)==word_set,(level,'lesson allocation')
 local['lessons']=len(lessons)
 total_lessons+=len(lessons)
 summary[level]=dict(local)
counts.update({'entries':len(ids),'lessons':total_lessons,'edited':sum(a.get('v167EditedExamples',0) for a in summary.values()),
 'remaining':len(remaining),'missingSentencePronunciation':sum(a.get('missingSentenceWrittenPronunciation',0) for a in summary.values()),
 'missingWordIPA':sum(a.get('missingWordIPA',0) for a in summary.values()),
 'missingWordGeorgianReading':sum(a.get('missingWordGeorgianReading',0) for a in summary.values()),
 'rTapCandidatesNotErrors':len([a for a in ipa_review if 'ɾ' in a['ipa']])})
assert counts['entries']==6938 and counts['lessons']==467
assert counts['edited']==log['contextualExamplesEdited']==490
assert counts['remaining']==1100,(counts,summary)
assert summary['B1'].get('templatesRemaining',0)==0
assert summary['C2'].get('templatesRemaining',0)==0
assert sum(a.get('sourcedHeadwordCorrections',0) for a in summary.values())==7

def csv_write(name,rows,fields):
 with (DOCS/name).open('w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
csv_write('V16_7_REMAINING_TEMPLATES.csv',remaining,['level','id','term','translation','partOfSpeech','example','exampleKa','issue'])
csv_write('V16_7_PRONUNCIATION_GAPS.csv',phonetic,['level','id','term','wordIPA','georgianReading','IPAStatus','GeorgianReadingStatus','reviewType'])
csv_write('V16_7_IPA_VARIANT_QUEUE.csv',ipa_review,['level','id','term','ipa','reason'])
result={'version':'16.7','previousVersion':'16.6','counts':dict(counts),'byLevel':summary,
 'status':'heuristic audit, not independent native-language validation',
 'notes':['Known regex patterns only: there can be other weak sentences and grammar errors.',
 'Georgian script readings are approximations and can be wrong; written IPA is not automatically verified.',
 'The [ɾ] sound in German is an acceptable /r/ variant and its presence is NOT by itself a fault.',
 'Prior-to-edit phonetic strings for corrected nouns were cleared; source words need lexicographer validation.',
 'New contexts need review by German and Georgian native editors. TTS is device-dependent and synthetic.',
 'Original CEFR assignments are not officially verified. Live Supabase and browser E2E are not covered.']}
(DOCS/'V16_7_AUDIT_SUMMARY.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['counts'],ensure_ascii=False,indent=2))
print('Remaining by level:',{k:v.get('templatesRemaining',0) for k,v in summary.items()})
