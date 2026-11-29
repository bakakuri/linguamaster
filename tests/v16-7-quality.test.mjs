import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {isTemplateExample, exampleQuality} from '../js/core/example-quality-v16-4.js';
import {pronunciationQuality,sentencePronunciationQuality} from '../js/core/pronunciation-quality-v16-7.js';
const expectedRemaining={A1:0,A2:0,B1:0,B2:438,C1:662,C2:0};
const expectedEdited={A1:0,A2:0,B1:330,B2:79,C1:81,C2:0};
for(const level of Object.keys(expectedRemaining)){
 const words=JSON.parse(await fs.readFile(new URL(`../data/german/${level}.json`,import.meta.url),'utf8'));
 assert.equal(words.filter(w=>isTemplateExample(w.example)).length,expectedRemaining[level],level);
 assert.equal(words.filter(w=>w.v167ExampleStatus).length,expectedEdited[level],level);
 for(const w of words){
  if(w.v167ExampleStatus){
   assert.equal(exampleQuality(w).kind,'edited_draft');
   assert.equal(exampleQuality(w).usable,true);
   assert(w.example&&w.exampleKa&&!w.examplePhonetic&&!isTemplateExample(w.example));
   assert.equal(sentencePronunciationQuality(w).status,'missing');
  }
  if(isTemplateExample(w.example))assert.equal(exampleQuality(w).usable,false,w.id);
  if(w.v167HeadwordSource){
   assert.equal(pronunciationQuality(w).status,'pending');
   assert(!w.phonetic&&!w.phoneticKa);
  }
 }
}
assert.equal(exampleQuality({example:'Wir sprechen heute über die Stadt.',exampleKa:'ქალაქი',v167ExampleStatus:'draft'}).usable,false);
assert.equal(pronunciationQuality({phonetic:'/das/'}).status,'source_unverified');
assert.equal(pronunciationQuality({phonetic:'/ʃpʁaːx/',v166IPAScope:'headword_only_no_article'}).status,'headword_checked');
console.log('PASS V16.7: 490 per-ID bilingual examples, 7 revised source forms, 1,100 blocked recognizable templates, transparent phonetic metadata');
