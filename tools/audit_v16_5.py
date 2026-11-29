#!/usr/bin/env python3
"""V16.5 deterministic corpus audit. Regex hits are not grammatical verification."""
import collections,csv,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'data/german'; DOC=ROOT/'docs'
LEVELS=['A1','A2','B1','B2','C1','C2']
PATTERNS=[
 r'^Wir sprechen heute über .+\.$',r'^(?:Der|Die|Das) .+ wurde im Bericht erwähnt\.$',
 r'^Der Bericht behandelt .+\.$',r'^Im Text wird (?:der Begriff|der Ausdruck|das Wort|das Adjektiv|das Verb)',
 r'^Im (?:Unterricht|Deutschkurs) besprechen wir (?:das|den) (?:Verb|Ausdruck|Begriff|Wort)',
 r'^In (?:dem|diesem) Text wird (?:das|der) .+verwendet',
 r'^Das (?:Adjektiv|Verb|Wort) .+ wird in diesem Text verwendet\.$',
 r'^Das ist [\wÄÖÜäöüß-]+\.$',r'^Die Person ist [\wÄÖÜäöüß-]+\.$',
 r'^Die Darstellung wirkt [\wÄÖÜäöüß-]+\.$',r'^Wir lernen heute den Ausdruck ',
 r'^Der Satz ist hier\.$',r'^Ich sage .+\.$',r'^Im Text kommt der Ausdruck ',
 r'^(?:Der|Die|Das) [\wÄÖÜäöüß-]+ ist wichtig\.$'
]
REGEX=[re.compile(p,re.I) for p in PATTERNS]
def is_template(s):return any(r.search(s or '') for r in REGEX)
log=json.loads((D/'linguistic-edits-v16-5.json').read_text(encoding='utf-8'))
queue=[];ipa_queue=[];levels={}; ids=set();total_words=total_lessons=0
for lvl in LEVELS:
 words=json.loads((D/f'{lvl}.json').read_text(encoding='utf-8'))
 lessons=json.loads((D/f'lessons-{lvl}.json').read_text(encoding='utf-8'))
 total_words+=len(words);total_lessons+=len(lessons)
 d={x['id'] for x in words};assert len(d)==len(words) and not (d & ids)
 ids.update(d)
 flags=collections.Counter()
 for w in words:
  why=[]
  example=w.get('example','');translated=w.get('exampleKa','');ipa=w.get('phonetic','')
  if is_template(example):flags['recognizedTemplates']+=1;why.append('recognized_generic_example')
  if not example or not translated:flags['missingBilingualExamples']+=1;why.append('missing_bilingual_example')
  if not w.get('examplePhonetic'):flags['missingSentenceWrittenPronunciation']+=1;why.append('no_verified_sentence_IPA')
  if w.get('v165ExampleStatus'):flags['v165NewDrafts']+=1;why.append('independent_review_pending_v165')
  if 'ɾ' in ipa: flags['tapCandidates']+=1;ipa_queue.append({'level':lvl,'id':w['id'],'term':w['term'],'ipa':ipa,'status':'optional_r_variant_only_not_automatic_error'})
  if w.get('v165NounArticleStatus'):flags['dudenGenderCorrections']+=1
  if not ipa:flags['missingWordIPA']+=1;why.append('word_IPA_missing')
  if ipa and ((not ipa.startswith('/')) or (not ipa.endswith('/'))):
    flags['ipaDelimitersToReview']+=1;why.append('ipa_delimiter_review')
  if why:queue.append({'level':lvl,'id':w['id'],'term':w['term'],'priority':'high' if 'recognized_generic_example' in why or 'missing_bilingual_example' in why else 'medium','flags':';'.join(why),'example':example,'exampleKa':translated})
 levels[lvl]={'words':len(words),'lessons':len(lessons),**{key:flags[key] for key in ('recognizedTemplates','missingBilingualExamples','missingSentenceWrittenPronunciation','v165NewDrafts','dudenGenderCorrections','tapCandidates','missingWordIPA','ipaDelimitersToReview')}}
assert total_words==6938 and total_lessons==467
assert sum(x['v165NewDrafts'] for x in levels.values())==log['bilingualExamplesEdited']
assert sum(x['dudenGenderCorrections'] for x in levels.values())==log['verifiedNounGenders']
assert all(levels[lv]['recognizedTemplates']==0 for lv in ('A1','A2'))
assert sum(levels[lv]['recognizedTemplates'] for lv in ('B1','B2','C1','C2'))==2407-log['bilingualExamplesEdited']
queue.sort(key=lambda x:(0 if x['priority']=='high' else 1,LEVELS.index(x['level']),x['id']))
DOC.mkdir(exist_ok=True)
for file,rows,columns in [('V16_5_REVIEW_QUEUE.csv',queue,['level','id','term','priority','flags','example','exampleKa']),('V16_5_IPA_VARIANTS.csv',ipa_queue,['level','id','term','ipa','status'])]:
 with (DOC/file).open('w',encoding='utf-8-sig',newline='') as fp:
  writer=csv.DictWriter(fp,fieldnames=columns);writer.writeheader();writer.writerows(rows)
summary={'release':'16.5','from':'16.4','totalWordEntries':total_words,'lessons':total_lessons,
 'newContextualExamples':log['bilingualExamplesEdited'],'byLevel':levels,'verifiedNounArticleChanges':log['verifiedNounGenders'],
 'remainingRecognizedTemplates':sum(x['recognizedTemplates'] for x in levels.values()),
 'missingSentenceWrittenPronunciations':sum(x['missingSentenceWrittenPronunciation'] for x in levels.values()),
 'ipaTapVariantCandidatesNotNecessarilyErrors':len(ipa_queue),'queueEntries':len(queue),
 'limitations':['Regex detection has false negatives; sample texts are editorial drafts awaiting independent native-level review.',
               'The German IPA /r/ has regional/positional variants; the symbol [ɾ] alone does not prove an error.',
               'Sentence-level written IPA is deliberately empty for rewritten examples until independently checked.',
               '3 noun headwords had Duden headword IPA; their article pronunciation and Georgian reading are approximations.',
               'Source CEFR assignments and progress mappings remain unchanged; not an official course certification.',
               'Browser TTS output is device-dependent and not verified audio.']}
(DOC/'V16_5_AUDIT_SUMMARY.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('V16.5 audit',json.dumps({'edits':log['bilingualExamplesEdited'],'templatesRemaining':summary['remainingRecognizedTemplates'],'sentencePronunciationsMissing':summary['missingSentenceWrittenPronunciations'],'variantIPACandidates':len(ipa_queue),'reviewQueue':len(queue),'byLevel':{l:v['recognizedTemplates'] for l,v in levels.items()}},ensure_ascii=False))
