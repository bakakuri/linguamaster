/** V17.4: user-marked UI blocks removed globally, no loss of study data. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
globalThis.fetch=async uri=>{
  const filename=String(uri).split('?')[0];
  if(!filename.startsWith('data/'))throw Error('Unexpected request '+filename);
  return new Response(fs.readFileSync(path.join(root,filename)),{status:200,headers:{'content-type':'application/json'}});
};
const {ensureGermanLevel,setGermanLevel,germanVocabulary,germanLessonCount}=await import('../js/data/german-course.js');
const {renderVocabulary}=await import('../js/pages/vocabulary.js');
const {renderLessonPlayer}=await import('../js/pages/lesson-player.js');
const expected={A1:[2133,143],A2:[691,47],B1:[1037,70],B2:[1087,73],C1:[1296,87],C2:[694,47]};
let totalWords=0,totalLessons=0;
const shouldNotAppear=[
 'ამ გაკვეთილის მიზანი','lm-v16-objectives','v167-pronunciation-status',
 'v162-word-provenance','lm-source-note','lm-lesson-disclaimer',
 'V16.3-ში განახლებული წინადადება ჯერ გადასამოწმებელია',
 'სიტყვების IPA და ქართული გამოთქმა საორიენტაციოა',
 'წინადადების ტექსტური ფონეტიკა ჯერ არ შემოწმებულა',
 'ამ მაგალითის ტექსტური ფონეტიკა',
];
for(const [level,[wordCount,lessonCount]] of Object.entries(expected)){
 await ensureGermanLevel(level);setGermanLevel(level);
 assert.equal(germanVocabulary(level).length,wordCount);
 assert.equal(germanLessonCount(level),lessonCount);
 totalWords+=wordCount;totalLessons+=lessonCount;
 const vocab=renderVocabulary();
 assert.ok(vocab.includes('vocab-topics-grid" role="region" tabindex="0"'),`${level} two-row topics region`);
 assert.ok(!vocab.includes('class="v163-practice"'),`${level} no auxiliary audio panel`);
 assert.ok(!vocab.includes('class="v170-daily"'),`${level} no daily plan panel`);
 assert.ok(!vocab.includes('class="lm-vocab-due"'),`${level} no due status panel`);
 assert.ok(vocab.includes('class="vocab-speaker"'),`${level} retained word-audio on card`);
 assert.ok(vocab.includes('data-action="vocab-repeat"'),`${level} retained repetition action`);
 for(const phrase of shouldNotAppear)assert.ok(!vocab.includes(phrase),`${level} vocabulary no disclaimer: ${phrase}`);
 for(let n=1;n<=lessonCount;n++){
  const html=renderLessonPlayer({level,lessonNumber:n});
  assert.ok(html.includes('lm-lesson-words'),`${level}/${n} word content exists`);
  assert.ok(html.includes('lm-lesson-quiz'),`${level}/${n} quiz preserved`);
  for(const phrase of shouldNotAppear)assert.ok(!html.includes(phrase),`${level}/${n} no disclaimer: ${phrase}`);
 }
 console.log(`PASS ${level}: ${wordCount} words; ${lessonCount} clean lessons`);
}
assert.equal(totalWords,6938);
assert.equal(totalLessons,467);
const vocabSource=fs.readFileSync('js/pages/vocabulary.js','utf8');
const css=fs.readFileSync('css/v17-4-clean-content.css','utf8');
assert.ok(vocabSource.includes('data-action="vocab-category"'));
assert.match(css,/grid-auto-flow:column/);
assert.match(css,/grid-template-rows:repeat\(2,/);
assert.match(css,/overflow-x:auto/);
assert.match(css,/touch-action:pan-x/);
const sw=fs.readFileSync('sw.js','utf8');
assert.match(sw,/const CACHE='linguaos-v\d{3}[a-z0-9-]*'/);
assert.match(sw,/css\/v17-4-clean-content\.css/);
console.log(`PASS ALL: ${totalWords} words, ${totalLessons} lessons, preserved quiz/audio/SRS and two-row topic scroller`);
