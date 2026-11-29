#!/usr/bin/env python3
"""V16.5 curated German/Georgian edits; intended for a pristine V16.4 data tree.
Every changed record has a reversible old/new journal entry; no claimed native QA.
"""
from pathlib import Path
from collections import Counter
import json, re

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data' / 'german'
EDITORIAL = ROOT / 'editorial' / 'v16_5' / 'curated.tsv'
LEVELS = ('B1', 'B2', 'C1', 'C2')
# Independent Duden gender checks, 2026-11-29. Duden word IPA present for 3/4.
CORRECTIONS = {
 ('B2', 'de-b2-0252'): {
   'oldTerm':'die Bildungsweg', 'term':'der Bildungsweg',
   'phonetic':'/deːɐ̯ ˈbɪldʊŋsveːk/', 'phoneticKa':'დეა ბილდუნგსვეკ',
   'grammarTip':'der Bildungsweg (მამრობითი); Akkusativ: den Bildungsweg; Genitiv: des Bildungswegs; Plural: die Bildungswege.',
   'wordIPASource':'https://www.duden.de/rechtschreibung/Bildungsweg'},
 ('C1', 'de-c1-0160'): {
   'oldTerm':'der Konfliktpotenzial', 'term':'das Konfliktpotenzial',
   'phonetic':'', 'phoneticKa':'',
   'grammarTip':'das Konfliktpotenzial (საშუალო სქესი); Akkusativ: das Konfliktpotenzial; Dativ: dem Konfliktpotenzial; Plural: die Konfliktpotenziale.',
   'wordIPASource':None},
 ('C1', 'de-c1-0230'): {
   'oldTerm':'der Schlüsselrolle', 'term':'die Schlüsselrolle',
   'phonetic':'/diː ˈʃlʏsl̩rɔlə/', 'phoneticKa':'დი შლიუსელროლე',
   'grammarTip':'die Schlüsselrolle (მდედრობითი); Akkusativ: die Schlüsselrolle; Dativ: der Schlüsselrolle; Plural: die Schlüsselrollen.',
   'wordIPASource':'https://www.duden.de/rechtschreibung/Schluesselrolle'},
 ('C1', 'de-c1-0242'): {
   'oldTerm':'der Stimmungsbild', 'term':'das Stimmungsbild',
   'phonetic':'/das ˈʃtɪmʊŋsbɪlt/', 'phoneticKa':'დას შტიმუნგსბილტ',
   'grammarTip':'das Stimmungsbild (საშუალო სქესი); Akkusativ: das Stimmungsbild; Dativ: dem Stimmungsbild; Plural: die Stimmungsbilder.',
   'wordIPASource':'https://www.duden.de/rechtschreibung/Stimmungsbild'}
}
source = {}
for level in LEVELS:
    path = DATA / f'{level}.json'
    items = json.loads(path.read_text(encoding='utf-8'))
    source[level] = (path, items, {word['id']:word for word in items})
