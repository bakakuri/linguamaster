/** V17.3 responsive vocabulary and trimmed lesson page: no live credentials. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const originalFetch=globalThis.fetch;
globalThis.fetch=async uri=>{
 const file=String(uri).split('?')[0];
 if(!file.startsWith('data/'))throw Error('Unexpected network request in test: '+file);
 const filePath=path.join(root,file);
 return new Response(fs.readFileSync(filePath),{status:200,headers:{'content-type':'application/json'}});
};
const {ensureGermanLevel,setGermanLevel,germanVocabulary,hasGermanLevel}=await import('../js/data/german-course.js');
const {vocabularyFor}=await import('../js/data/vocabulary-catalog.js');
const {renderVocabulary}=await import('../js/pages/vocabulary.js');
const {renderLessons}=await import('../js/pages/lessons.js');
const {lessonCount}=await import('../js/data/curriculum-totals.js');
const expected={A1:2133,A2:691,B1:1037,B2:1087,C1:1296,C2:694};
for(const [lv,total] of Object.entries(expected)){
 setGermanLevel(lv);
 if(!hasGermanLevel(lv))assert.equal(vocabularyFor('de').length,0,`${lv}: no wrong-level demo cards`);
 await ensureGermanLevel(lv);
 assert.equal(germanVocabulary(lv).length,total,`${lv} JSON words`);
 assert.equal(vocabularyFor('de').length,total,`${lv} vocabulary picker`);
 const markup=renderVocabulary();
 assert.match(markup,new RegExp(`value="${lv}" selected`),`${lv} selected`);
 assert.ok(markup.includes(germanVocabulary(lv)[0].term),`${lv} displays headword`);
 assert.ok(!markup.includes('v173-load-notice'),`${lv} not flagged as loading`);
 console.log(`PASS: ${lv} vocabulary (${total})`);
}
for(const [lv] of Object.entries(expected)){
 const markup=renderLessons({level:lv});
 assert.equal((markup.match(/class="lesson-row /g)||[]).length,lessonCount(lv),`${lv} lesson rows preserved`);
 for(const marker of ['lm-v16-course-overview','lm-review-panel','lm-v16-module-heading'])assert.ok(!markup.includes(marker),`${lv} removes ${marker}`);
 assert.ok(markup.includes('lesson-progress-card'),`${lv} progress still present`);
 assert.ok(markup.includes('lesson-syllabus-button'),`${lv} syllabus still present`);
 console.log(`PASS: ${lv} lessons (${lessonCount(lv)})`);
}
const base=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/v17-3-mobile-fixes.css','utf8'),sw=fs.readFileSync('sw.js','utf8');
assert.ok(base.includes('css/v17-3-mobile-fixes.css'));
assert.match(sw,/const CACHE='linguaos-v\d{3}[a-z0-9-]*'/); // cache name changes every release
assert.ok(sw.includes('./css/v17-3-mobile-fixes.css'));
assert.ok(css.includes('var(--v173-card-height'));
assert.ok(fs.readFileSync('js/app.js','utf8').includes('fitVocabularyCard(app)'));
assert.ok(fs.readFileSync('js/pages/vocabulary.js','utf8').includes('export function fitVocabularyCard('));
console.log('PASS: responsive CSS, height fitting, cache invalidation, preserved level data');
globalThis.fetch=originalFetch;
