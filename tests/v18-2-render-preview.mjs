import vm from 'node:vm';import fs from 'node:fs/promises';
const context=vm.createContext({console,Date,Promise,Map,Set,Number,structuredClone,Intl});
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fakeWords=Array.from({length:28},(_,i)=>({id:'de-A1-'+i,term:['Hallo','lernen','das Auslandssemester','die Weiterbildung'][i%4]+' '+i,translation:['გამარჯობა','სწავლა','საზღვარგარეთ სწავლა','პროფესიული განვითარება'][i%4]}));
const stubs={
 '../core/data.js':{escapeHTML:escape},
 '../core/store.js':{currentUser:()=>({id:'11111111-1111-4111-8111-111111111111'}),selectedLanguage:()=> 'de',levelCompletedCount:()=>2},
 '../core/supabase.js':{remoteProfile:()=>({daily_goal:15}),fetchWordProgress:async()=>[],fetchLessonAttempts:async()=>[],saveSrsReview:async()=>{},logStudyEvent:async()=>{},pendingOperations:async()=>[],flushOutbox:async()=>0,currentAccessToken:()=>null},
 '../data/german-course.js':{ensureGermanLevel:async()=>fakeWords,germanLevel:()=> 'A1',germanVocabulary:()=>fakeWords,germanLessonCount:()=>143},
 '../core/adaptive-learning-v176.js':{buildAdaptivePlan:({words,level,dailyGoal})=>({date:'2026-11-29',level,dailyGoal,review:[],newWords:words.slice(0,12),difficultTotal:0,lessonSuggested:3,note:'შენი ინდივიდუალური გეგმა'}),buildPlacementExam:()=>[],placementResult:()=>({}),dateUTC:()=>''},
 '../core/offline-learning-v180.js':{readLearning:async()=>null,saveLearning:async()=>{},offlineReport:async()=>({}),offlineLevel:async()=>({})},
 '../core/speech-acoustics-v179.js':{startAcousticCapture:async()=>{},stopAcousticCapture:async()=>null,cancelAcousticCapture:async()=>{},isRecording:()=>false},
 '../core/secure-backup-v181.js':{encryptBackup:async()=>({}),decryptBackup:async()=>({}),triggerEncryptedDownload:()=>{}},
 '../core/practice-engine-v17.js':{translationChoices:(ws,w)=>[w.translation,'სხვა','მნიშვნელობა']},
 '../core/learning-mistakes.js':{recordLearningAttempt:async()=>{}},
 // V19.1: dependencies added in V18.6–V18.7.
 './mock-exams-v187.js':{mockExamMarkup:()=>'',mockExamAction:async()=>false,restoreMockExam:async()=>null},
 '../core/phoneme-assessment-v186.js':{beginProviderCapture:async()=>{},endProviderCapture:async()=>null,cancelProviderCapture:()=>{},scorePronunciation:async()=>null}
};
const fakeModules=Object.fromEntries(Object.entries(stubs).map(([name,exp])=>[name,new vm.SyntheticModule(Object.keys(exp),function(){for(const [k,v] of Object.entries(exp))this.setExport(k,v)},{context})]));
const src=await fs.readFile(new URL('../js/pages/learning-coach-v182.js',import.meta.url),'utf8');
const mod=new vm.SourceTextModule(src,{context});await mod.link(spec=>{if(!fakeModules[spec])throw Error('Missing mock '+spec);return fakeModules[spec]});await mod.evaluate();
let output=mod.namespace.renderLearningCoach();
const root={querySelector(selector){if(selector!=='.coach-root')return null;return {set outerHTML(html){output=html}};}};
await mod.namespace.initLearningCoach(root);
const css=await fs.readFile(new URL('../css/v18-2-learning-hub.css',import.meta.url),'utf8');
const html=`<!doctype html><html lang="ka" data-motion="full"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fff9ed;font:16px system-ui,sans-serif}.dashboard-frame{display:flex;gap:6px}.fake-sidebar{width:70px;min-width:70px;background:#ffde56;border-radius:16px;margin-top:8px;min-height:700px}.dashboard-content{min-width:0;flex:1}.coach-root *{box-sizing:border-box}</style><style>${css}</style></head><body><div class="dashboard-frame"><div class="fake-sidebar"></div><div class="dashboard-content">${output}</div></div></body></html>`;
// V19.1: preview is written to the system temp folder, never next to the repository.
const {tmpdir}=await import('node:os');const {join}=await import('node:path');
const out=join(tmpdir(),'v182_coach_preview.html');await fs.writeFile(out,html);console.log('PASS learning coach preview rendered: '+out);