seen = set()
changes = []
counts = Counter()
for n, line in enumerate(EDITORIAL.read_text(encoding='utf-8').splitlines(), 1):
    if not line.strip() or line.startswith('#'):
        continue
    cols = [v.strip() for v in line.split('|')]
    if len(cols) != 4:
        raise ValueError(f'Line {n}: expected four TSV columns (pipe separated), got {len(cols)}')
    level, suffix, example, example_ka = cols
    if level not in LEVELS or not re.fullmatch(r'\d{4}', suffix):
        raise ValueError(f'Line {n}: level/ID syntax invalid')
    wid = f'de-{level.lower()}-{suffix}'
    if (level, wid) in seen:
        raise ValueError(f'Line {n}: duplicate {wid}')
    seen.add((level, wid))
    word = source[level][2].get(wid)
    if word is None:
        raise ValueError(f'Line {n}: source ID not found: {wid}')
    if not (len(example)>24 and len(example_ka)>15 and re.search('[ა-ჰ]',example_ka) and example.endswith(('.','!','?'))):
        raise ValueError(f'Line {n}: incomplete sentence or translation {wid}')
    if re.search(r'[ა-ჰ]', example) or re.search(r'[A-Za-zÄÖÜäöüß]', example_ka) and level!='C2':
        # Georgian translations sometimes contain a borrowed German term in quotes;
        # allow that, but all actual sample entries for B1-C1 use only Georgian script.
        raise ValueError(f'Line {n}: wrong script in a sentence for {wid}')
    if not word.get('example') or word.get('example')==example or word.get('exampleKa')==example_ka:
        raise ValueError(f'Line {n}: example did not change in both languages: {wid}')
    old = {k:word.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v165ExampleStatus')}
    word.update(example=example, exampleKa=example_ka, examplePhonetic='')
    word['qaFlags'] = sorted(set(word.get('qaFlags') or []) - {'generic_example','example_template'} | {'missing_example_phonetic'})
    word['v165ExampleStatus'] = 'contextual_draft_pending_independent_native_review'
    word['v165SentenceIPANote'] = 'No validated written sentence transcript; browser German TTS is available.'
    changes.append({'level':level,'id':wid,'kind':'bilingual_example','before':old,'after':{k:word[k] for k in ('example','exampleKa','examplePhonetic','qaFlags','v165ExampleStatus')}})
    counts[level] += 1

for (level,wid), patch in CORRECTIONS.items():
    word = source[level][2][wid]
    if word['term'] != patch['oldTerm']:
        raise ValueError(f'Source article changed unexpectedly for {wid}: {word["term"]}')
    old = {k:word.get(k) for k in ('term','phonetic','phoneticKa','grammarTip','qaFlags')}
    word.update({k:patch[k] for k in ('term','phonetic','phoneticKa','grammarTip')})
    word['v165NounArticleStatus'] = 'gender_checked_against_Duden'
    word['v165WordIPASource'] = patch['wordIPASource'] or ''
    word['v165WordIPANote'] = ('Duden word transcription; article IPA is standard-form approximation; Georgian reading approximate.' if patch['wordIPASource'] else 'IPA cleared: incorrect article and full compound pronunciation not independently confirmed.')
    changes.append({'level':level,'id':wid,'kind':'noun_gender_article','reference':patch['wordIPASource'] or 'https://www.duden.de/rechtschreibung/Konfliktpotenzial',
       'before':old, 'after':{k:word.get(k) for k in ('term','phonetic','phoneticKa','grammarTip')}})

for level,(path, words,_) in source.items():
    path.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

log={'version':'16.5','basedOn':'16.4', 'status':'editorial drafts pending independent language review',
     'bilingualExamplesEdited':sum(counts.values()), 'examplesByLevel':dict(counts),
     'verifiedNounGenders':len(CORRECTIONS), 'phoneticPolicy':'Do not fabricate full-sentence IPA; clear old examples; correct word transcription only when the headword Duden IPA is available and mark all article readings as approximations.',
     'source':'User V16.4 archive, reviewed targeted examples; Duden word gender and select headword IPA',
     'changes':changes}
(DATA/'linguistic-edits-v16-5.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
manifest = DATA/'manifest.json'
m = json.loads(manifest.read_text(encoding='utf-8'))
m.update(version='16.5',editorialVersion='16.5',linguisticScope=f'V16.5: {sum(counts.values())} new contextual B1-C2 examples, 4 Duden-sourced article fixes; IPA and remaining examples not fully validated.',
         editorialReview='Examples are editorial drafts, not independently proofread; IPA of 3 corrected headwords checked with Duden; Georgian phonetics approximate.')
manifest.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'V16.5 applied: {sum(counts.values())} examples {dict(counts)}, {len(CORRECTIONS)} noun article corrections; {len(changes)} journal records.')
