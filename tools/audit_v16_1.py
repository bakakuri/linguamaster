#!/usr/bin/env python3
"""Non-destructive audit for German A1–C2 source data (LinguaOS V16.1).

Patterns are review heuristics, not automatic truth judgements or official CEFR scores.
"""
from pathlib import Path
from collections import Counter, defaultdict
import csv, json, re, unicodedata

R=Path(__file__).resolve().parents[1];D=R/'data/german';DOC=R/'docs';DOC.mkdir(exist_ok=True)
LEVELS=['A1','A2','B1','B2','C1','C2']
patterns={
 'empty_deictic_example': re.compile(r'\bist hier\.|\bsteht hier\.',re.I),
 'metalanguage_prompt': re.compile(r'Was bedeutet|auf Georgisch\?|Ich möchte das Verb|wird in diesem Text verwendet|Im Text wird|In dem Text wird|Im Unterricht besprechen|wurde im Bericht erwähnt|Der Bericht behandelt|Wir sprechen heute über|Wir lernen heute den Ausdruck|steht vor einem Nomen',re.I),
 'weak_generic_usage': re.compile(r'^(Das ist |Die Person ist |Die Darstellung wirkt |Ich sage |Der Satz ist hier\.)',re.I),
}
rows=[];problems=Counter();level_stats={};lexemes=defaultdict(list);review_reason={}
for level in LEVELS:
 data=json.loads((D/f'{level}.json').read_text());local=Counter();seen={}
 for w in data:
  term=w['term'].strip();wid=w['id'];issues=[]
  for issue,pattern in patterns.items():
   if pattern.search(w.get('example','')):issues.append(issue)
  if not w.get('examplePhonetic'):issues.append('missing_sentence_pronunciation')
  if not w.get('phonetic'):issues.append('missing_word_ipa')
  if not re.search('[ა-ჰ]',w.get('phoneticKa','')):issues.append('missing_georgian_word_phonetic')
  if not w.get('exampleKa'):issues.append('missing_georgian_sentence_translation')
  if any(unicodedata.category(x)=='Cf' for x in w.get('phonetic','')):issues.append('ipa_contains_control_character')
  if 'ɾ' in w.get('phonetic',''):local['ipa_legacy_tap_variant']+=1
  if term=='das Italienisch':issues.append('possible_invalid_article_before_language_name')
  if w.get('v161ExampleStatus'):local['new_examples_independent_review_pending']+=1
  if w.get('v161ArticleStatus'):local['country_article_fixed']+=1
  if w.get('v161GlossStatus'):local['gloss_clarified']+=1
  normal=re.sub(r'^(der|die|das)\s+','',term,flags=re.I).casefold().strip()
  lexemes[normal].append({'level':level,'id':wid,'term':term,'gloss':w.get('translation','')})
  ident=(normal, w.get('translation','').casefold().strip(),w.get('partOfSpeech',''))
  if ident in seen:issues.append('possible_within_level_duplicate_lemma_gloss_pos')
  seen[ident]=wid
  for i in issues:
   problems[i]+=1;local[i]+=1
   rows.append({'level':level,'id':wid,'term':term,'issue':i,'status':'needs_editorial_review','example':w.get('example',''),'translation':w.get('translation','')})
 level_stats[level]={'entries':len(data),'issues':dict(sorted(local.items()))}
overlap=[]
for normal,terms in sorted(lexemes.items()):
 levels=sorted({t['level'] for t in terms})
 if len(levels)>1:
  overlap.append({'normalizedLemma':normal,'levels':levels,'instances':terms})
summary={'version':'16.1','scope':'source-data lint and review triage; not independent CEFR mapping nor verified IPA','levels':level_stats,'totalWords':sum(s['entries'] for s in level_stats.values()),'issues':dict(sorted(problems.items())),'issuesTotal':len(rows),'uniqueWordsWithIssues':len({(r['level'],r['id']) for r in rows}),'crossLevelLexemeOverlapCount':len(overlap),'crossLevelOverlapReminder':'Overlap is not proof of misclassification: polysemy, review, and teaching order can justify repetition. No levels automatically changed.','crossLevelLexemeOverlaps':overlap,'phoneticDisclaimer':'Legacy IPA largely machine-derived (eSpeak); /ɾ/ is an eSpeak transcription choice, not by itself proof of a wrong German word. No mass IPA overwrite was performed. Georgian transliteration is an approximation, not certified pronunciation.'}
(DOC/'V16_1_AUDIT_SUMMARY.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
with (DOC/'V16_1_REVIEW_QUEUE.csv').open('w',newline='',encoding='utf-8-sig') as f:
 writer=csv.DictWriter(f,fieldnames=['level','id','term','issue','status','example','translation']);writer.writeheader();writer.writerows(rows)
print(json.dumps({k:v for k,v in summary.items() if k not in ('crossLevelLexemeOverlaps','levels')},ensure_ascii=False,indent=2))
for level,d in level_stats.items():print(level, d['entries'],d['issues'])
