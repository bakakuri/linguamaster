import assert from 'node:assert/strict';
import {analyzeWriting} from '../supabase/functions/lm-writing-feedback/engine.mjs';
import {buildAssessmentEnvelope} from '../js/core/assessment-contract-v15-1.js';
assert.throws(()=>buildAssessmentEnvelope({mode:'writing',level:'B2',text:'Ein Text'}),/consent/i);
const essay='Obwohl dieses Thema schwierig ist, sehe ich viele Möglichkeiten. Einerseits brauchen wir klare Regeln, andererseits sollen alle Beteiligten ihre Ideen erklären. Deshalb halte ich eine ausführliche Diskussion für notwendig.';
for(const level of ['B2','C1','C2']){
 const out=analyzeWriting(essay,level,'1');
 assert.equal(out.status,'structure_checked');
 assert.equal(out.mode,'writing');
 assert.equal(out.rubric_scores,null);
 assert.equal(out.corrected_text,null);
 assert.equal(out.confidence,null);
 assert.equal(out.reviewer_type,'deterministic_grammar_rules_and_structure');
 assert.equal(out.checks.length,3);
 assert.ok(Array.isArray(out.grammar_matches));
 assert.ok(out.metrics.connectors>=2);
 assert.ok(out.evidence_spans.length>=2);
 assert.ok(!JSON.stringify(out).includes(essay));
}
assert.throws(()=>analyzeWriting('', 'B2'),/INVALID/);
assert.throws(()=>analyzeWriting('das ist', 'A1'),/INVALID/);
assert.throws(()=>analyzeWriting('x'.repeat(4100),'B2'),/INVALID/);
console.log('PASS V15.3 structural + narrow grammar rules, no CEFR grades, consent contract, text not echoed');
