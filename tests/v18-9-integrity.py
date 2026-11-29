from pathlib import Path
import zipfile,hashlib,json
root=Path(__file__).resolve().parents[1]
base=Path('/mnt/data/LinguaOS_V18_8_ADMIN_STUDIO.zip')
if not base.exists():
 print('SKIP external source ZIP unavailable');raise SystemExit(0)
with zipfile.ZipFile(base) as z:
 keep=[n for n in z.namelist() if n.startswith(('LinguaOS/data/','LinguaOS/assets/','LinguaOS/supabase/')) and not n.endswith('/')]
 for path in keep:
  current=root/path.removeprefix('LinguaOS/')
  assert current.exists(),path
  assert hashlib.sha256(current.read_bytes()).digest()==hashlib.sha256(z.read(path)).digest(),path
 print('PASS byte-identical source datasets, images and Supabase source files:',len(keep))
counts={x:len(json.loads((root/'data/german'/f'{x}.json').read_text())) for x in ['A1','A2','B1','B2','C1','C2']}
assert sum(counts.values())==6938,counts
print('PASS German lexical records',counts)
print('PASS source preservation; note runtime lessons also require curriculum validation tests')
