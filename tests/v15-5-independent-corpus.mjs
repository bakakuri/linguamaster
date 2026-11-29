import assert from 'node:assert/strict';
import fs from 'node:fs';
import {findGermanGrammarIssues,RULE_COUNT,RULE_VERSION} from '../supabase/functions/lm-writing-feedback/grammar.mjs';
const path=new URL('../data/assessment/v15-5-independent-corpus.json',import.meta.url);
const corpus=JSON.parse(fs.readFileSync(path,'utf8'));
assert.ok(corpus.cases.length>=190);
const counts={tp:0,fn:0,fp:0,tn:0};const misses=[];
for(const c of corpus.cases){
 const hits=findGermanGrammarIssues(c.text),reported=hits.length>0;
 if(c.label==='target_error'){counts[reported?'tp':'fn']++;if(!reported)misses.push(c.text)}
 else {counts[reported?'fp':'tn']++;if(reported)misses.push(c.text+' -> '+hits.map(x=>x.rule_id).join(','))}
 for(const hit of hits){assert.equal(c.text.slice(hit.start,hit.end),hit.original);assert.ok(hit.rule_id)}
}
const precision=counts.tp+counts.fp?counts.tp/(counts.tp+counts.fp):null;
const recall=counts.tp+counts.fn?counts.tp/(counts.tp+counts.fn):null;
const specificity=counts.tn+counts.fp?counts.tn/(counts.tn+counts.fp):null;
const result={rule_version:RULE_VERSION,rule_count:RULE_COUNT,total:corpus.cases.length,
  wrong:counts.tp+counts.fn,clean:counts.tn+counts.fp,...counts,precision,sensitivity:recall,specificity,exceptions:misses};
console.log(JSON.stringify(result,null,2));
if(misses.length)process.exitCode=1;
