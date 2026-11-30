import assert from 'node:assert/strict';
import fs from 'node:fs';
import {examForLevel,gradeMockExam,LEVELS,EXAM_MODULES} from '../js/core/mock-exam-v187.js';
import {mockExamMarkup,mockExamAction} from '../js/pages/mock-exams-v187.js';
import {makePcmWav,normalizePhonemeResult} from '../js/core/phoneme-assessment-v186.js';
import {pending} from '../js/core/offline-outbox.js';
for(const level of LEVELS){
 const exam=examForLevel(level);
 assert.deepEqual(new Set(exam.tasks.map(t=>t.kind)),new Set(EXAM_MODULES));
 assert.equal(exam.tasks.length,6);
 assert.equal(new Set(exam.tasks.map(t=>t.id)).size,6);
 const good=Object.fromEntries(exam.tasks.filter(t=>Number.isInteger(t.answer)).map(t=>[t.id,t.answer]));
 const grade=gradeMockExam(exam,good);assert.equal(grade.autoCorrect,4);assert.equal(grade.autoTotal,4);
 assert.equal(grade.writingSpeakingReviewed,false);assert.equal(grade.certified,false);
 assert(Object.values(grade.results).filter(x=>x.status==='manual_review').length===2);
 assert(mockExamMarkup('11111111-1111-4111-8111-111111111111',level).includes(level));
}
console.log('PASS six CEFR mock exams, reading/listening autograde, writing/speaking manual');
const testAudio=Float32Array.from({length:16000},(_,i)=>.15*Math.sin(i/16000*440*Math.PI*2));
const wav=makePcmWav(testAudio,16000),bytes=new Uint8Array(await wav.arrayBuffer());
assert.equal(wav.size,44+32000);assert.equal(String.fromCharCode(...bytes.slice(0,4)),'RIFF');
assert.equal(new DataView(bytes.buffer).getUint32(24,true),16000);
assert.throws(()=>makePcmWav(new Float32Array(10),16000),/Capture/);
const normalized=normalizePhonemeResult({NBest:[{Display:'Hallo',PronunciationAssessment:{AccuracyScore:71,FluencyScore:85},Words:[{Word:'Hallo',PronunciationAssessment:{AccuracyScore:70},Phonemes:[{Phoneme:'h',PronunciationAssessment:{AccuracyScore:90}}]}]}]});
assert.equal(normalized.accuracy,71);assert.equal(normalized.words[0].phonemes[0].score,90);
assert.throws(()=>normalizePhonemeResult({NBest:[{PronunciationAssessment:{AccuracyScore:'N/A'}}]}),/valid/);
console.log('PASS validated 16kHz PCM WAV, normalized provider phoneme response, no invented score');
const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
assert.match(sw,/const CACHE='linguaos-v\d{3}[a-z0-9-]*'/);
for(const s of ['mock-exams-v187.js','phoneme-assessment-v186.js','css/app.css'])assert(sw.includes(s));
// V19.2 merged all stylesheets into css/app.css; the exam styles live in their own section there.
assert((await import('node:fs')).readFileSync(new URL('../css/app.css',import.meta.url),'utf8').includes('===== v18-7-exams ====='));
assert(!sw.includes('sb_secret_'));
const offline=fs.readFileSync(new URL('../js/core/offline-learning-v180.js',import.meta.url),'utf8');
assert(offline.includes('exam-[ABC][12]'));assert(offline.includes('validOwner'));
const sync=fs.readFileSync(new URL('../js/core/supabase.js',import.meta.url),'utf8');
assert(sync.includes("Account changed after sync response"));assert(sync.includes('Wrong account for queued operation'));
console.log('PASS PWA cache version, account-scoped exam snapshots, cross-account sync guards');
