#!/usr/bin/env python3
"""Lexical QA queue, with conservative template heuristics; does not certify language accuracy."""
import csv,json,re,collections
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'data/german'; DOC=ROOT/'docs'; DOC.mkdir(exist_ok=True)
LEVELS=('A1','A2','B1','B2','C1','C2')
TEMPLATES=[
 r'^Wir sprechen heute über .+\.$',
 r'^(?:Der|Die|Das) .+ wurde im Bericht erwähnt\.$',
 r'^Der Bericht behandelt .+\.$',
 r'^Im Text wird (?:der Begriff|der Ausdruck|das Wort|das Adjektiv|das Verb)',
 r'^Im (?:Unterricht|Deutschkurs) besprechen wir (?:das|den) (?:Verb|Ausdruck|Begriff|Wort)',
 r'^In (?:dem|diesem) Text wird (?:das|der) .+verwendet',
 r'^Das (?:Adjektiv|Verb|Wort) .+ wird in diesem Text verwendet\.$',
 r'^Das ist [\wÄÖÜäöüß-]+\.$',
 r'^Die Person ist [\wÄÖÜäöüß-]+\.$',
 r'^Die Darstellung wirkt [\wÄÖÜäöüß-]+\.$',
 r'^Wir lernen heute den Ausdruck ',
 r'^Der Satz ist hier\.$',
 r'^Ich sage .+\.$',
 r'^Im Text kommt der Ausdruck ',
 r'^(?:Der|Die|Das) [\wÄÖÜäöüß-]+ ist wichtig\.$'
]
compiled=[re.compile(s,re.I) for s in TEMPLATES]
def is_template(example):return any(x.search(example or '') for x in compiled)
log=json.loads((D/'linguistic-edits-v16-4.json').read_text())
summary={};queue=[];ipa_queue=[];allids=set();total=0;total_lessons=0
for level in LEVELS:
 words=json.loads((D/f'{level}.json').read_text());lessons=json.loads((D/f'lessons-{level}.json').read_text())
 total+=len(words);total_lessons+=len(lessons)
 idset={x['id'] for x in words};assert len(idset)==len(words)
 assert not (idset & allids),'duplicate across levels';allids.update(idset)
 local=collections.Counter()
 for w in words:
  flags=[];example=w.get('example','');ka=w.get('exampleKa','')
  if 'ɾ' in w.get('phonetic',''):
   local['ipaTapReviewCandidates']+=1
   ipa_queue.append({'level':level,'id':w['id'],'term':w['term'],'ipa':w['phonetic'],
    'reviewReason':'IPA includes [ɾ]; verify the intended Standard German variant and stress against a trusted pronunciation source'})
  if is_template(example):local['recognizedTemplates']+=1;flags.append('template_example_high_priority')
  if not example or not ka:local['missingBilingualExample']+=1;flags.append('missing_bilingual_example')
  if not w.get('examplePhonetic'):local['missingSentenceWrittenPronunciation']+=1;flags.append('sentence_written_pronunciation_missing')
  if w.get('v164ExampleStatus'):local['revisedExampleDraft']+=1;flags.append('native_editor_review_of_v164_draft_pending')
  if w.get('v164NounArticleStatus'):local['articleCorrections']+=1
  if flags:queue.append({'priority':'high' if 'template_example_high_priority' in flags or 'missing_bilingual_example' in flags else 'medium',
     'level':level,'id':w['id'],'term':w['term'],'flags':';'.join(flags), 'example':example,'exampleKa':ka})
 summary[level]={'words':len(words),'lessons':len(lessons),**{k:local[k] for k in ['recognizedTemplates','missingBilingualExample','missingSentenceWrittenPronunciation','revisedExampleDraft','articleCorrections','ipaTapReviewCandidates']}}
assert total==6938 and total_lessons==467
assert sum(v['revisedExampleDraft'] for v in summary.values())==log['contextualExampleChanges']
assert sum(v['articleCorrections'] for v in summary.values())==log['nominalArticleCorrections']
assert all(summary[l]['recognizedTemplates']==0 for l in ('A1','A2'))
queue.sort(key=lambda x:({'high':0,'medium':1}[x['priority']],LEVELS.index(x['level']),x['id']))
with (DOC/'V16_4_IPA_REVIEW_QUEUE.csv').open('w',encoding='utf-8-sig',newline='') as f:
 dw=csv.DictWriter(f,fieldnames=['level','id','term','ipa','reviewReason']);dw.writeheader();dw.writerows(ipa_queue)
with (DOC/'V16_4_REVIEW_QUEUE.csv').open('w',encoding='utf-8-sig',newline='') as f:
 dw=csv.DictWriter(f,fieldnames=['priority','level','id','term','flags','example','exampleKa']);dw.writeheader();dw.writerows(queue)
report={'version':'16.4','basedOn':'16.3','totalWordRecords':total,'totalLessons':total_lessons,
 'contextualExamplesEdited':log['contextualExampleChanges'],'nounArticlesCorrected':log['nominalArticleCorrections'],
 'remainingRecognizedTemplates':sum(v['recognizedTemplates'] for v in summary.values()),
 'missingWrittenSentencePhonetics':sum(v['missingSentenceWrittenPronunciation'] for v in summary.values()),
 'ipaVariantReviewCandidates':len(ipa_queue),
 'byLevel':summary,'reviewQueueRows':len(queue),
 'limitations':[
  'Pattern matching only recognizes selected template formulations; zero matches does not imply that every sentence is natural or correct.',
  'The manually written German/Georgian examples are editorial drafts, not independently verified by a qualified native-speaker editor.',
  'Word IPA was not comprehensively revised; four corrected articles were substituted in the legacy approximations only.',
  'The tapped-r symbol [ɾ] is a REVIEW HEURISTIC in the source IPA, not proof of a linguistic error; German regional realizations vary.',
  'Missing sentence written pronunciation deliberately left blank, not created with an unreliable phonetic generator.',
  'CEFR level source classification and lesson order preserved without official Goethe/CEFR certification.',
  'Audio is browser/OS speech synthesis, not verified studio speech recordings.'
 ]}
(DOC/'V16_4_AUDIT_SUMMARY.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('V16.4 QUALITY AUDIT:',json.dumps({'edited':log['contextualExampleChanges'],'templatesRemaining':report['remainingRecognizedTemplates'],'missingWrittenSentencePhonetics':report['missingWrittenSentencePhonetics'],'reviewQueueRows':len(queue)},ensure_ascii=False))
for level,value in summary.items():print(level,value)
