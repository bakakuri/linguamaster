import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {buildAdaptivePlan,CEFR} from '../js/core/adaptive-learning-v176.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const start=performance.now(),placement=JSON.parse(await fs.readFile(path.join(root,'data/german/placement-v18.json'),'utf8'));
assert.equal(placement.version,'18.2');assert.equal(placement.questions.length,18);
let count=0,lessons=0,bytes=0;
for(const level of CEFR){const words=JSON.parse(await fs.readFile(path.join(root,`data/german/${level}.json`),'utf8'));
 const plan=JSON.parse(await fs.readFile(path.join(root,`data/german/lessons-${level}.json`),'utf8'));
 bytes+=(await fs.stat(path.join(root,`data/german/${level}.json`))).size;count+=words.length;lessons+=plan.length;
 const ids=new Set(words.map(w=>w.id));assert.equal(ids.size,words.length);
 for(const p of plan)assert(p.wordIds.every(id=>ids.has(id)),`Missing ${level} word for lesson ${p.number}`);
 const questions=placement.questions.filter(q=>q.level===level);assert.equal(questions.length,3);
 for(const q of questions){assert(words.some(w=>w.id===q.id.slice(level.length+1)&&w.term===q.term&&w.translation===q.answer));assert(q.options.includes(q.answer));}
 const t=performance.now();const adaptive=buildAdaptivePlan({words,level,dailyGoal:15,now:Date.UTC(2026,10,29)});
 assert(adaptive.newWords.length<=12);assert(performance.now()-t<1500,`${level} planning unexpectedly slow`);
}
assert.equal(count,6938);assert.equal(lessons,467);
const raw=await fs.readFile(path.join(root,'sw.js'),'utf8');const items=[...raw.matchAll(/"(\.\/[^" ]+)"/g)].map(x=>x[1]);
for(const item of items)assert((await fs.stat(path.join(root,item))).isFile(),`Worker precache missing ${item}`);
const sampleSize=(await fs.stat(path.join(root,'data/german/placement-v18.json'))).size;
assert(sampleSize<8000);assert(sampleSize*100<bytes,`Placement deck too large: ${sampleSize}/${bytes}`);
console.log(`PASS data ${count} words, ${lessons} lessons, 18 grounded CEFR questions, ${items.length} precache files`);
console.log(`PASS performance ${Math.round(performance.now()-start)} ms validation; placement ${sampleSize} bytes vs ${bytes} dictionary bytes (${Math.round(100*sampleSize/bytes*100)/100}%)`);
