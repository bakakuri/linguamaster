#!/usr/bin/env python3
"""Source-preserving V16.3 editorial patch, to be applied to a clean V16.2 tree.

The 1,315 German/Georgian example pairs are separately editable TSV files.
No external translation engine or automatic IPA generator is used.
This script is intentionally not idempotent: rerun only from an original V16.2 copy.
"""
from pathlib import Path
from collections import Counter, defaultdict
import json, csv, re, copy, sys

ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'data/german'
DOC=ROOT/'docs'
levels=('A1','A2','B1','B2','C1','C2')
source_files={
 'A1':['A1_NOUNS.tsv','A1_OTHER.tsv'],
 'A2':['A2_VERBS.tsv','A2_OTHER.tsv','A2_NOUNS.tsv']
}
# This is the exact V16.2 discovery rule. Some short but valid examples were
# conservatively included as editorial targets, not classified as proven errors.
legacy_pattern=re.compile(r'\bist hier\.|\bsteht hier\.|Was bedeutet|auf Georgisch\?|Ich möchte das Verb|wird in diesem Text verwendet|Im Text wird|In dem Text wird|Im Unterricht besprechen|wurde im Bericht erwähnt|Der Bericht behandelt|Wir sprechen heute über|Wir lernen heute den Ausdruck|steht vor einem Nomen|^(Das ist |Die Person ist |Die Darstellung wirkt |Ich sage |Der Satz ist hier\.)',re.I)
manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'))
if manifest.get('version')!='16.2':
 raise SystemExit(f'Expected clean V16.2, got {manifest.get("version")}. Do not reapply to a patched project.')

# Verified narrow morphological corrections. IDs remain absolutely unchanged.
form_corrections={
 'de-n-0212':{
  'term':'die Eintrittskarte', 'phonetic':'/diː ˈaɪntrɪtsˌkaʁtə/',
  'phoneticKa':'დი აინტრიცკარტე',
  'grammarTip':'გერმანული არსებითი სახელი დიდი ასოთი იწერება. არტიკლი: die (მდედრობითი); Akkusativ: die Eintrittskarte; Dativ: der Eintrittskarte. მრავლობითი: die Eintrittskarten.'
 },
 'de-n-0719':{
  'term':'der Reisende','phonetic':'/deːɐ̯ ˈʁaɪzəndə/',
  'phoneticKa':'დერ რაიზენდე',
  'grammarTip':'გერმანული სუბსტანტივირებული მიმღეობა (მგზავრი): der Reisende (განსაზღვრული არტიკლით), ein Reisender (განუსაზღვრელით). Akkusativ: den Reisenden; Dativ: dem Reisenden; მრავლობითი: die Reisenden.'
 },
 'de-n-0832':{
  'term':'das Stockwerk','phonetic':'/das ˈʃtɔkˌvɛʁk/',
  'phoneticKa':'დას შტოკვერკ',
  'grammarTip':'გერმანული არსებითი სახელი დიდი ასოთი იწერება. არტიკლი: das (საშუალო); Akkusativ: das Stockwerk; Dativ: dem Stockwerk. მრავლობითი: die Stockwerke.'
 }
}

