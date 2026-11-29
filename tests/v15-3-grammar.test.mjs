import assert from 'node:assert/strict';
import {findGermanGrammarIssues} from '../supabase/functions/lm-writing-feedback/grammar.mjs';
import {analyzeWriting} from '../supabase/functions/lm-writing-feedback/engine.mjs';
const examples=[
 ['Ich habe nach Berlin gefahren.','nach-berlin-perfect','bin'],
 ['Ich habe gegangen.','gehen-perfekt','bin'],
 ['Du bin hier.','present-du-bin','bist'],
 ['Ich haben Hunger.','present-ich-haben','habe'],
 ['Ich muss zu lernen.','modal-zu',''],
 ['Wir ist müde.','present-wir-ist','sind'],
 ['Ich spreche mit der Mann.','case-mit-der-mann','dem'],
 ['Das ist für dem Mann.','case-für-dem-mann','den'],
 ['Du hast mich gefragt. Ich bin gegangen.','',null],
 ['Ich bin nach Berlin gefahren. Ich muss lernen.','',null],
 ['Sie haben mich gefragt.','',null]
];
for(const [sentence,id,replacement] of examples){
 const issues=findGermanGrammarIssues(sentence);
 if(!id)assert.equal(issues.length,0,`${sentence} unexpected ${JSON.stringify(issues)}`);
 else assert(issues.some(x=>x.rule_id===id&&x.replacement===replacement),sentence+JSON.stringify(issues));
}
const result=analyzeWriting('Ich haben Hunger. Deshalb ich muss lernen.','B2','1');
assert.equal(result.rubric_scores,null);
assert.equal(result.mode,'writing');
assert.equal(result.status,'structure_checked');
assert(result.grammar_matches.some(x=>x.rule_id==='present-ich-haben'));
assert.equal(result.grammar_matches.every(x=>x.start>=0&&x.end<=60),true);
assert(!Object.hasOwn(result,'acoustic_score'));
console.log('PASS 11 positive/negative German grammar checks and server response contract');
