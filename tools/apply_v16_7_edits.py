#!/usr/bin/env python3
"""Apply exact per-ID bilingual editorial patches to a PRISTINE LinguaOS V16.6 tree.

Maintains stable word IDs, original level ordering, lesson allocation and SRS links.
Corrections to a noun's article invalidate old article+headword phonetic strings.
This does NOT automatically validate the German examples or generate IPA.
"""
import json
import re
from pathlib import Path
from collections import Counter
from linguistic_patterns_v16 import is_template

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data/german'
CURATED=ROOT/'editorial/v16_7/curated.tsv'
LEVELS=('B1','B2','C1')
words={}
for level in LEVELS:
 path=DATA/f'{level}.json'
 entries=json.loads(path.read_text(encoding='utf-8'))
 words[level]=(path,entries,{item['id']:item for item in entries})

changes=[]
counts=Counter()
seen=set()
for line_no,raw in enumerate(CURATED.read_text(encoding='utf-8').splitlines(),1):
 if not raw.strip() or raw.startswith('#'):
  continue
 fields=raw.split('|')
 if len(fields)!=4:
  raise ValueError(f'{line_no}: four pipe-separated fields needed: {raw}')
 lv,num,example,translation=(s.strip() for s in fields)
 if lv not in words or not re.fullmatch(r'\d{4}',num):
  raise ValueError(f'{line_no}: bad level/ID')
 wid=f'de-{lv.lower()}-{num}'
 if wid in seen:
  raise ValueError(f'{line_no}: duplicate {wid}')
 seen.add(wid)
 word=words[lv][2].get(wid)
 if not word or not is_template(word.get('example','')):
  raise ValueError(f'{line_no}: no source template for {wid}')
 if example==word['example'] or not example.endswith(('.', '?', '!')) or is_template(example):
  raise ValueError(f'{line_no}: no genuine new sentence: {wid}')
 if len(example)<25 or len(translation)<18 or not re.search(r'[ა-ჰ]',translation) or re.search(r'[ა-ჰ]',example):
  raise ValueError(f'{line_no}: invalid bilingual pair: {wid}')
 if word['exampleKa']==translation:
  raise ValueError(f'{line_no}: unchanged Georgian for {wid}')
 old={k:word.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v167ExampleStatus')}
 word.update(example=example,exampleKa=translation,examplePhonetic='',
  qaFlags=sorted((set(word.get('qaFlags') or [])-{'generic_example','example_template'})|{'missing_example_phonetic'}),
  v167ExampleStatus='contextual_editorial_draft_pending_independent_review',
  v167SentencePronunciation='not_verified; device_TTS_only')
 changes.append({'type':'contextual_bilingual_example','level':lv,'id':wid,'before':old,
  'after':{k:word.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v167ExampleStatus','v167SentencePronunciation')}})
 counts[lv]+=1

# Headword forms and genders source-checked separately; not based on the previous
# pronunciation. Every changed term invalidates its previous full term IPA/Ka.
corrected=[
 ('B1','0478','das Auslandsemester','das Auslandssemester',
  'https://www.duden.de/rechtschreibung/Auslandssemester',
  'das Auslandssemester; Genitiv: des Auslandssemesters; Plural: die Auslandssemester.'),
 ('B2','0482','die Unterstützungsbedarf','der Unterstützungsbedarf',
  'https://www.duden.de/rechtschreibung/Bedarf',
  'der Unterstützungsbedarf; Kompositum mit dem Grundwort der Bedarf; Genitiv: des Unterstützungsbedarfs. Genaue Fachverwendung gesondert prüfen.'),
 ('B2','0487','die Verantwortungsbewusstsein','das Verantwortungsbewusstsein',
  'https://www.duden.de/rechtschreibung/Verantwortungsbewusstsein',
  'das Verantwortungsbewusstsein; Genitiv: des Verantwortungsbewusstseins; ohne Plural.'),
 ('B2','0489','die Verbesserungsvorschlag','der Verbesserungsvorschlag',
  'https://www.duden.de/rechtschreibung/Verbesserungsvorschlag',
  'der Verbesserungsvorschlag; Genitiv: des Verbesserungsvorschlags; Plural: die Verbesserungsvorschläge.'),
 ('C1','0271','der Verkaufsargument','das Verkaufsargument',
  'https://www.duden.de/rechtschreibung/Verkaufsargument',
  'das Verkaufsargument; Genitiv: des Verkaufsarguments; Plural: die Verkaufsargumente.'),
 ('C1','0283','der Vorstellungsvermögen','das Vorstellungsvermögen',
  'https://www.duden.de/rechtschreibung/Vorstellungsvermoegen',
  'das Vorstellungsvermögen; Genitiv: des Vorstellungsvermögens; ohne Plural.'),
 ('C1','0290','der Widerspruchsrecht','das Widerspruchsrecht',
  'https://www.verlagdrkovac.de/978-3-8300-0396-0.htm',
  'das Widerspruchsrecht; das Kompositum endet auf das Recht. Fachliche Anwendbarkeit ist kontextabhängig.')
]
for level,short,old_term,new_term,source,tip in corrected:
 wid=f'de-{level.lower()}-{short}'
 word=words[level][2][wid]
 if word['term']!=old_term:
  raise AssertionError(f'{wid}: unexpected original {word["term"]}')
 old={k:word.get(k) for k in ('term','phonetic','phoneticKa','grammarTip','qaFlags','v167HeadwordSource')}
 word.update(term=new_term,phonetic='',phoneticKa='',
  grammarTip=tip+' სიტყვის IPA და ქართული ფონეტიკა ძველი შეცდომის შემდეგ გადამოწმებას ელოდება.',
  qaFlags=sorted(set(word.get('qaFlags') or [])|{'missing_word_ipa','word_phonetic_pending_source_review'}),
  v167HeadwordSource=source,v167HeadwordStatus='verified_spelling_or_gender; pronunciation_not_verified',
  v167IPAScope='unverified_after_lexical_correction')
 changes.append({'type':'reference_checked_headword','level':level,'id':wid,'source':source,
  'before':old,'after':{k:word.get(k) for k in ('term','phonetic','phoneticKa','grammarTip','qaFlags','v167HeadwordSource','v167HeadwordStatus','v167IPAScope')}})

assert dict(counts)=={'B1':330,'B2':79,'C1':81},counts
assert len(corrected)==7
for lv,(path,entries,_) in words.items():
 path.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
log={'version':'16.7','basedOn':'16.6','status':'editorial drafts pending independent native German and Georgian language review',
 'examplesByLevel':dict(counts),'contextualExamplesEdited':sum(counts.values()),
 'referenceCheckedHeadwordCorrections':len(corrected),'wordIdsUnchanged':True,'lessonAssignmentsUnchanged':True,
 'pronunciationPolicy':'Replaced example IPA is cleared; corrected article or spelling invalidates earlier whole-term IPA and Georgian approximation. No IPA fabricated.',
 'sources':[{'id':f'de-{lv.lower()}-{short}','term':new,'url':url} for lv,short,old,new,url,tip in corrected],
 'changes':changes}
(DATA/'linguistic-edits-v16-7.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
manifest=DATA/'manifest.json'
m=json.loads(manifest.read_text(encoding='utf-8'))
m.update(version='16.7',editorialVersion='16.7',linguisticScope='V16.7: 490 contextual bilingual sentences (B1 330, B2 79, C1 81); 7 headword spelling/gender corrections; pronunciation provenance audit.',
 editorialReview='All contextual examples pending native-editor review. Unverified replaced IPA cleared; browser TTS does not validate pronunciation.',
 independentLinguisticValidation=False,officialCefrVerification=False)
manifest.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Applied V16.7:',dict(counts),'example edits;',len(corrected),'sourced headword edits; 490 unique stable word IDs')
