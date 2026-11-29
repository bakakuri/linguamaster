#!/usr/bin/env python3
"""Regenerate V16.8 data from the previous untouched release ZIP."""
import json
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/LinguaOS_V16_7_GERMAN_REVIEW.zip')
GENERATED=['data/german/B2.json','data/german/C1.json','data/german/manifest.json','data/german/linguistic-edits-v16-8.json']
with tempfile.TemporaryDirectory(prefix='lingua_v168_repro_') as t,zipfile.ZipFile(SOURCE) as z:
 temp=Path(t)
 old_names=z.namelist()
 for relative in ('data/german/B2.json','data/german/C1.json','data/german/manifest.json'):
  matching=[name for name in old_names if name.endswith('/'+relative)]
  assert len(matching)==1,(relative,matching)
  dest=temp/relative;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(z.read(matching[0]))
 for relative in ('tools/apply_v16_8_edits.py','tools/linguistic_patterns_v16.py','editorial/v16_8/curated.tsv'):
  dest=temp/relative;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/relative,dest)
 proc=subprocess.run([sys.executable,str(temp/'tools/apply_v16_8_edits.py')],cwd=temp,text=True,capture_output=True)
 assert proc.returncode==0,(proc.stdout,proc.stderr)
 for relative in GENERATED:
  original=(ROOT/relative).read_bytes();regenerated=(temp/relative).read_bytes()
  assert original==regenerated,f'Non-reproducible output: {relative}'
 print('PASS V16.8 clean V16.7 regeneration: byte-identical 2 dictionaries, manifest, and change log')
