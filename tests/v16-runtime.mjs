/* Node ESM loader and data contract test. No user account, network or database. */
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.fetch=async location=>{
  const rel=String(location).replace(/^\.?\//,'');
  assert(!rel.includes('..'));
  const data=await fs.readFile(path.join(root,rel));
  return {ok:true,json:async()=>JSON.parse(data.toString('utf8'))};
};
const course=await import('../js/data/german-course.js');
let total=0;
for(const level of course.cefrLevels){
 const words=await course.ensureGermanLevel(level), info=course.germanCurriculum(level);
 assert(info && info.canDo && Object.keys(info.canDo).length===6);
 assert(info.modules.length>1);
 assert(info.modules[0].fromLesson===1);
 assert(info.modules.at(-1).toLesson===course.germanLessonCount(level));
 for(let i=1;i<=course.germanLessonCount(level);i++){
  const l=course.germanLesson(level,i);
  assert(l.curriculum?.moduleId && l.curriculum?.sourceIndexPreserved);
  assert(l.curriculum.vocabularyExamples.every(t=>l.wordIds.some(k=>words.find(w=>w.id===k)?.term===t)));
  assert(info.modules.find(m=>m.id===l.curriculum.moduleId && m.fromLesson<=i && m.toLesson>=i));
 }
 total+=course.germanLessonCount(level);
 console.log('PASS',level,words.length,'words',info.modules.length,'modules',course.germanLessonCount(level),'lessons');
}
assert.equal(total,467);
console.log('PASS V16 ESM runtime, metadata and all lesson mappings');
