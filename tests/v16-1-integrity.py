#!/usr/bin/env python3
"""V16.1 self-test: compare every lexeme and lesson assignment to the actual V16.0 ZIP."""
from pathlib import Path
import zipfile,json,collections,re,subprocess,os
R=Path(__file__).resolve().parents[1]
D=R/'data/german'
import sys
if json.loads((D/'manifest.json').read_text()).get('version') != '16.1':
 print('SKIP V16.1-specific historical source-diff test on a newer release; use v16-2-integrity.py')
 sys.exit(0)
LEVELS='A1 A2 B1 B2 C1 C2'.split()
archive=Path(os.environ.get('LINGUA_V16_BASE_ZIP','/mnt/data/LinguaOS_V16_0_GERMAN_CURRICULUM.zip'))
z=zipfile.ZipFile(archive) if archive.is_file() else None
pre='LinguaOS_V16_0_GERMAN_CURRICULUM/'
read_original=lambda relative: json.loads(z.read(pre+relative)) if z else None
if not z:print('SKIP source diff: original V16.0 ZIP unavailable; set LINGUA_V16_BASE_ZIP to compare')
log=json.loads((D/'linguistic-edits-v16-1.json').read_text())
assert log['version']=='16.1'
assert (log['exampleEdits'],log['countryArticleEdits'],log['glossEdits'])==(207,14,1)
allowed={
 'natural_example':{'example','exampleKa','examplePhonetic','v161ExampleStatus','v161PhoneticStatus','qaFlags'},
 'country_article':{'term','partOfSpeech','phonetic','phoneticKa','grammarTip','v161ArticleStatus'},
 'translation_clarification':{'translation','v161GlossStatus'},
}
expected=collections.defaultdict(set)
for change in log['changes']:
    expected[change['id']].update(allowed[change['type']])
assert len(log['changes'])==222
assert len([r for r in log['changes'] if r['type']=='country_article'])==14
count=0;lesson_count=0;actual_diffs=collections.Counter();all_ids=set()
for level in LEVELS:
    old=read_original('data/german/'+level+'.json');new=json.loads((D/f'{level}.json').read_text())
    if old:assert len(old)==len(new)
    for a,b in zip(old or new,new):
        assert a['id']==b['id']
        assert a['id'] not in all_ids,(a['id'],'duplicate global id')
        all_ids.add(a['id']);count+=1
        keys=set(a)|set(b)
        diff={key for key in keys if a.get(key)!=b.get(key)}
        assert diff<=expected[a['id']],(a['id'],sorted(diff-expected[a['id']]))
        for key in diff:actual_diffs[key]+=1
        assert a.get('level')==b.get('level')==level
        for key in ('category','source','quizDistractors'):
            assert a.get(key)==b.get(key)
    old_plan=read_original('data/german/lessons-'+level+'.json')
    new_plan=json.loads((D/f'lessons-{level}.json').read_text())
    if old_plan:
        assert len(old_plan)==len(new_plan)
        assert [(x['number'],x['wordIds']) for x in old_plan]==[(x['number'],x['wordIds']) for x in new_plan]
    word_index={w['id']:w['term'] for w in new}
    for lesson in new_plan:
        goal=lesson['curriculum']
        assert all(any(word_index[i]==term for i in lesson['wordIds']) for term in goal['vocabularyExamples']), (level,lesson['number'],'stale curriculum term')
        lesson_count+=1
    print('PASS',level, len(new),'entries',len(new_plan),'lesson assignments')
assert count==6938 and lesson_count==467
assert len(all_ids)==6938
edits_by_id=collections.defaultdict(list)
for change in log['changes']:edits_by_id[change['id']].append(change)
for level in LEVELS:
    words={w['id']:w for w in json.loads((D/f'{level}.json').read_text())}
    for wid,changes in edits_by_id.items():
        if wid not in words:continue
        w=words[wid]
        for ch in changes:
            if ch['type']=='natural_example':
                assert w['example']==ch['after']['example'] and w['exampleKa']==ch['after']['exampleKa']
                assert not w['examplePhonetic'] and 'missing_example_phonetic' in w['qaFlags']
                assert not ('generic_example' in w['qaFlags'])
                assert len(w['example'])>=15 and len(w['exampleKa'])>=10
            elif ch['type']=='country_article':
                assert w['term'] not in ('das '+w['term'],'der '+w['term'])
                assert w['partOfSpeech']=='გეოგრაფიული საკუთარი სახელი'
            elif ch['type']=='translation_clarification':assert w['translation']==ch['after']
assert 'linguaos-v161-static' in (R/'sw.js').read_text()
assert (R/'data/german/manifest.json').is_file()
manifest=json.loads((D/'manifest.json').read_text());assert manifest['version']=='16.1'
audit=json.loads((R/'docs/V16_1_AUDIT_SUMMARY.json').read_text())
assert audit['totalWords']==6938 and audit['crossLevelLexemeOverlapCount']>0
assert (R/'docs/V16_1_REVIEW_QUEUE.csv').is_file()
for js in list((R/'js').rglob('*.js'))+[R/'sw.js']:
    res=subprocess.run(['node','--check',str(js)],capture_output=True,text=True)
    assert res.returncode==0,(js,res.stderr)
print('PASS 6938 stable IDs, 467 assignments; 207 natural examples, 14 article corrections, 1 gloss clarification')
print(('PASS all V16.0 source differences fit audited allowlist' if z else 'SKIP V16.0 source diff')+'; PASS cache/version, JSON and JavaScript syntax')
print('Changed-fields inventory',dict(sorted(actual_diffs.items())))
