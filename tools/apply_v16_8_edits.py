#!/usr/bin/env python3
"""Apply V16.8 exact-ID editorial drafts to a pristine V16.7 tree.

Every replacement sentence is labeled as an independent-review candidate. IPA is
not generated for sentences. Word IPA is changed only when a dictionary source
explicitly provides the HEADWORD pronunciation (not the article).
"""
import json
import re
from collections import Counter
from pathlib import Path
from linguistic_patterns_v16 import is_template

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data/german'
CURATED = ROOT / 'editorial/v16_8/curated.tsv'
LEVELS = ('B2', 'C1')
manifest_path = DATA / 'manifest.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
assert manifest['version'] == '16.7', f"Requires pristine 16.7; got {manifest['version']}"
words = {}
for level in LEVELS:
    path = DATA / f'{level}.json'
    entries = json.loads(path.read_text(encoding='utf-8'))
    words[level] = (path, entries, {w['id']: w for w in entries})
expected = {w['id'] for lv in LEVELS for w in words[lv][1] if is_template(w.get('example', ''))}
assert len(expected) == 1100, f'Expected 1,100 legacy templates; got {len(expected)}'
changes = []
seen = set()
examples_seen = set()
counts = Counter()
for lineno, line in enumerate(CURATED.read_text(encoding='utf-8').splitlines(), 1):
    if not line.strip() or line.startswith('#'):
        continue
    fields = [s.strip() for s in line.split('|')]
    if len(fields) != 4:
        raise ValueError(f'Line {lineno}: expected LEVEL|####|German|Georgian')
    level, number, sentence, georgian = fields
    if level not in words or not re.fullmatch(r'\d{4}', number):
        raise ValueError(f'Line {lineno}: bad ID: {level}|{number}')
    wid = f'de-{level.lower()}-{number}'
    if wid not in expected or wid in seen:
        raise ValueError(f'Line {lineno}: unexpected or duplicate {wid}')
    if sentence in examples_seen:
        raise ValueError(f'Line {lineno}: repeated German sentence: {wid}')
    if len(sentence) < 24 or sentence[-1] not in '.?!' or is_template(sentence):
        raise ValueError(f'Line {lineno}: bad German example: {wid} {sentence}')
    if len(georgian) < 15 or not re.search(r'[ა-ჰ]', georgian):
        raise ValueError(f'Line {lineno}: missing Georgian translation: {wid}')
    if re.search(r'[ა-ჰ]', sentence) or re.search(r'[äöüßÄÖÜ]', georgian):
        raise ValueError(f'Line {lineno}: mixed scripts: {wid}')
    w = words[level][2][wid]
    old = {k:w.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v168ExampleStatus')}
    if sentence == w['example'] or georgian == w['exampleKa']:
        raise ValueError(f'Line {lineno}: no bilingual change: {wid}')
    w.update(
        example=sentence,
        exampleKa=georgian,
        examplePhonetic='',
        qaFlags=sorted((set(w.get('qaFlags') or []) - {'generic_example','example_template'}) | {'missing_example_phonetic'}),
        v168ExampleStatus='individual_contextual_draft_pending_independent_German_and_Georgian_review',
        v168SentencePronunciation='unverified_new_sentence; browser_TTS_only',
    )
    changes.append({'type':'bilingual_context_sentence','level':level,'id':wid,'before':old,
                    'after':{k:w.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v168ExampleStatus','v168SentencePronunciation')}})
    seen.add(wid)
    examples_seen.add(sentence)
    counts[level] += 1
assert seen == expected, f'Missing IDs: {sorted(expected-seen)[:8]}'
assert dict(counts) == {'B2':438, 'C1':662}, counts

translation_corrections = [
  ('C1','1411','gutgläubig','კეთილსინდისიერად მორწმუნე','მიმნდობი, გულუბრყვილო',
   'https://www.duden.de/rechtschreibung/gutglaeubig',
   'დარწმუნებული ადამიანის სიტყვაზე, ადვილად მიმნდობი; რელიგიურ მორწმუნეობას არ გულისხმობს.'),
  ('C1','0609','die Sachlichkeit','ობიექტური','ობიექტურობა, მიუკერძოებლობა',
   'https://www.duden.de/rechtschreibung/Sachlichkeit',
   'არსებითი სახელი: ფაქტებზე დაფუძნებული, მიუკერძოებელი დამოკიდებულება.'),
  ('C1','0840','das Reizthema','სადავო','მკვეთრი დაპირისპირების გამომწვევი თემა',
   'https://www.duden.de/rechtschreibung/Reizthema',
   'არსებითი სახელი: მწვავე, ემოციურ კამათს გამომწვევი თემა.'),
]
for level,number,term,old_translation,new_translation,url,note in translation_corrections:
    wid=f'de-{level.lower()}-{number}'
    w=words[level][2][wid]
    assert (w['term'],w['translation']) == (term,old_translation), (wid,w['term'],w['translation'])
    w['translation']=new_translation
    w['v168MeaningSource']=url
    w['v168MeaningStatus']='headword_meaning_checked; contextual_examples_pending_editor_review'
    changes.append({'type':'reference_checked_headword_meaning','id':wid,'level':level,
      'before':{'translation':old_translation}, 'after':{'translation':new_translation},'source':url,'note':note})

# The Duden citations below cover isolated HEADWORD IPA only, not an entire
# noun phrase with German article, and not a Georgian phonetic transcription.
ipa_corrections=[
 ('C1','1411','gutgläubig','/ˈɡuːtɡlɔɪ̯bɪç/','https://www.duden.de/rechtschreibung/gutglaeubig'),
 ('C1','0840','das Reizthema','/ˈraɪ̯tsteːma/','https://www.duden.de/rechtschreibung/Reizthema'),
]
for level,number,term,ipa,url in ipa_corrections:
    wid=f'de-{level.lower()}-{number}'
    w=words[level][2][wid]
    assert w['term']==term
    old={k:w.get(k) for k in ('phonetic','phoneticKa','qaFlags')}
    w.update(phonetic=ipa,phoneticKa='',
       v168IPAScope='headword_only_verified',
       v168IPASource=url,
       v168PronunciationStatus='headword_IPA_checked_against_dictionary; Georgian_transcription_pending',
       qaFlags=sorted(set(w.get('qaFlags') or []) | {'word_georgian_reading_pending_review'}))
    changes.append({'type':'dictionary_headword_IPA_only','id':wid,'level':level,
       'before':old,'after':{k:w.get(k) for k in ('phonetic','phoneticKa','qaFlags','v168IPAScope','v168IPASource','v168PronunciationStatus')},'source':url})

for level,(path,entries,_) in words.items():
    path.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
manifest.update(version='16.8',editorialVersion='16.8',
    linguisticScope='V16.8: 1,100 B2/C1 contextual example replacements, 3 dictionary-checked Georgian meanings and 2 HEADWORD-only IPA corrections.',
    editorialReview='Heuristic template count zero; revised examples are editorial drafts and NOT independently checked by native bilingual reviewers. Sentence IPA absent where changed. CEFR source not official.',
    independentLinguisticValidation=False,officialCefrVerification=False)
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
log={'version':'16.8','basedOn':'16.7','status':'example drafts awaiting independent professional native German and Georgian review',
     'examplesByLevel':dict(counts),'contextualExamplesEdited':len(seen),
     'dictionaryCheckedMeaningEdits':len(translation_corrections),
     'dictionaryHeadwordIPACorrections':len(ipa_corrections),
     'wordIdsUnchanged':True,'lessonAssignmentsUnchanged':True,
     'policy':'Replaced sentence IPA cleared; no sentence IPA or Georgian pronunciation invented. Duden headword IPA excludes articles. All other preexisting IPA remains unverified.',
     'sources':[],
     'changes':changes}
log['sources']=[{'id':f'de-{lv.lower()}-{num}','url':url} for lv,num,_,_,_,url,_ in translation_corrections]
(DATA/'linguistic-edits-v16-8.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Applied V16.8:',dict(counts),'examples;',len(translation_corrections),'meaning fixes;',len(ipa_corrections),'Duden headword IPA updates')
