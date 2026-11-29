#!/usr/bin/env python3
"""Deterministic, logged, deliberately narrow linguistic edits for LinguaOS V16.1.

Run once against V16.0; no bulk machine 'corrections' to IPA or CEFR levels.
This tool is idempotent: re-running does not re-apply edits.
"""
from pathlib import Path
from collections import Counter
import json, re, sys

R=Path(__file__).resolve().parents[1]
D=R/'data/german'
ledger=D/'linguistic-edits-v16-1.json'
if ledger.exists():
    previous=json.loads(ledger.read_text(encoding='utf-8'))
    assert previous['version']=='16.1' and previous['exampleEdits']==207 and previous['countryArticleEdits']==14
    print('V16.1 already applied: logged edits preserved; no changes')
    sys.exit(0)
LEVELS='A1 A2 B1 B2 C1 C2'.split()
examples={}
for n,raw in enumerate((R/'tools/v16_1_curated_examples.tsv').read_text(encoding='utf-8').splitlines(),1):
    if not raw.strip() or raw.startswith('#'): continue
    fields=raw.split('\t')
    if len(fields)!=3:raise ValueError(f'Bad example TSV line {n}: {raw}')
    word_id, example, exampleKa = fields
    if word_id in examples:raise ValueError(f'duplicate edit: {word_id}')
    examples[word_id]=(example,exampleKa)
country_names={'Amerika','China','Deutschland','England','Frankreich','Georgien','Indien','Italien','Japan','Österreich','Polen','Portugal','Russland','Spanien'}
country_ids={}
changes=[]
seen_examples=set()
for level in LEVELS:
    p=D/f'{level}.json'; words=json.loads(p.read_text(encoding='utf-8'))
    for w in words:
        wid=w['id']
        if wid in examples:
            seen_examples.add(wid)
            new_example,new_example_ka=examples[wid]
            if w.get('v161ExampleStatus'):
                assert w['example']==new_example and w['exampleKa']==new_example_ka
            else:
                old={'example':w.get('example'),'exampleKa':w.get('exampleKa'),'examplePhonetic':w.get('examplePhonetic')}
                assert old['example']!=new_example,(wid,'source example was already same')
                w['example']=new_example
                w['exampleKa']=new_example_ka
                # Old phonetic sentence is a TRANSCRIPTION OF THE OLD sentence: MUST clear it.
                w['examplePhonetic']=''
                w['v161ExampleStatus']='editorial_draft_needs_independent_language_review'
                w['v161PhoneticStatus']='new_sentence_pronunciation_not_supplied'
                flags=set(w.get('qaFlags',[]));flags.discard('generic_example');flags.add('missing_example_phonetic');w['qaFlags']=sorted(flags)
                changes.append({'type':'natural_example','level':level,'id':wid,'term':w['term'], 'before':old, 'after':{'example':new_example,'exampleKa':new_example_ka,'examplePhonetic':''},'status':w['v161ExampleStatus']})
        m=re.fullmatch(r'das\s+(.+)',w.get('term',''))
        if level=='A1' and m and m.group(1) in country_names:
            country=m.group(1);country_ids[country]=wid
            if w.get('v161ArticleStatus'):
                assert w['term']==country
            else:
                old={k:w.get(k) for k in ('term','partOfSpeech','phonetic','phoneticKa','grammarTip')}
                # Only strip the spurious 'das' at the beginning, retaining inherited IPA precisely.
                ipa=w.get('phonetic','')
                ka=w.get('phoneticKa','')
                if not ipa.startswith('/das '):raise AssertionError((wid,'unexpected IPA',ipa))
                if not ka.startswith('დას '):raise AssertionError((wid,'unexpected KA phonetic',ka))
                w['term']=country
                w['phonetic']='/'+ipa[5:]
                w['phoneticKa']=ka[4:]
                w['partOfSpeech']='გეოგრაფიული საკუთარი სახელი'
                w['grammarTip']='ქვეყნის ეს სახელი ჩვეულებრივ არტიკლის გარეშე იხმარება (მაგ.: in '+('Deutschland' if country=='Deutschland' else country)+'). სხვა ქვეყნების სახელებთან არტიკლი შეიძლება სავალდებულო იყოს.'
                w['v161ArticleStatus']='removed_ungrammatical_definite_article_from_standard_country_name'
                changes.append({'type':'country_article','level':level,'id':wid,'before':old,'after':{k:w.get(k) for k in old},'status':w['v161ArticleStatus']})
        # Precise improvement where semantic meaning had been collapsed into a misleading gloss.
        if wid=='de-c2-0049' and not w.get('v161GlossStatus'):
            old=w.get('translation')
            assert old=='ფარული მდგომარეობა',(wid,old)
            w['translation']='ლატენტურობა; გამოვლენამდე დაყოვნება'
            w['v161GlossStatus']='editorial_contextual_clarification_needs_review'
            changes.append({'type':'translation_clarification','level':level,'id':wid,'term':w['term'],'before':old,'after':w['translation'],'status':w['v161GlossStatus']})
    p.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
missing=sorted(set(examples)-seen_examples)
if missing:raise AssertionError(('Unknown IDs in curated examples',missing))
if set(country_ids)!=country_names:raise AssertionError(('Missing country names',country_names-set(country_ids)))
# Refresh syllabus text and vocabularyExamples referring to country names; never modify word IDs.
plan_path=D/'lessons-A1.json'
plan=json.loads(plan_path.read_text(encoding='utf-8'))
for lesson in plan:
    for country in sorted(country_names,key=len,reverse=True):
        needle=r'das '+re.escape(country)+r'(?![A-Za-zÄÖÜäöüß])'
        lesson['title']=re.sub(needle,country,lesson['title'])
        for field in ('measurableObjective','focus','practiceSuggestion'):
            if field in lesson.get('curriculum',{}):
                lesson['curriculum'][field]=re.sub(needle,country,lesson['curriculum'][field])
        lesson['curriculum']['vocabularyExamples']=[re.sub(needle,country,x) for x in lesson['curriculum']['vocabularyExamples']]
plan_path.write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
result={'version':'16.1','base':'16.0','policy':'high-confidence targeted edits only; human-authored bilingual example drafts, independent native review outstanding; no bulk IPA/CEFR relabeling','exampleEdits':len([x for x in changes if x['type']=='natural_example']),'countryArticleEdits':len([x for x in changes if x['type']=='country_article']),'glossEdits':len([x for x in changes if x['type']=='translation_clarification']),'levelCounts':dict(Counter(x['level'] for x in changes if x['type']=='natural_example')),'changes':changes}
(D/'linguistic-edits-v16-1.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('V16.1', {k:v for k,v in result.items() if k!='changes'})
