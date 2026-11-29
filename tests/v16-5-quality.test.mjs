import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {exampleQuality,isTemplateExample} from '../js/core/example-quality-v16-4.js';
const levels=['A1','A2','B1','B2','C1','C2'];
const expected={A1:0,A2:0,B1:330,B2:517,C1:743,C2:0};
let edited=0, other=0;
for(const level of levels){
 const entries=JSON.parse(await fs.readFile(new URL(`../data/german/${level}.json`,import.meta.url),'utf8'));
 const templates=entries.filter(x=>isTemplateExample(x.example));
 assert.equal(templates.length,expected[level],level);
 for(const w of entries){
  if(w.v165ExampleStatus){
   edited++;
   assert.equal(exampleQuality(w).kind,'edited_draft');
   assert(!isTemplateExample(w.example),w.id);
   assert(!w.examplePhonetic,w.id);
   assert(w.exampleKa&&w.example,w.id);
  }else if(isTemplateExample(w.example)){
   other++;assert.equal(exampleQuality(w).usable,false,w.id);
  }
 }
}
assert.equal(edited,303);assert.equal(other,1590);
assert.equal(exampleQuality({example:'Der Bericht behandelt eine Frage.',exampleKa:'ქართ'}).usable,false);
console.log('PASS V16.5 quality: 303 V16.5 editorial drafts still preserved, 1590 remaining templates safely identified (not certified text)');
