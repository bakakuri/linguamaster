from pathlib import Path
import json,subprocess,re
root=Path(__file__).resolve().parents[1]
counts={'A1':2133,'A2':691,'B1':1037,'B2':1087,'C1':1296,'C2':694}
lessons={'A1':143,'A2':47,'B1':70,'B2':73,'C1':87,'C2':47}
all_ids=[]
for level,count in counts.items():
 words=json.loads((root/f'data/german/{level}.json').read_text());plan=json.loads((root/f'data/german/lessons-{level}.json').read_text()); ids={w['id'] for w in words}
 assert len(words)==count,(level,'count',len(words));assert len(plan)==lessons[level]
 assert len(ids)==count
 assert [p['number'] for p in plan]==list(range(1,len(plan)+1))
 flattened=[i for p in plan for i in p['wordIds']]; assert len(flattened)==len(set(flattened))==len(ids) and set(flattened)==ids
 all_ids.extend(ids)
assert len(all_ids)==6938 and len(all_ids)==len(set(all_ids))
topics=json.loads((root/'data/german/advanced-topics-v15-1.json').read_text())['topics']
assert sum(len(q) for q in topics.values())==18
for level,units in topics.items():
 assert len(units)==6 and len(set(x['title'] for x in units))==6
 for t in units:
  assert len(t['passage'])>95 and len(t['summaryKa'])>40
  assert len(t['options'])==3 and t['answer'] in (0,1,2)
  assert len(t['glossary'])==3 and len(t['writingPrompt'])>12 and len(t['speakingPrompt'])>12
edits=json.loads((root/'data/german/qa-edits-v15-1.json').read_text())['entries']
assert len(edits)==18
qa=json.loads((root/'data/german/qa-summary-v15-1.json').read_text());assert qa['total']==6938 and qa['editedExamples']==18
for e in edits:
 d={w['id']:w for w in json.loads((root/f'data/german/{e["level"]}.json').read_text())}
 assert d[e['id']]['example']==e['after']['example'] and d[e['id']]['examplePhonetic']==''
for f in (root/'js').rglob('*.js'):
 r=subprocess.run(['node','--check',str(f)],text=True,capture_output=True)
 assert r.returncode==0,(str(f),r.stderr[:300])
assert subprocess.run(['node','--check',str(root/'sw.js')]).returncode==0
sw=(root/'sw.js').read_text();assert 'linguaos-v162-static' in sw  # V16.1 cache revision
assert 'v15-1-advanced-topics.css' in sw and 'lesson-topic-v15-1.js' in sw
assert 'lesson-topic-v15-1' in (root/'js/pages/lesson-player.js').read_text()
css=(root/'css/v15-1-advanced-topics.css').read_text()
assert 'height:199px!important' in css and 'height:242px!important' in css
print('PASS: 6,938 words; 467 lessons; 18 distinct contextual topics; 18 selective QA edits; all JS modules syntactically valid')
