import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.fetch=async target=>{
 const bytes=await fs.readFile(path.join(root,String(target).replace(/^\.\//,'')));
 return {ok:true,json:async()=>JSON.parse(bytes.toString('utf8'))};
};
const course=await import('../js/data/german-course.js');
for(const level of course.cefrLevels)await course.ensureGermanLevel(level);
const {renderLessonPlayer}=await import('../js/pages/lesson-player.js');
const {renderVocabulary}=await import('../js/pages/vocabulary.js');
for(const [lv,id] of [['B1','de-b1-0147'],['B2','de-b2-0383'],['C1','de-c1-1672'],['C2','de-c2-0405']]){
 const entry=course.germanVocabulary(lv).find(w=>w.id===id);
 assert(entry?.v166ExampleStatus,id);
 const lesson=Array.from({length:course.germanLessonCount(lv)},(_,i)=>course.germanLesson(lv,i+1)).find(l=>l.wordIds.includes(id));
 assert(lesson,id);
 const html=renderLessonPlayer({level:lv,lessonNumber:lesson.number});
 assert(html.includes(entry.example),`${id}: draft should be visible`);
 assert(html.includes(entry.exampleKa),`${id}: Georgian translation should be visible`);
 assert(html.includes('V16.6'),`${id}: independent review notice`);
 assert(!entry.examplePhonetic,`${id}: unverified sentence IPA should be cleared`);
 if(entry.v166DictionarySource)assert(html.includes('არტიკლის გარეშე')||html.includes('IPA ჯერ გადასამოწმებელია'),id);
}
const {isTemplateExample}=await import('../js/core/example-quality-v16-4.js');
const other=course.germanVocabulary('C1').find(w=>isTemplateExample(w.example));
assert(other,'An unedited C1 template remains and must not display as a natural sentence');
const lesson=Array.from({length:course.germanLessonCount('C1')},(_,i)=>course.germanLesson('C1',i+1)).find(l=>l.wordIds.includes(other.id));
const html=renderLessonPlayer({level:'C1',lessonNumber:lesson.number});
assert(html.includes('ძველი მაგალითი შაბლონურია'));
assert(!html.includes(other.example));
const vocab=await renderVocabulary();assert(vocab.includes('v164-quality-note'));
console.log('PASS V16.6 HTML render smoke: contextual examples in four levels, IPA scope notice, remaining C1 placeholder hidden, vocabulary functional');
