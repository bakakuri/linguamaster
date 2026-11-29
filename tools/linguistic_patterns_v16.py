"""Read-only V16 legacy template recognizer shared by offline editorial scripts.
Regex classification is a screening heuristic, not a grammar or meaning validator.
"""
import re
PATTERNS=[
 r'^Wir sprechen heute über .+\.$',r'^(?:Der|Die|Das) .+ wurde im Bericht erwähnt\.$',
 r'^Der Bericht behandelt .+\.$',r'^Im Text wird (?:der Begriff|der Ausdruck|das Wort|das Adjektiv|das Verb)',
 r'^Im (?:Unterricht|Deutschkurs) besprechen wir (?:das|den) (?:Verb|Ausdruck|Begriff|Wort)',
 r'^In (?:dem|diesem) Text wird (?:das|der) .+verwendet',
 r'^Das (?:Adjektiv|Verb|Wort) .+ wird in diesem Text verwendet\.$',
 r'^Das ist [\wÄÖÜäöüß-]+\.$',r'^Die Person ist [\wÄÖÜäöüß-]+\.$',
 r'^Die Darstellung wirkt [\wÄÖÜäöüß-]+\.$',r'^Wir lernen heute den Ausdruck ',
 r'^Der Satz ist hier\.$',r'^Ich sage .+\.$',r'^Im Text kommt der Ausdruck ',
 r'^(?:Der|Die|Das) [\wÄÖÜäöüß-]+ ist wichtig\.$'
]
REGEX=[re.compile(p,re.I) for p in PATTERNS]
def is_template(sentence):
 return any(pattern.search(sentence or '') for pattern in REGEX)
