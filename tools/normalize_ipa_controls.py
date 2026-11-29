"""Remove only invisible Unicode formatting characters from IPA strings.
Preserves terms, IDs, translations, example sentences, and all visible phonetic glyphs.
Writes a fully reversible log. Idempotent.
"""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]/'data'/'german'
controls=re.compile(r'[\u200b-\u200f\ufeff]')
changes=[]
for level in ['A1','A2','B1','B2','C1','C2']:
 p=root/f'{level}.json';words=json.loads(p.read_text(encoding='utf-8'))
 changed=False
 for w in words:
  phon=str(w.get('phonetic') or '')
  cleaned=controls.sub('',phon)
  if cleaned!=phon:
   changes.append({'level':level,'id':w['id'],'before':phon,'after':cleaned})
   w['phonetic']=cleaned;changed=True
 if changed:
  p.write_text(json.dumps(words,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(root/'qa-normalizations-v14-4.json').write_text(json.dumps({'reason':'Invisible Unicode formatting characters only; no linguistic correction','changes':changes},ensure_ascii=False,indent=2),encoding='utf-8')
print('IPA strings normalized:',len(changes))
