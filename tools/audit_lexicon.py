from pathlib import Path
import json,csv,re,collections
root=Path(__file__).resolve().parents[1]/'data'/'german'
levels=['A1','A2','B1','B2','C1','C2']
flags=[]
summary={'origin':'User-provided lexicon, NOT independent CEFR or pronunciation validation', 'levels':{},'total':0,'flags':{},'explanation':{'ipa_contains_format_controls':'Invisible zero-width joiners / formatting characters embedded in IPA; needs review', 'generic_example':'The sample is a meta-language statement or generic placeholder instead of a natural usage sentence', 'missing_example_phonetic':'Sample pronunciation is absent, not necessarily incorrect', 'exact_duplicate':'Same normalized term, part of speech and translation within a CEFR level', 'article_conflict':'Same lemma and translation appears with different nominative definite articles in the same level; could indicate ambiguity','foreign_ka_phonetic':'Georgian pronunciation approximation contains no Georgian characters'}}
for level in levels:
    words=json.loads((root/f'{level}.json').read_text())
    plans=json.loads((root/f'lessons-{level}.json').read_text())
    level_counts=collections.Counter(); identities={};noun_forms=collections.defaultdict(set)
    ids={w['id'] for w in words}
    assert len(ids)==len(words), 'duplicate IDs'
    used=set()
    assert len(plans)==20
    for lesson in plans:
        assert len(lesson['wordIds'])==15
        assert len(set(lesson['wordIds']))==15
        assert all(i in ids for i in lesson['wordIds'])
        assert not used.intersection(lesson['wordIds'])
        used.update(lesson['wordIds'])
    def flag(w,code,reason):
        flags.append({'level':level,'word_id':w.get('id'),'term':w.get('term'), 'translation':w.get('translation'), 'issue':code, 'note':reason})
        level_counts[code]+=1
    for word in words:
        term=str(word.get('term') or '').strip()
        pos=str(word.get('partOfSpeech') or '').strip()
        translation=str(word.get('translation') or '').strip()
        identity=(re.sub(r'\s+',' ',term.casefold()),pos.casefold(),translation.casefold())
        if identity in identities:flag(word,'exact_duplicate','Possible duplicate of '+identities[identity])
        identities[identity]=word['id']
        if not word.get('phonetic'):flag(word,'missing_word_ipa','No IPA phonetic')
        if not re.search(r'[ა-ჰ]',str(word.get('phoneticKa') or '')):flag(word,'foreign_ka_phonetic','Georgian approximation not present')
        if not word.get('example'):flag(word,'missing_example','Example missing')
        if not word.get('exampleKa'):flag(word,'missing_example_ka','Example translation missing')
        if not word.get('examplePhonetic'):flag(word,'missing_example_phonetic','Sentence phonetic not provided')
        ipa=str(word.get('phonetic') or '')
        if re.search(r'[\u200b-\u200f\ufeff]',ipa):flag(word,'ipa_contains_format_controls','IPA includes invisible Unicode formatting character')
        sentence=str(word.get('example') or '')
        if any(k in sentence for k in ['ist hier.','wurde im Bericht erwähnt.','Der Bericht behandelt','In dem Text wird','verbindet Satzteile.']):
            flag(word,'generic_example','Highly generic example; revise for natural usage')
        m=re.match(r'^(der|die|das)\s+(.+)$',term,re.I)
        if m and pos=='არსებითი სახელი':
            noun_forms[(m.group(2).strip().casefold(),translation.casefold())].add(m.group(1).casefold())
    suspects={name:sorted(v) for name,v in noun_forms.items() if len(v)>1}
    for w in words:
        m=re.match(r'^(der|die|das)\s+(.+)$',str(w.get('term') or ''),re.I)
        if m and (m.group(2).strip().casefold(),str(w.get('translation') or '').casefold()) in suspects:
            flag(w,'article_conflict','Competing articles: '+','.join(suspects[(m.group(2).strip().casefold(),str(w.get('translation') or '').casefold())]))
    summary['levels'][level]={'entries':len(words),'assigned_to_lessons':len(used),'unassigned':len(words)-len(used),'flag_counts':dict(sorted(level_counts.items()))}
    summary['total']+=len(words)
summary['flags']=dict(sorted(collections.Counter(f['issue'] for f in flags).items()))
summary['flagged_entries']=len(set((f['level'],f['word_id']) for f in flags))
summary['total_flags']=len(flags)
(root/'qa-review-v14-4.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
with (root/'qa-review-v14-4.csv').open('w',newline='',encoding='utf-8-sig') as fo:
    writer=csv.DictWriter(fo,fieldnames=['level','word_id','term','translation','issue','note']);writer.writeheader();writer.writerows(flags)
print(json.dumps(summary,ensure_ascii=False,indent=2))
