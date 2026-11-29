import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.fetch=async target=>{
 const bytes=await fs.readFile(path.join(ROOT,String(target).replace(/^\.\//,'')));
 return {ok:true,json:async()=>JSON.parse(bytes.toString('utf8'))};
};
const course=await import('../js/data/german-course.js');
for(const level of course.cefrLevels)await course.ensureGermanLevel(level);
const {renderLessonPlayer}=await import('../js/pages/lesson-player.js');
const {isTemplateExample}=await import('../js/core/example-quality-v16-4.js');
const {renderVocabulary}=await import('../js/pages/vocabulary.js');
for(const id of ['de-b1-0321','de-b1-0478','de-b2-0482','de-b2-0489','de-c1-0271','de-c1-0283']){
 const level=id.split('-')[1].toUpperCase();
 const word=course.germanVocabulary(level).find(x=>x.id===id);
 assert(word?.v167ExampleStatus,id);
 const lesson=Array.from({length:course.germanLessonCount(level)},(_,i)=>course.germanLesson(level,i+1)).find(x=>x.wordIds.includes(id));
 assert(lesson,id);
 const html=renderLessonPlayer({level,lessonNumber:lesson.number});
 assert(html.includes(word.example) && html.includes(word.exampleKa),id);
 assert(html.includes('V16.7'),id);
 assert(html.includes('გადამოწმ'),id);
 if(word.v167HeadwordSource){
  assert(html.includes('ძველი IPA') && !word.phonetic,id);
 }
}
for(const level of ['B2','C1']){
 const unedited=course.germanVocabulary(level).find(w=>isTemplateExample(w.example));
 assert(unedited,level);
 const lesson=Array.from({length:course.germanLessonCount(level)},(_,i)=>course.germanLesson(level,i+1)).find(l=>l.wordIds.includes(unedited.id));
 const html=renderLessonPlayer({level,lessonNumber:lesson.number});
 assert(html.includes('შაბლონურია') && !html.includes(unedited.example));
}
const rendered=await renderVocabulary();
assert(rendered.includes('v164-quality-note'));
console.log('PASS V16.7 Node ESM/HTML render, edited examples and translations, source corrections, placeholders hidden, vocabulary view');
