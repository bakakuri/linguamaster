import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.fetch=async target=>{
 const bytes=await fs.readFile(path.join(root,String(target).replace(/^\.\//,'')));
 return {ok:true,json:async()=>JSON.parse(bytes.toString('utf8'))};
};
const c=await import('../js/data/german-course.js');
for(const lv of c.cefrLevels)await c.ensureGermanLevel(lv);
const {renderLessonPlayer}=await import('../js/pages/lesson-player.js');
const {renderVocabulary}=await import('../js/pages/vocabulary.js');
function htmlFor(lv,id){
 const w=c.germanVocabulary(lv).find(w=>w.id===id);
 assert(w,id);
 const lesson=Array.from({length:c.germanLessonCount(lv)},(_,i)=>c.germanLesson(lv,i+1)).find(l=>l.wordIds.includes(id));
 assert(lesson,id);
 return {w,html:renderLessonPlayer({level:lv,lessonNumber:lesson.number})};
}
for(const [lv,id] of [['B1','de-b1-0133'],['B2','de-b2-0176'],['C1','de-c1-0160'],['C2','de-c2-0226']]){
 const {w,html}=htmlFor(lv,id);
 assert(w.v165ExampleStatus,id);
 assert(html.includes(w.example),`missing German example: ${id}`);
 assert(html.includes('V16.5'),`missing editorial status: ${id}`);
 assert(html.includes(w.term),`missing word title: ${id}`);
 assert(!w.examplePhonetic,id);
}
const {isTemplateExample}=await import('../js/core/example-quality-v16-4.js');
const templateWord=c.germanVocabulary('B1').find(w=>isTemplateExample(w.example));
assert(templateWord,'expected an unedited B1 template');
const leftover=htmlFor('B1',templateWord.id);
assert(leftover.html.includes('ძველი მაგალითი შაბლონურია'));
assert(!leftover.html.includes(leftover.w.example));
const v=await renderVocabulary();
assert(v.includes('v164-quality-note'));
console.log('PASS V16.5 static HTML: B1-C2 new examples, status note, unedited warning, vocabulary page');
