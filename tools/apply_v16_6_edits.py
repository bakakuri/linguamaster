#!/usr/bin/env python3
"""Apply curated V16.6 German/Georgian pairs to a pristine V16.5 corpus.
Each modified word is addressed by its original stable ID. Do NOT re-run on modified data.
All new German sentences are editorial drafts requiring native-language review.
"""
from collections import Counter
from pathlib import Path
import json,re

ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'data/german'
LEVELS=('B1','B2','C1','C2')
from linguistic_patterns_v16 import is_template

source={}
for lv in LEVELS:
 path=D/f'{lv}.json';records=json.loads(path.read_text(encoding='utf-8'))
 source[lv]=(path,records,{w['id']:w for w in records})

CURATED=ROOT/'editorial/v16_6/curated.tsv'
seen=set();changes=[];counts=Counter()
for lineno,raw in enumerate(CURATED.read_text(encoding='utf-8').splitlines(),1):
 if not raw.strip() or raw.startswith('#'):continue
 cols=[s.strip() for s in raw.split('|')]
 if len(cols)!=4:raise ValueError(f'{lineno}: expected level|ID|German|Georgian')
 lv,n,de,ka=cols
 if lv not in LEVELS or not re.fullmatch(r'\d{4}',n):raise ValueError(f'{lineno}: invalid ID')
 wid=f'de-{lv.lower()}-{n}'
 if wid in seen:raise ValueError(f'{lineno}: duplicate {wid}')
 seen.add(wid)
 w=source[lv][2].get(wid)
 if not w:raise ValueError(f'{lineno}: missing ID {wid}')
 if not is_template(w.get('example')):raise ValueError(f'{lineno}: source sentence not a recognized template for {wid}: {w.get("example")}')
 if is_template(de) or de==w['example']:raise ValueError(f'{lineno}: template-like replacement {wid}')
 if not (len(de)>20 and len(ka)>16 and de.endswith(('.', '?', '!')) and re.search(r'[ა-ჰ]',ka) and not re.search(r'[ა-ჰ]',de)):
  raise ValueError(f'{lineno}: missing readable bilingual sentence {wid}')
 if de==w['example'] or ka==w['exampleKa']:raise ValueError(f'{lineno}: no text change {wid}')
 old={k:w.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v166ExampleStatus')}
 w['example']=de;w['exampleKa']=ka;w['examplePhonetic']=''
 w['qaFlags']=sorted((set(w.get('qaFlags') or [])-{'generic_example','example_template'})|{'missing_example_phonetic'})
 w['v166ExampleStatus']='contextual_editorial_draft_pending_native_review'
 w['v166SentenceIPANote']='Sentence has no independently verified IPA. Device TTS is synthetic and voice quality varies.'
 changes.append({'level':lv,'id':wid,'type':'contextual_bilingual_sentence','before':old,
                 'after':{k:w.get(k) for k in ('example','exampleKa','examplePhonetic','qaFlags','v166ExampleStatus')}})
 counts[lv]+=1

# Dictionary-grounded corrections; never synthesize a full article + headword IPA.
corrections=[
 {'lv':'B1','id':'de-b1-0147','expected':'der Träger','new':'der Träger','translation':'მტარებელი; საყრდენი; მომსახურების პასუხისმგებელი ორგანიზაცია (კონტექსტის მიხედვით)',
  'ipa':'/ˈtrɛːɡɐ/','ipaKa':'',
  'tip':'der Träger (მამრობითი); Akkusativ: den Träger; Plural: die Träger. აქ: დაწესებულების ან მომსახურების პასუხისმგებელი ორგანიზაცია. IPA მოცემულია მხოლოდ სიტყვისთვის, არტიკლის გარეშე.',
  'ref':'https://www.duden.de/rechtschreibung/Traeger','type':'meaning_context_and_headword_ipa'},
 {'lv':'B2','id':'de-b2-0383','expected':'die Leseverständnis','new':'das Leseverständnis',
  'ipa':'/ˈleːzəfɛɐ̯ˌʃtɛntnɪs/','ipaKa':'',
  'tip':'das Leseverständnis (საშუალო სქესი); Akkusativ: das Leseverständnis; Genitiv: des Leseverständnisses; ჩვეულებრივ მრავლობითის გარეშე. IPA მხოლოდ სიტყვისთვისაა, არტიკლის გარეშე.',
  'ref':'https://de.wiktionary.org/wiki/Leseverst%C3%A4ndnis','type':'noun_gender_and_headword_ipa'},
 {'lv':'B2','id':'de-b2-0460','expected':'die Stimmungswandel','new':'der Stimmungswandel',
  'ipa':'','ipaKa':'',
  'tip':'der Stimmungswandel (მამრობითი); Akkusativ: den Stimmungswandel; Genitiv: des Stimmungswandels. სრული სიტყვა+არტიკლის IPA კვლავ გადასამოწმებელია.',
  'ref':'https://www.duden.de/deklination/substantive/Stimmungswandel','type':'noun_gender_no_unverified_ipa'}
]
for item in corrections:
 w=source[item['lv']][2][item['id']]
 assert w['term']==item['expected'],(item['id'],w['term'])
 old={k:w.get(k) for k in ('term','translation','phonetic','phoneticKa','grammarTip','qaFlags','v166DictionarySource')}
 w['term']=item['new']
 if 'translation' in item:w['translation']=item['translation']
 w['phonetic']=item['ipa'];w['phoneticKa']=item['ipaKa'];w['grammarTip']=item['tip']
 w['v166DictionarySource']=item['ref']
 w['v166IPAScope']='headword_only_no_article' if item['ipa'] else 'missing_pending_source_check'
 w['v166DictionaryReview']='gender_or_meaning_checked; independent native audit of full record pending'
 changes.append({'level':item['lv'],'id':item['id'],'type':item['type'],'reference':item['ref'],'before':old,
                 'after':{k:w.get(k) for k in ('term','translation','phonetic','phoneticKa','grammarTip','v166IPAScope')}})

for lv,(path,words,_) in source.items():
 path.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
log={'version':'16.6','basedOn':'16.5','status':'editorial drafts needing independent native-language proofreading',
 'bilingualExamplesEdited':sum(counts.values()),'examplesByLevel':dict(counts),'referenceCheckedDictionaryEdits':len(corrections),
 'dictionarySources':[{'id':x['id'],'url':x['ref']} for x in corrections],
 'ipaPolicy':'No generated sentence IPA; for two headwords, dictionary headword-only IPA is recorded, and article pronunciation is not implied; other invalidated IPA cleared.',
 'changes':changes}
(D/'linguistic-edits-v16-6.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
manifest=D/'manifest.json';m=json.loads(manifest.read_text(encoding='utf-8'))
m.update(version='16.6',editorialVersion='16.6',
 linguisticScope=f'V16.6: {sum(counts.values())} curated bilingual B1-C2 sentences and three source-referenced lexical corrections.',
 editorialReview='All new examples are editorial drafts awaiting external German-language review; headword IPA sources are recorded; sentence IPA is not manufactured.',
 officialCefrVerification=False,independentLinguisticValidation=False)
manifest.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'V16.6 applied: {sum(counts.values())} examples by level {dict(counts)}; {len(corrections)} dictionary corrections')
