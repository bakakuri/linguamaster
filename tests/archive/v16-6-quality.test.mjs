import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {isTemplateExample,exampleQuality} from '../js/core/example-quality-v16-4.js';
const levels=['A1','A2','B1','B2','C1','C2'];
const remaining={A1:0,A2:0,B1:330,B2:517,C1:743,C2:0};
const edited={A1:0,A2:0,B1:195,B2:86,C1:90,C2:143};
let newDrafts=0,unreviewed=0;
for(const lv of levels){
 const words=JSON.parse(await fs.readFile(new URL(`../data/german/${lv}.json`,import.meta.url),'utf8'));
 assert.equal(words.filter(w=>isTemplateExample(w.example)).length,remaining[lv],lv);
 assert.equal(words.filter(w=>w.v166ExampleStatus).length,edited[lv],lv);
 for(const w of words){
  if(w.v166ExampleStatus){
   newDrafts++;assert.equal(exampleQuality(w).kind,'edited_draft',w.id);
   assert.equal(exampleQuality(w).usable,true,w.id);
   assert(!isTemplateExample(w.example)&&w.exampleKa&&w.examplePhonetic==='',w.id);
  }else if(isTemplateExample(w.example)){
   unreviewed++;assert.equal(exampleQuality(w).usable,false,w.id);
  }
 }
}
assert.equal(newDrafts,514);assert.equal(unreviewed,1590);
assert.equal(exampleQuality({example:'Die Person ist schwierig.',exampleKa:'დიახ',v166ExampleStatus:'draft'}).usable,false,'Template must override bad status');
for(const id of ['de-b1-0147','de-b2-0383','de-b2-0460']){
 const level=id.split('-')[1].toUpperCase();
 const words=JSON.parse(await fs.readFile(new URL(`../data/german/${level}.json`,import.meta.url),'utf8'));
 const w=words.find(x=>x.id===id);assert(w?.v166DictionarySource,id);
}
console.log('PASS V16.6 quality: 514 bilingual drafts, 1,590 recognized templates blocked, 3 dictionary records flagged, C2 zero known templates');
