import assert from 'node:assert/strict';
import {compareRecognizedWords as c} from '../js/core/assessment-contract-v15-1.js';
const exact=c('Guten Morgen!','Guten Morgen');
assert.equal(exact.textMatchPercent,100);assert.equal(exact.matched,2);
const missing=c('Ich komme morgen nach Hause','Ich komme nach Hause');
assert.equal(missing.missing,1);assert(missing.steps.some(x=>x.kind==='missing'&&x.expected==='morgen'));
const extra=c('Guten Morgen','Guten schönen Morgen');assert.equal(extra.extra,1);
const different=c('Ich gehe heute','Ich komme heute');assert.equal(different.substituted,1);
const none=c('Hallo','');assert.equal(none.textMatchPercent,0);
for(const a of [exact,missing,extra,different,none]){
 assert.equal(a.acousticScore,null);assert.equal(a.pronunciationEvaluated,false);
 assert(a.wordErrorRate===null||a.wordErrorRate>=0)
}
console.log('PASS 5 transcript alignment scenarios; no invented acoustic score');