all_changes=[]
patch_counts=Counter()
phonetic_cleared=Counter()
for lvl in levels:
 fp=D/f'{lvl}.json'
 words=json.loads(fp.read_text(encoding='utf8'))
 if lvl not in source_files:
  continue
 idmap={w['id']:w for w in words}
 termmap=defaultdict(list)
 for w in words:termmap[w['term']].append(w)
 planned=[]
 for filename in source_files[lvl]:
  for lineno,line in enumerate((DOC/filename).read_text(encoding='utf8').splitlines(),1):
   if not line.strip() or line.startswith('#'):continue
   fields=line.split('|')
   if len(fields)!=3:raise ValueError((filename,lineno,'column_count',len(fields)))
   key,example,ka=fields
   if key in idmap:
    word=idmap[key]
   else:
    matches=[w for w in termmap.get(key,[]) if legacy_pattern.search(w.get('example',''))]
    if len(matches)!=1:raise ValueError((filename,lineno,key,'ambiguous_or_missing',len(matches)))
    word=matches[0]
   if not legacy_pattern.search(word['example']):raise ValueError((filename,lineno,word['id'],'target_no_longer_matches_original'))
   if len(example)<16 or not example.endswith(('.', '?', '!')) or len(ka)<9 or not re.search('[ა-ჰ]',ka):
    raise ValueError((filename,lineno,'incomplete_bilingual_pair'))
   if example in (word['example'],word.get('exampleKa')):raise ValueError((filename,lineno,'unchanged_text'))
   if re.search(r'^(Das ist|Ich sage|Die Person ist|Die Darstellung wirkt|Ich möchte das Verb|Was bedeutet das Wort)',example,re.I):
    raise ValueError((filename,lineno,'new_generic_template'))
   planned.append((word,example,ka,filename,lineno))
 ids=[w['id'] for w,_,_,_,_ in planned]
 if len(ids)!=len(set(ids)):raise ValueError(('duplicate_edited_ids',lvl,[a for a,b in Counter(ids).items() if b>1]))
 expected={w['id'] for w in words if legacy_pattern.search(w.get('example',''))}
 if set(ids)!=expected:raise ValueError(('incomplete_coverage',lvl,expected-set(ids),set(ids)-expected))
 for w,example,ka,filename,lineno in planned:
  before={k:copy.deepcopy(w.get(k)) for k in ('example','exampleKa','examplePhonetic','qaFlags')}
  if w.get('examplePhonetic'):phonetic_cleared[lvl]+=1
  w['example']=example
  w['exampleKa']=ka
  w['examplePhonetic']=''
  flags=set(w.get('qaFlags') or [])
  flags.discard('generic_example')
  flags.add('missing_example_phonetic')
  w['qaFlags']=sorted(flags)
  w['v163ExampleStatus']='contextual_bilingual_editorial_example_independent_native_review_pending'
  w['v163PronunciationStatus']='sentence_text_transcription_unverified_tts_device_dependent'
  after={k:copy.deepcopy(w.get(k)) for k in ('example','exampleKa','examplePhonetic','qaFlags','v163ExampleStatus','v163PronunciationStatus')}
  all_changes.append({'type':'contextual_example','level':lvl,'id':w['id'],'termAtEdit':w['term'],'sourceFile':filename,'sourceLine':lineno,'before':before,'after':after})
  patch_counts[lvl]+=1
 for wid,new_fields in form_corrections.items():
  if wid not in idmap:continue
  w=idmap[wid]
  before={k:copy.deepcopy(w.get(k)) for k in new_fields}
  for k,v in new_fields.items():w[k]=v
  w['v163IpaStatus']='article_and_form_targeted_edit_not_acoustically_validated'
  all_changes.append({'type':'targeted_nominal_form','level':lvl,'id':wid,'before':before,'after':{**new_fields,'v163IpaStatus':w['v163IpaStatus']}})
  patch_counts['nominal_form']+=1
 fp.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

assert patch_counts['A1']==895 and patch_counts['A2']==420,patch_counts
assert patch_counts['nominal_form']==3
manifest['version']='16.3'
manifest['editorialVersion']='16.3'
manifest['linguisticScope']='A1/A2: 1315 contextual bilingual example replacements, 3 nominal-form corrections; independent native review and official CEFR matching not performed'
manifest['editorialReview']='No generated sentence IPA; browser TTS depends on installed German voice; previously verified source IDs and lesson allocations preserved'
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
log={
 'version':'16.3','basedOn':'16.2','editorialPolicy':'1315 individually authored German + Georgian contexts; not an official Goethe list and not independent native-speaker proofing. No autogenerated phonetic for rewritten sentences.',
 'contextualExamplesChanged':patch_counts['A1']+patch_counts['A2'],'byLevel':{'A1':patch_counts['A1'],'A2':patch_counts['A2']},
 'nominalFormsCorrected':patch_counts['nominal_form'],'oldExampleTranscriptionsClearedByLevel':dict(phonetic_cleared),
 'changes':all_changes
}
(D/'linguistic-edits-v16-3.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('PASS',len(all_changes),'ledger rows',dict(patch_counts),'legacy_phonetics_cleared',dict(phonetic_cleared))
