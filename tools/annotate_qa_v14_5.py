"""Add reversible QA warnings to existing JSON without rewriting user lexicon fields."""
import csv,json,collections
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'data'/'german'
FLAGS=ROOT/'qa-review-v14-4.csv'
issues=collections.defaultdict(set)
with FLAGS.open(encoding='utf-8-sig',newline='') as fp:
    for line in csv.DictReader(fp):
        if line['issue'] in {'generic_example','missing_example_phonetic','foreign_ka_phonetic'}:
            issues[(line['level'],line['word_id'])].add(line['issue'])
levels={}
for level in 'A1 A2 B1 B2 C1 C2'.split():
    path=ROOT/f'{level}.json'
    words=json.loads(path.read_text())
    flagged=0
    for word in words:
        flags=sorted(issues.get((level,word['id']),set()))
        if flags:
            word['qaFlags']=flags;flagged+=1
        else: word.pop('qaFlags',None)
    path.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n')
    levels[level]={'words':len(words),'flagged':flagged,'unflagged':len(words)-flagged}
report={'source':'User-provided German lexicon + retained demo entries','audit':'Heuristic source-quality warnings, not confirmed errors',
        'levels':levels,'flagged_words':sum(x['flagged'] for x in levels.values()),
        'recommendation':'Prioritize manually reviewing general examples and missing phonetics; preserve original text until verified'}
(ROOT/'qa-v14-5-integrated.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
