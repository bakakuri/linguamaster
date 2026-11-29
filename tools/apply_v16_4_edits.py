#!/usr/bin/env python3
"""Apply explicitly curated Georgian/German example pairs to the V16.3 corpus.
No machine-generated phonetic transcription is injected. Run only on a fresh V16.3 data tree.
"""
import json
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'editorial/v16_4'
DATA=ROOT/'data/german'
LEVELS=('A1','A2','B1','B2','C1','C2')
CORRECTIONS={
 ('A1','de-n-0101'):{'term':'das Benzin','phonetic':'/das bɛntsˈiːn/','phoneticKa':'დას ბენცინ', 'grammarTip':'das Benzin — საშუალო სქესის არსებითი სახელი. Akkusativ: das Benzin; Dativ: dem Benzin. ნივთიერების მნიშვნელობით ჩვეულებრივ არ გამოიყენება მრავლობითში.'},
 ('A1','de-n-0874'):{'term':'das Tennis','phonetic':'/das tˈɛnɪs/','phoneticKa':'დას ტენის', 'grammarTip':'das Tennis — საშუალო სქესის არსებითი სახელი. Akkusativ: das Tennis; Dativ: dem Tennis. სპორტის სახელწოდებას ჩვეულებრივ არ აქვს მრავლობითი.'},
 ('B2','de-b2-0156'):{'term':'das Versuchskaninchen','phonetic':'/das fɛɾzˈuːxskanˌɪnçən/','phoneticKa':'დას ფერზუხსკანინხენ','grammarTip':'das Versuchskaninchen — საშუალო სქესის არსებითი სახელი. Akkusativ: das Versuchskaninchen; მრავლობითი: die Versuchskaninchen.'},
 ('C1','de-c1-0065'):{'term':'das Druckmittel','phonetic':'/das dɾˈʊkmɪtəl/','phoneticKa':'დას დრუკმიტელ','grammarTip':'das Druckmittel — საშუალო სქესის არსებითი სახელი. Akkusativ: das Druckmittel; მრავლობითი: die Druckmittel.'}
}
# The article is amended in the legacy approximate transcript, not a full independent IPA review.
changes=[]; counts=Counter(); seen=set(); word_updates={}
for level in LEVELS:
 data_file=DATA/f'{level}.json'
 words=json.loads(data_file.read_text(encoding='utf-8'))
 byid={x['id']:x for x in words}
 for lineno,raw in enumerate((SRC/f'{level}.tsv').read_text(encoding='utf-8').splitlines(),1):
  if not raw or raw.startswith('#'):continue
  values=raw.split('|')
  if len(values)!=4:raise ValueError(f'{level}:{lineno} must contain 4 columns')
  wid,expected_term,example,example_ka=(v.strip() for v in values)
  key=(level,wid)
  if key in seen: raise ValueError(f'duplicate id: {key}')
  seen.add(key)
  if wid not in byid:raise ValueError(f'unknown ID {key}')
  word=byid[wid]
  if word['term']!=expected_term and CORRECTIONS.get(key,{}).get('term')!=expected_term:
   raise ValueError(f'{key} wrong term: source={word["term"]}, TSV={expected_term}')
  if not (len(example)>15 and len(example_ka)>12 and any(ch in example for ch in '.?!') and any('\u10a0' <= ch <= '\u10ff' for ch in example_ka)):
   raise ValueError(f'{key} malformed example pair')
  if example==word.get('example') or example_ka==word.get('exampleKa'):raise ValueError(f'{key} not a complete bilingual edit')
  old={k:word.get(k,'') for k in ('example','exampleKa','examplePhonetic')}
  word['example']=example;word['exampleKa']=example_ka;word['examplePhonetic']=''
  flags=list(word.get('qaFlags') or [])
  flags=[x for x in flags if x not in ('generic_example','missing_example_phonetic')]
  if 'missing_example_phonetic' not in flags:flags.append('missing_example_phonetic')
  word['qaFlags']=flags
  word['v164ExampleStatus']='editorial_context_draft_requires_independent_review'
  word['v164PronunciationStatus']='new_sentence_text_transcription_not_independently_verified'
  change={'level':level,'id':wid,'kind':'contextual_example','old':old,'new':{'example':example,'exampleKa':example_ka,'examplePhonetic':''}}
  changes.append(change);counts[level]+=1
  if key in CORRECTIONS:
   prev={k:word.get(k,'') for k in CORRECTIONS[key]}
   word.update(CORRECTIONS[key]);word['v164NounArticleStatus']='article_corrected_full_ipa_unverified'
   changes.append({'level':level,'id':wid,'kind':'noun_article_correction','old':prev,'new':CORRECTIONS[key]})
   word_updates[key]=len(CORRECTIONS[key])
 data_file.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
assert len(word_updates)==4,word_updates
log={'version':'16.4','basedOn':'16.3','scope':'second-pass A1/A2 and selected contextual B1-C2 rewrites',
     'editorialStatus':'human_authored_drafts_not_independently_native_proofread',
     'cefrClaim':'source levels retained, no official CEFR certification',
     'transcriptionPolicy':'new sentence transcription deliberately blank; only article adjusted in four legacy word transcriptions',
     'contextualExampleChanges':sum(counts.values()),'examplesByLevel':dict(counts),
     'nominalArticleCorrections':len(word_updates),'changes':changes}
(DATA/'linguistic-edits-v16-4.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
manifest_file=DATA/'manifest.json';m=json.loads(manifest_file.read_text());m['version']='16.4';m['editorialVersion']='16.4'
m['linguisticScope']='V16.4: %s hand-written contextual German/Georgian examples + %s verified grammatical genders/articles; other templates queued for review; no CEFR certification' % (sum(counts.values()),len(word_updates))
m['editorialReview']='The written examples are editorial drafts, not independently native-speaker reviewed. Missing sentence phonetics are kept blank and source phonetics are not certified.'
manifest_file.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Applied',dict(counts),'total',sum(counts.values()),'noun corrections',len(word_updates),'log records',len(changes))
