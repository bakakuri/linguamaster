import assert from 'node:assert/strict';
import {findGermanGrammarIssues, RULE_VERSION,RULE_COUNT} from '../supabase/functions/lm-writing-feedback/grammar.mjs';
import {analyzeWriting} from '../supabase/functions/lm-writing-feedback/engine.mjs';

// Hand-curated NATURAL German sentences. Labels are curated for exact target patterns,
// not a gold-standard assessment of all German grammar. This is not CEFR validation.
const wrong=[
 'Ich haben Hunger.','Ich bist müde.','Ich ist bereit.','Ich sind heute hier.','Ich seid sehr froh.',
 'Du bin zu spät.','Du ist nett.','Du haben ein Fahrrad.','Du hat keine Zeit.','Du seid neugierig.',
 'Wir ist fertig.','Wir bist heute schnell.','Wir habe Hunger.','Wir seid gute Freunde.',
 'Ihr sind heute sehr ruhig.','Ihr ist schon hier.','Ihr haben schöne Bücher.','Ihr hat ein Auto.',
 'Er haben ein Problem.','Er bin Lehrer.','Er seid müde.','Er sind jetzt zu Hause.',
 'Es haben geregnet.','Es bist eine gute Idee.','Es bin zu spät.',
 'Ich gehe mit der Mann zum Bahnhof.','Sie kommt mit den Mann.','Ich rede mit ein Mann.',
 'Bei der Mann ist es laut.','Bei den Mann ist ein Hund.','Ich wohne bei ein Mann.',
 'Das Paket ist von den Mann.','Das Geschenk ist von ein Mann.','Ich gehe zu der Mann.',
 'Das ist für dem Mann.','Das ist für der Mann.','Ich habe es für ein Mann gekauft.',
 'Ohne dem Mann ist es schwierig.','Ohne der Mann gehen wir nicht.','Sie kommen ohne ein Mann.',
 'Ich habe gegangen.','Er hat gestern gegangen.','Wir haben heute gegangen.',
 'Ich habe nach Berlin gefahren.','Du hast nach Hamburg geflogen.','Sie hat nach Hause gekommen.',
 'Ich habe gestern nach Berlin gefahren.','Er hat heute nach München gegangen.',
 'Wir sind geg eht.'.replace('geg eht','gegeht'),
 'Ich muss zu lernen.','Er kann zu arbeiten.','Du sollst zu gehen.',
 'Ich weiß das du recht hast.','Ich glaube das er kommt.','Ich hoffe das wir gewinnen.',
];
const correct=[
 'Ich habe Hunger.','Ich bin müde.','Ich bin bereit.','Ich bin heute hier.','Ich bin sehr froh.',
 'Du bist zu spät.','Du bist nett.','Du hast ein Fahrrad.','Du hast keine Zeit.','Du bist neugierig.',
 'Wir sind fertig.','Wir sind heute schnell.','Wir haben Hunger.','Wir sind gute Freunde.',
 'Ihr seid heute sehr ruhig.','Ihr seid schon hier.','Ihr habt schöne Bücher.','Ihr habt ein Auto.',
 'Er hat ein Problem.','Er ist Lehrer.','Er ist müde.','Er ist jetzt zu Hause.',
 'Es hat geregnet.','Es ist eine gute Idee.','Es ist zu spät.',
 'Ich gehe mit dem Mann zum Bahnhof.','Sie kommt mit dem Mann.','Ich rede mit einem Mann.',
 'Bei dem Mann ist es laut.','Bei dem Mann ist ein Hund.','Ich wohne bei einem Mann.',
 'Das Paket ist von dem Mann.','Das Geschenk ist von einem Mann.','Ich gehe zu dem Mann.',
 'Das ist für den Mann.','Ich habe es für einen Mann gekauft.','Ohne den Mann ist es schwierig.',
 'Ohne den Mann gehen wir nicht.','Sie kommen ohne einen Mann.',
 'Ich bin gegangen.','Er ist gestern gegangen.','Wir sind heute gegangen.',
 'Ich bin nach Berlin gefahren.','Du bist nach Hamburg geflogen.','Sie ist nach Hause gekommen.',
 'Ich bin gestern nach Berlin gefahren.','Er ist heute nach München gegangen.',
 'Wir sind gegangen.','Ich muss lernen.','Er kann arbeiten.','Du sollst gehen.',
 'Ich weiß, dass du recht hast.','Ich glaube, dass er kommt.','Ich hoffe, dass wir gewinnen.',
 // Crucial subordinate infinitives and transitive-motion controls: do not flag.
 'Das ist alles, was ich haben muss.','Die Bücher, die du haben möchtest, sind ausverkauft.',
 'Ich habe den Wagen nach Berlin gefahren.','Er hat das Kind nach Hause gefahren.',
 'Der Mann hat einen Hund und seine Tochter hat eine Katze.',
 'Es gibt jemanden, der bei der Frau bleibt.',
 'Wenn wir mehr Zeit haben, können wir zusammen lernen.',
 'Die Forscher, die wir haben möchten, arbeiten in Berlin.',
 'Ich weiß, dass du kommen kannst.','Sie sagt, dass ich arbeiten muss.',
 'Ich denke, dass du das Buch lesen solltest.',
 'Bei der Frau steht ein Tisch.','Sie spricht mit der Lehrerin.',
 'Ich bin nach Wien gefahren, weil ich dort arbeite.',
];
let tp=0,fn=0,tn=0,fp=0;
const errors=[];
for (const sentence of wrong) {
 const hits=findGermanGrammarIssues(sentence);if(hits.length){tp++;
  for(const hit of hits){assert.equal(sentence.slice(hit.start,hit.end),hit.original);assert.ok(hit.rule_id);assert.equal(hit.confidence_label,'rule_match');}
 }else{fn++;errors.push('MISS: '+sentence)}
}
for (const sentence of correct) {
 const hits=findGermanGrammarIssues(sentence);if(!hits.length)tn++;else{fp++;errors.push('FALSE ALERT: '+sentence+' -> '+hits.map(h=>h.rule_id).join(','))}
}
const natural='Ich weiß, dass du nach Berlin gefahren bist. Ich freue mich, weil wir das zusammen geschafft haben.';
const analysis=analyzeWriting(natural,'B2','lesson-1');
assert.equal(analysis.rubric_scores,null);assert.equal(analysis.grammar_matches.length,0);
assert.ok(analysis.grammar_rules_version);assert.ok(RULE_COUNT>=45);
const pct=(n,d)=>d?Math.round(10000*n/d)/100:null;
console.log(JSON.stringify({rule_version:RULE_VERSION,rule_count:RULE_COUNT,test_sentences:wrong.length+correct.length,
 wrong:wrong.length,correct:correct.length,tp,fn,tn,fp,precision_percent:pct(tp,tp+fp),recall_percent:pct(tp,tp+fn),errors},null,2));
if(errors.length)process.exitCode=1;
