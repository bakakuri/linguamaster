import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.fetch=async url=>{
 const file=path.join(ROOT,String(url).replace(/^\.\//,''));
 try{const text=await fs.readFile(file,'utf8');return {ok:true,json:async()=>JSON.parse(text),text:async()=>text};}
 catch(e){return {ok:false,status:404,json:async()=>{throw e;}}}
};
const course=await import('../js/data/german-course.js');
for(const level of course.cefrLevels)await course.ensureGermanLevel(level);
const {renderLessonPlayer}=await import('../js/pages/lesson-player.js');
const {renderVocabulary}=await import('../js/pages/vocabulary.js');
for(const id of ['de-b2-0530','de-b2-0821','de-b2-0952','de-c1-0609','de-c1-0840','de-c1-1411','de-c1-1651']){
 const level=id.split('-')[1].toUpperCase();
 const w=course.germanVocabulary(level).find(x=>x.id===id);
 assert(w?.v168ExampleStatus,id);
 const lesson=Array.from({length:course.germanLessonCount(level)},(_,i)=>course.germanLesson(level,i+1)).find(p=>p.wordIds.includes(id));
 assert(lesson,id);
 const html=renderLessonPlayer({level,lessonNumber:lesson.number});
 assert(html.includes(w.example) && html.includes(w.exampleKa),`example text not visible: ${id}`);
 assert(html.includes('V16.8') && html.includes('დამოწმება'),`draft disclaimer not visible: ${id}`);
 if(w.v168IPAScope){
  assert(html.includes('Duden') && html.includes('მხოლოდ სიტყვის'),id);
 }
}
const html=await renderVocabulary();
assert(html.includes('vocab') && html.includes('v164-quality-note'));
console.log('PASS V16.8: B2/C1 examples rendered with Georgian translations and draft disclosure; Duden headword-only IPA label; vocabulary screen HTML');
