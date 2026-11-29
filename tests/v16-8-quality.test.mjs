import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {exampleQuality,isTemplateExample} from '../js/core/example-quality-v16-4.js';
import {pronunciationQuality,sentencePronunciationQuality} from '../js/core/pronunciation-quality-v16-7.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const summary=JSON.parse(await fs.readFile(path.join(root,'docs/V16_8_AUDIT_SUMMARY.json')));
assert.equal(summary.counts.totalWords,6938);
let idSet=new Set(),templates=0,drafts=0,exampleSet=new Set();
let verifiedIPA=0;
for(const level of ['A1','A2','B1','B2','C1','C2']){
 const words=JSON.parse(await fs.readFile(path.join(root,`data/german/${level}.json`)));
 for(const w of words){
  assert(!idSet.has(w.id),'duplicate '+w.id); idSet.add(w.id);
  if(isTemplateExample(w.example))templates++;
  if(w.v168ExampleStatus){
   drafts++;
   assert(['B2','C1'].includes(level));
   assert(w.example.length>23 && w.exampleKa.length>14,w.id);
   assert(!w.examplePhonetic,w.id);
   assert(!exampleSet.has(w.example),'Repeated new sentence: '+w.id);
   exampleSet.add(w.example);
   const status=exampleQuality(w);
   assert(status.usable && status.kind==='edited_draft' && status.message.includes('V16.8'),w.id);
   assert.equal(sentencePronunciationQuality(w).status,'missing');
  }
  if(w.v168IPAScope){
   verifiedIPA++;
   const p=pronunciationQuality(w);
   assert.equal(p.status,'headword_checked');
   assert(p.message.includes('არტიკლის'));
   assert(!w.phoneticKa);
   assert(w.v168IPASource.startsWith('https://www.duden.de/'));
  }
 }
}
assert.equal(idSet.size,6938);
assert.equal(templates,0);
assert.equal(drafts,1100);
assert.equal(verifiedIPA,2);
console.log('PASS V16.8 JS quality: 6,938 unique entries; 0 pattern-recognized legacy templates; 1,100 labeled drafts; 2 headword-only IPA sources');
