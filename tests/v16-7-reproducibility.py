#!/usr/bin/env python3
"""Rebuild V16.7 data from exact V16.6 ZIP; compare byte-for-byte."""
from pathlib import Path
import hashlib,zipfile,shutil,subprocess,tempfile,json
R=Path(__file__).resolve().parents[1]
source=Path('/mnt/data/LinguaOS_V16_6_GERMAN_EDITORIAL.zip')
assert source.is_file(),source
levels=['A1','A2','B1','B2','C1','C2']
original_files=[f'data/german/{l}.json' for l in levels]+[f'data/german/lessons-{l}.json' for l in levels]+['data/german/manifest.json']
outputs=['data/german/B1.json','data/german/B2.json','data/german/C1.json','data/german/manifest.json',
 'data/german/linguistic-edits-v16-7.json','docs/V16_7_AUDIT_SUMMARY.json',
 'docs/V16_7_REMAINING_TEMPLATES.csv','docs/V16_7_PRONUNCIATION_GAPS.csv','docs/V16_7_IPA_VARIANT_QUEUE.csv']
with tempfile.TemporaryDirectory(prefix='lingua-v167-repro-') as tmp:
 tmp=Path(tmp)
 with zipfile.ZipFile(source) as z:
  for rel in original_files:
   matches=[k for k in z.namelist() if k.endswith('/'+rel)]
   assert len(matches)==1,(rel,matches)
   dest=tmp/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(z.read(matches[0]))
 for rel in ['tools/apply_v16_7_edits.py','tools/audit_v16_7.py','tools/linguistic_patterns_v16.py','editorial/v16_7/curated.tsv']:
  dest=tmp/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(R/rel,dest)
 for executable in ['tools/apply_v16_7_edits.py','tools/audit_v16_7.py']:
  p=subprocess.run(['python',str(tmp/executable)],cwd=tmp,capture_output=True,text=True)
  assert p.returncode==0,(executable,p.stderr,p.stdout)
 digests={}
 for rel in outputs:
  a=(R/rel).read_bytes();b=(tmp/rel).read_bytes()
  assert a==b,f'Non-deterministic result: {rel}'
  digests[rel]=hashlib.sha256(a).hexdigest()
 result={'baseZip':source.name,'generatedVersion':'16.7','byteIdentical':True,
  'filesCompared':len(digests),'sha256':digests}
 (R/'docs/V16_7_REPRODUCIBILITY.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print('PASS deterministic regeneration of',len(digests),'generated data/review files from pristine V16.6 ZIP')
