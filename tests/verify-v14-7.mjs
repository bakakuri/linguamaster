/* V14.7 curriculum assertions: source vocabulary is unchanged, editorial A1 enrichment is complete. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {grammarA1,a1Grammar} from '../js/data/lesson-grammar-a1.js';
import {a1Dialogue} from '../js/data/lesson-dialogues.js';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
assert.equal(grammarA1.length,20);
const levels=['A1','A2','B1','B2','C1','C2'];
let total=0;
for(const level of levels){
 const words=JSON.parse(readFileSync(path.join(base,'data/german',level+'.json')));
 const lessons=JSON.parse(readFileSync(path.join(base,'data/german',`lessons-${level}.json`)));
 const ids=new Set(words.map(w=>w.id));
 assert.equal(ids.size,words.length,`${level}: duplicate IDs`);
 assert.equal(lessons.length,20,`${level}: lesson count`);
 for(const lesson of lessons){
  assert.equal(lesson.wordIds.length,15,`${level}: lesson ${lesson.number} word count`);
  assert.equal(new Set(lesson.wordIds).size,15,`${level}: duplicate terms in lesson ${lesson.number}`);
  assert(lesson.wordIds.every(id=>ids.has(id)),`${level}: missing word ID in lesson ${lesson.number}`);
 }
 total+=words.length;
}
assert.equal(total,6938);
let examples=0,questions=0,dialogueLines=0;
for(let n=1;n<=20;n++){
 const entry=a1Grammar('A1',n),dialogue=a1Dialogue('A1',n);
 assert(entry&&dialogue,`A1 lesson ${n} missing grammar or dialogue`);
 for(const prop of ['title','intro','rule'])assert(entry[prop]?.length>5,`A1 lesson ${n} missing ${prop}`);
 assert.equal(entry.examples.length,3);
 assert.equal(entry.questions.length,2);
 assert.equal(dialogue.lines.length,4);
 for(const pair of entry.examples){assert.equal(pair.length,2);assert(pair.every(s=>s.length>=3))}
 for(const item of entry.questions){
  assert.equal(item.a.length,3);
  assert.equal(new Set(item.a).size,3,`A1 lesson ${n} has duplicate choices`);
  assert(Number.isInteger(item.correct)&&item.correct>=0&&item.correct<3);
  assert(item.why.length>=8,'correct answer needs feedback');
 }
 for(const line of dialogue.lines){assert(line.length===3);assert(line.every(s=>s.length>=2))}
 examples+=entry.examples.length;questions+=entry.questions.length;dialogueLines+=dialogue.lines.length;
}
assert.equal(a1Grammar('A2',1),null);
console.log(`PASS V14.7: ${total} unchanged vocabulary records, 120 valid lesson plans`);
console.log(`PASS editorial A1: 20 grammar units, ${examples} examples, ${questions} questions, ${dialogueLines} dialogue lines`);
console.log('PASS answer indexes, unique distractors, dialogue translations and non-A1 scoping');
