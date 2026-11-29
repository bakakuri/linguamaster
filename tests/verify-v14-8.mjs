/* Offline test against the real A2 grammar curriculum, lesson-player state and answer handling.
   API is mocked: this is not a live Android/Supabase acceptance test. */
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {grammarA2,a2Grammar} from '../js/data/lesson-grammar-a2.js';
import {grammarA1} from '../js/data/lesson-grammar-a1.js';
globalThis.window={addEventListener:()=>{}};
globalThis.document={addEventListener:()=>{},dispatchEvent:()=>true};
const {ensureGermanLevel,germanLesson,germanVocabulary}=await import('../js/data/german-course.js');
const {renderLessonPlayer,lessonPlayerAction,canCompleteLesson}=await import('../js/pages/lesson-player.js');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const levels=['A1','A2','B1','B2','C1','C2'];
assert.equal(grammarA1.length,20);assert.equal(grammarA2.length,20);
let nExamples=0,nTypes={choice:0,fill:0,order:0};
for(let number=1;number<=20;number++){
 const unit=a2Grammar('A2',number);
 assert(unit&&unit.title.length>8&&unit.intro.length>20&&unit.rule.length>15);
 assert.equal(unit.examples.length,3);
 for(const pair of unit.examples){assert.equal(pair.length,2);assert(pair.every(s=>s.length>5));nExamples++}
 assert.deepEqual(unit.questions.map(q=>q.type),['choice','fill','order']);
 for(const q of unit.questions){nTypes[q.type]++;
  assert(q.q.length>5&&q.why.length>10,`A2 ${number}: missing feedback`);
  if(q.type==='choice'){assert.equal(q.a.length,3);assert.equal(new Set(q.a).size,3);assert(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3)}
  if(q.type==='fill')assert(q.accepted.includes(q.correctText));
  if(q.type==='order')assert.equal(q.sentence,q.correctText);
 }
}
assert.equal(a2Grammar('A1',1),null);
const all=new Map();let total=0;
for(const level of levels){
 const words=JSON.parse(readFileSync(path.join(root,'data/german',`${level}.json`)));
 const plan=JSON.parse(readFileSync(path.join(root,'data/german',`lessons-${level}.json`)));
 assert.equal(plan.length,20);const known=new Set(words.map(w=>w.id));assert.equal(words.length,known.size);
 for(const lesson of plan){assert.equal(lesson.wordIds.length,15);assert(lesson.wordIds.every(id=>known.has(id)))}
 total+=words.length;all.set(level,plan);
}
assert.equal(total,6938);
const fetchCalls=[];
globalThis.fetch=async pathUrl=>{
 const name=String(pathUrl);fetchCalls.push(name);assert(name.startsWith('data/german/'));
 const bytes=readFileSync(path.join(root,name));
 return new Response(bytes,{status:200,headers:{'content-type':'application/json'}});
};
const classroom={
 practice:{outerHTML:'',querySelector:(selector)=>selector==='#a2-blank-1'?{value:classroom.fillValue}:null},
 quiz:{outerHTML:''},fillValue:'',
 querySelector:(selector)=>selector==='.lm-lesson-grammar-practice'?classroom.practice:selector==='.lm-lesson-quiz-body'?classroom.quiz:null
};
for(const level of ['A1','A2'])await ensureGermanLevel(level);
assert.equal(fetchCalls.length,4);
const first=renderLessonPlayer({level:'A2',lessonNumber:1});
assert(first.includes('გრამატიკის პრაქტიკა — 3 ფორმატი'));
assert(first.includes('lesson-grammar-token'));
assert(first.includes('a2-blank-1'));
assert(first.includes('შენი შეფასება'));
assert.equal(canCompleteLesson('A2',1),false);
const wordMap=new Map(germanVocabulary('A2').map(w=>[w.id,w]));
const vocabWords=germanLesson('A2',1).wordIds.map(id=>wordMap.get(id));
for(let i=0;i<5;i++){
 const wordIndex=[0,3,6,9,12][i];const position=(wordIndex+vocabWords[wordIndex].term.length)%3;
 assert(lessonPlayerAction('lesson-answer',{question:String(i),choice:String(position)},classroom,'A2',1).handled);
}
assert.equal(canCompleteLesson('A2',1),false);
const unit=a2Grammar('A2',1);
// Choice question: correct answer, typed gap, then word-order construction.
lessonPlayerAction('lesson-grammar-answer',{question:'0',choice:String(unit.questions[0].correct)},classroom,'A2',1);
classroom.fillValue=unit.questions[1].correctText;
lessonPlayerAction('lesson-grammar-check',{question:'1'},classroom,'A2',1);
const words=unit.questions[2].sentence.split(/\s+/);
for(let index=0;index<words.length;index++)lessonPlayerAction('lesson-grammar-token',{question:'2',token:String(index)},classroom,'A2',1);
lessonPlayerAction('lesson-grammar-check',{question:'2'},classroom,'A2',1);
assert.equal(canCompleteLesson('A2',1),true);
assert(classroom.quiz.outerHTML.includes('100% · 8/8'));
assert(classroom.quiz.outerHTML.includes('გაკვეთილის დასრულება და შენახვა'));
assert(!classroom.quiz.outerHTML.includes('disabled>გაკვეთილის დასრულება'));
// A1's earlier 2/2 grammar and 4/5 vocabulary gate must remain unchanged.
const a1Words=new Map(germanVocabulary('A1').map(w=>[w.id,w]));
const a1List=germanLesson('A1',1).wordIds.map(id=>a1Words.get(id));
for(let i=0;i<5;i++){
 const wi=[0,3,6,9,12][i];const position=(wi+a1List[wi].term.length)%3;
 lessonPlayerAction('lesson-answer',{question:String(i),choice:String(position)},classroom,'A1',1);
}
assert.equal(canCompleteLesson('A1',1),false);
for(let i=0;i<2;i++){
 const grammar=grammarA1[0].questions[i];
 lessonPlayerAction('lesson-grammar-answer',{question:String(i),choice:String(grammar.correct)},classroom,'A1',1);
}
assert.equal(canCompleteLesson('A1',1),true);
// Wrong answers can be retried without resetting the vocabulary section.
let second=renderLessonPlayer({level:'A2',lessonNumber:2});assert(second.includes('lesson-grammar-token'));
lessonPlayerAction('lesson-grammar-answer',{question:'0',choice:String((a2Grammar('A2',2).questions[0].correct+1)%3)},classroom,'A2',2);
lessonPlayerAction('lesson-grammar-retry',{},classroom,'A2',2);
assert(classroom.quiz.outerHTML.includes('0/3'));
const indexText=readFileSync(path.join(root,'index.html'),'utf8');
const sw=readFileSync(path.join(root,'sw.js'),'utf8');
assert(indexText.includes('v14-8-a2-assessment.css'));
assert(sw.includes('lesson-grammar-a2.js')&&sw.includes('v14-8-a2-assessment.css'));
assert(existsSync(path.join(root,'css/v14-8-a2-assessment.css')));
console.log(`PASS V14.8: ${grammarA2.length} A2 grammar units, ${nExamples} bilingual examples, ${Object.entries(nTypes).map(x=>x.join(':')).join(', ')}`);
console.log(`PASS curriculum: ${total} dictionary records and ${levels.length*20} unchanged lessons`);
console.log('PASS 5/5 vocabulary + 3/3 grammar, 3 response formats, end-of-lesson score, failure retry and offline asset manifest');
