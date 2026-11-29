/* V17.6–18.2 learner hub. Uses only existing authenticated RLS APIs.
   All learner files and backups are scoped to the current signed-in account. */
import {escapeHTML as h} from '../core/data.js';
import {currentUser,selectedLanguage,levelCompletedCount} from '../core/store.js';
import {remoteProfile,fetchWordProgress,fetchLessonAttempts,saveSrsReview,logStudyEvent,pendingOperations,flushOutbox} from '../core/supabase.js';
import {ensureGermanLevel,germanLevel,germanVocabulary,germanLessonCount} from '../data/german-course.js';
import {buildAdaptivePlan,placementResult,dateUTC} from '../core/adaptive-learning-v176.js';
import {readLearning,saveLearning,offlineReport,offlineLevel} from '../core/offline-learning-v180.js';
import {startAcousticCapture,stopAcousticCapture,cancelAcousticCapture,isRecording} from '../core/speech-acoustics-v179.js';
import {encryptBackup,decryptBackup,triggerEncryptedDownload} from '../core/secure-backup-v181.js';
import {translationChoices} from '../core/practice-engine-v17.js';
import {recordLearningAttempt} from '../core/learning-mistakes.js';
import {currentAccessToken} from '../core/supabase.js';
import {mockExamMarkup,mockExamAction,restoreMockExam} from './mock-exams-v187.js';
import {beginProviderCapture,endProviderCapture,cancelProviderCapture,scorePronunciation} from '../core/phoneme-assessment-v186.js';
const state={owner:'',lang:'',level:'',tab:'daily',ready:false,busy:false,plan:null,rows:[],attempts:[],exam:[],answers:{},examIndex:0,
  cards:[],cardIndex:0,lastAnswer:null,message:'',acoustic:null,offline:null,downloads:0,downloadTotal:0,providerRecording:false,providerResult:null,providerReference:''};
const tabs=[['daily','დღიური გეგმა'],['practice','ადაპტური ტესტი'],['placement','დონის შეფასება'],['speech','გამოთქმა'],['offline','ოფლაინ და Backup'],['mock','A1–C2 გამოცდა']];
const k=()=>`${currentUser()?.id||''}:${selectedLanguage()}:${germanLevel()}`;
const resetContext=()=>{
 const key=k();if(key===`${state.owner}:${state.lang}:${state.level}`)return;
 Object.assign(state,{owner:currentUser()?.id||'',lang:selectedLanguage(),level:germanLevel(),tab:'daily',ready:false,busy:false,plan:null,
  rows:[],attempts:[],exam:[],answers:{},examIndex:0,cards:[],cardIndex:0,lastAnswer:null,message:'',acoustic:null,offline:null});
 cancelAcousticCapture().catch(()=>{});cancelProviderCapture();
};
function allCards(){return [...(state.plan?.review||[]),...(state.plan?.newWords||[])].slice(0,32)}
const feedback=()=>`<div class="coach-status" role="status" aria-live="polite">${h(state.message||'')}</div>`;
function dailyMarkup(){const p=state.plan;if(!p)return '<p>გეგმა ჯერ მზად არ არის.</p>';
 return `<div class="coach-grid coach-stats"><article><strong>${p.review.length}</strong><span>გამეორება</span></article><article><strong>${p.newWords.length}</strong><span>ახალი სიტყვა</span></article><article><strong>${p.difficultTotal}</strong><span>სუსტი სიტყვა</span></article><article><strong>${p.dailyGoal}</strong><span>დღიური მიზანი</span></article></div>
 <section class="coach-panel"><h3>🎯 შენი ${h(p.date)} გეგმა · ${h(p.level)}</h3><p>${h(p.note)}</p><p>შემდეგი გაკვეთილი: <b>${p.lessonSuggested}</b> / ${germanLessonCount(p.level)}</p>
 <div class="coach-actions"><button type="button" data-action="coach-tab" data-tab="practice">დაიწყე ${allCards().length} ბარათი</button><button type="button" data-action="coach-refresh">განაახლე გეგმა</button><button type="button" data-section="lessons">გაკვეთილებზე გადასვლა</button></div></section>
 <section class="coach-panel"><h3>გასამეორებელი სიტყვები</h3><div class="coach-tags">${p.review.slice(0,12).map(w=>`<span lang="de">${h(w.term)}</span>`).join('')||'<p>დღეს დაგეგმილი გამეორება არ არის.</p>'}</div></section>`;
}
function quizMarkup(){const cards=state.cards;if(!cards.length)return `<section class="coach-panel"><p>სესიისთვის სიტყვები არ მოიძებნა. ჯერ გახსენი გაკვეთილი და შეისწავლე სიტყვები.</p><button data-action="coach-refresh">განახლება</button></section>`;
 const idx=Math.min(state.cardIndex,cards.length-1),word=cards[idx],source=germanVocabulary(state.level);
 const choices=translationChoices(source,word,4,idx)||[],answered=state.lastAnswer!==null;
 return `<section class="coach-panel"><div class="coach-card-top"><b>${idx+1} / ${cards.length}</b><span>${state.plan.review.some(w=>w.id===word.id)?'SRS გამეორება':'ახალი სიტყვა'}</span></div>
 <h2 class="coach-term" lang="de">${h(word.term)}</h2><p>აირჩიე სწორი ქართული მნიშვნელობა</p><div class="coach-options">${choices.map((v,i)=>`<button type="button" data-action="coach-answer" data-choice="${i}" ${answered?'disabled':''} class="${answered&&v===word.translation?'is-right':''}">${h(v)}</button>`).join('')}</div>
 ${answered?`<div class="coach-answer">${state.lastAnswer?'✅ სწორია':'❌ სცადე გამეორება'} · ${h(word.translation)}</div><button data-action="coach-next">შემდეგი ➜</button>`:''}</section>`;
}
function placementMarkup(){
 if(!state.exam.length)return `<section class="coach-panel"><h3>📋 ცოდნის დონის საორიენტაციო ტესტი</h3><p>18 შეკითხვა A1–C2 მასალიდან. სირთულის დასადგენად ყველა დონის მონაცემები ჩამოიტვირთება მხოლოდ ტესტის დაწყებისას. შედეგი არ ცვლის პროფილის დონეს ავტომატურად.</p><button data-action="coach-exam-start">დაიწყე ტესტი</button></section>`;
 const index=state.examIndex;if(index>=state.exam.length){const report=placementResult(state.exam,state.answers);
  return `<section class="coach-panel"><h3>📊 თვითშეფასების შედეგი</h3><strong class="coach-big">${report.percent}%</strong><p>საორიენტაციო დონე: <b>${h(report.suggested)}</b></p><div class="coach-grid coach-levels">${Object.entries(report.bands).map(([l,v])=>`<div><b>${l}</b><span>${v.correct}/${v.total}</span></div>`).join('')}</div><p>${h(report.disclaimer)}</p><button data-action="coach-exam-reset">ხელახლა</button></section>`;
 }
 const q=state.exam[index];return `<section class="coach-panel"><div class="coach-card-top"><b>${index+1}/${state.exam.length}</b><span>${h(q.level)}</span></div><h2 lang="de">${h(q.term)}</h2><p>რას ნიშნავს სიტყვა?</p><div class="coach-options">${q.options.map((text,i)=>`<button data-action="coach-exam-answer" data-choice="${i}">${h(text)}</button>`).join('')}</div></section>`;
}
function speechMarkup(){return `<section class="coach-panel"><h3>🎙️ აკუსტიკური სავარჯიშო</h3>
 <p>დააჭირე ჩაწერას, წარმოთქვი წინადადება და შეაჩერე. ხმა მუშავდება მხოლოდ ამ მოწყობილობის მეხსიერებაში და სერვერზე არ იგზავნება.</p>
 <div class="coach-actions"><button data-action="coach-record-start" ${isRecording()?'disabled':''}>🎙️ დაიწყე</button><button data-action="coach-record-stop" ${!isRecording()?'disabled':''}>⏹ შეაჩერე</button><button data-section="speak">სიტყვების ამოცნობის სტუდია</button></div>
 ${state.acoustic?`<div class="coach-grid coach-stats"><article><strong>${state.acoustic.duration}s</strong><span>ხანგრძლივობა</span></article><article><strong>${state.acoustic.voicedRatio}%</strong><span>ხმის აქტივობა</span></article><article><strong>${state.acoustic.pauses}</strong><span>პაუზები</span></article><article><strong>${state.acoustic.clipping}%</strong><span>მაღალი დონე</span></article></div><p>${h(state.acoustic.feedback)}</p>`:''}
 <p class="coach-caution">ეს აკუსტიკური მაჩვენებლებია და <b>არ არის ფონემური გამოთქმის, აქცენტის ან CEFR-ის ქულა</b>. რეალური ფონემური შეფასებისთვის აუცილებელია სპეციალიზებული ხმის ამოცნობის სერვისი და დამოწმებული რეფერენსი.</p></section>${providerMarkup()}`;}
function providerMarkup(){const r=state.providerResult;return `<section class="coach-panel"><h3>🔬 ფონემური შეფასების სერვისი</h3><p>ეს ფუნქცია მხოლოდ სპეციალური სერვისის გააქტიურების შემდეგ მუშაობს. არჩევითი ხმის ჩანაწერი დაიგზავნება Azure Speech-ში Supabase Edge Function-ის გავლით.</p>
 <label>გერმანული საცდელი ფრაზა<input id="coach-phoneme-reference" maxlength="160" value="${h(state.providerReference||'Guten Morgen. Wie geht es Ihnen?')}" lang="de" /></label>
 <label><input type="checkbox" id="coach-phoneme-consent"> ვეთანხმები ამ ჩაწერის გარე Speech სერვისში გაგზავნას.</label>
 <div class="coach-actions"><button data-action="coach-provider-start" ${state.providerRecording?'disabled':''}>🔴 ჩაწერა</button><button data-action="coach-provider-stop" ${!state.providerRecording?'disabled':''}>⏹ შეფასება</button></div>
 ${r?`<p><strong>ფონემური სიზუსტე (პროვაიდერი): ${r.accuracy}%</strong></p><div class="coach-tags">${r.words.map(w=>`<span>${h(w.word)}: ${w.score}%</span>`).join('')}</div><p>${h(r.notice)}</p>`:''}
 <p class="coach-caution">ღირებულება და კონფიდენციალურობა დამოკიდებულია გარე პროვაიდერზე. შეფასება არ უდრის ოფიციალურ CEFR გამოცდას.</p></section>`;}
function offlineMarkup(){return `<section class="coach-panel"><h3>📦 ოფლაინ მასალა</h3><p>სასწავლო მონაცემები მხოლოდ ამ მოწყობილობაზე შეინახება. SRS ცვლილებების გასაგზავნად გამოიყენება უკვე არსებული IndexedDB სინქრონიზაციის რიგი.</p>
 <div class="coach-actions"><button data-action="coach-download-level">გადმოწერე ${h(state.level)} დონე</button><button data-action="coach-sync">გაგზავნე ცვლილებები</button><button data-action="coach-offline-status">მდგომარეობა</button></div>
 <p>${state.downloadTotal?`${state.downloads}/${state.downloadTotal} რესურსი ჩამოიტვირთა`:''}</p>
 ${state.offline?`<p>კავშირი: ${state.offline.online?'ონლაინ':'ოფლაინ'} · IndexedDB: ${state.offline.hasIndexedDB?'კი':'არა'} · გამოყენებულია: ${Math.round(state.offline.usage/1048576)} MB</p>`:''}</section>
 <section class="coach-panel"><h3>🔐 დაშიფრული სასწავლო Backup</h3><p>გეგმის, საკუთარი შეცდომების და ტესტის შედეგის ექსპორტი AES-GCM დაშიფვრით. არ შეიცავს Supabase პაროლს, ტოკენს ან მიკროფონის აუდიოს; სერვერის მთლიანი ბაზის Backup არ არის.</p>
 <label>სარეზერვო პაროლი (12+ სიმბოლო)<input id="coach-backup-pass" type="password" autocomplete="new-password" minlength="12" placeholder="გამოიყენე უნიკალური პაროლი"/></label>
 <div class="coach-actions"><button data-action="coach-backup-export">🔒 შენახვა</button><label class="coach-upload">🔓 აღდგენა <input id="coach-backup-upload" type="file" accept="application/json,.json" aria-label="სასწავლო სარეზერვო ფაილის არჩევა"/></label></div><small>პაროლი არ შეინახება. გაუფრთხილდი ფაილს: მისი დაკარგვის ან პაროლის დავიწყებისას აღდგენა შეუძლებელია.</small></section>`;}
function workspace(){resetContext();return `<div class="internal-page coach-root"><header class="coach-heading"><div><span>✨ LinguaOS V18.7</span><h1>პერსონალური სასწავლო ცენტრი</h1><p>ადაპტური სწავლება · თვითშეფასება · ოფლაინ</p></div><b>${h(state.level)}</b></header>
 <nav class="coach-tabs" aria-label="სასწავლო ცენტრის განყოფილებები">${tabs.map(([id,label])=>`<button data-action="coach-tab" data-tab="${id}" ${state.tab===id?'aria-current="page"':''}>${label}</button>`).join('')}</nav>
 ${state.busy?'<p class="coach-loading" role="status">სასწავლო მონაცემები მუშავდება…</p>':!state.ready?'<p class="coach-loading" role="status">სასწავლო გეგმა იტვირთება…</p>':state.tab==='daily'?dailyMarkup():state.tab==='practice'?quizMarkup():state.tab==='placement'?placementMarkup():state.tab==='speech'?speechMarkup():state.tab==='mock'?mockExamMarkup(currentUser()?.id,germanLevel()):offlineMarkup()}
 ${feedback()}</div>`}
function paint(root){const el=root.querySelector('.coach-root');if(el)el.outerHTML=workspace()}
export function renderLearningCoach(){return workspace()}
export async function initLearningCoach(root){resetContext();if(state.ready||state.busy)return;
 const account=currentUser()?.id,level=germanLevel(),lang=selectedLanguage();if(!account||lang!=='de'){state.message='სრული ადაპტური კურსი ჯერჯერობით გერმანულისთვის მუშაობს.';state.ready=true;paint(root);return}
 state.busy=true;paint(root);
 try{
  await ensureGermanLevel(level);
  const [rows,attempts]=await Promise.all([fetchWordProgress('de'),fetchLessonAttempts('de').catch(()=>[])]);
  if(currentUser()?.id!==account||germanLevel()!==level||selectedLanguage()!==lang)return;
  const plan=buildAdaptivePlan({words:germanVocabulary(level),progress:rows,attempts,
   dailyGoal:remoteProfile()?.daily_goal||15,level,lessonDone:levelCompletedCount(level)});
  state.rows=rows;state.attempts=attempts;state.plan=plan;state.cards=allCardsFrom(plan);state.ready=true;state.message='გეგმა შეიქმნა შენს პროგრესზე დაყრდნობით.';
  await restoreMockExam(account,level).catch(()=>{});
  await saveLearning(account,'de',`plan-${level}`,plan).catch(()=>{});
 }catch(error){const cached=await readLearning(account,'de',`plan-${level}`).catch(()=>null);
  if(currentUser()?.id!==account)return;
  if(cached){state.plan=cached;state.cards=allCardsFrom(cached);state.ready=true;await restoreMockExam(account,level).catch(()=>{});state.message='ოფლაინ შენახული გეგმაა. სინქრონიზაცია მოგვიანებით სცადე.'}
  else{state.ready=true;state.message='მონაცემების ჩატვირთვა ვერ შესრულდა: '+String(error?.message||error)}
 }finally{if(currentUser()?.id===account&&germanLevel()===level){state.busy=false;paint(root)}}
}
const allCardsFrom=plan=>[...(plan?.review||[]),...(plan?.newWords||[])].slice(0,32);
const passphrase=root=>root.querySelector('#coach-backup-pass')?.value||'';
async function exportOwn(root){const owner=currentUser()?.id;const data={schema:'linguaos-learning-snapshot-v182',owner,
  language:'de',created_at:new Date().toISOString(),plan:state.plan,
  attempts:state.attempts.slice(-500),placement:await readLearning(owner,'de','placement').catch(()=>null)};
 const pass=passphrase(root);if(pass.length<12)throw Error('შეიყვანე მინიმუმ 12-ნიშნიანი პაროლი');
 const encrypted=await encryptBackup(data,pass);triggerEncryptedDownload(encrypted);return 'დაშიფრული ფაილი შეიქმნა. პაროლი არ შეინახება.';
}
export async function learningCoachUpload(file,root){const owner=currentUser()?.id,language=selectedLanguage();if(!file||file.size>3_000_000)throw Error('ფაილი მეტისმეტად დიდია');
 const pass=passphrase(root);const result=await decryptBackup(JSON.parse(await file.text()),pass);
 if(currentUser()?.id!==owner||result.owner!==owner||result.language!==language)throw Error('სარეზერვო ფაილი სხვა ანგარიშს ან ენას ეკუთვნის');
 if(result.plan){if(result.plan.level!==germanLevel())throw Error('Backup-ის დონე განსხვავდება არჩეული დონისგან');await saveLearning(owner,language,`plan-${result.plan.level}`,result.plan);}
 if(result.placement)await saveLearning(owner,language,'placement',result.placement);
 state.message='შენახული გეგმა აღდგენილია მხოლოდ ამ მოწყობილობაზე. Supabase და SRS მონაცემები არ შეცვლილა.';
 state.plan=result.plan||state.plan;state.cards=allCardsFrom(state.plan);state.ready=true;paint(root);
}
export async function learningCoachAction(action,d,root){const pane=root.querySelector('.coach-root');if(!pane||!action.startsWith('coach-'))return false;
 const owner=currentUser()?.id,lang=selectedLanguage(),level=germanLevel();
 if(action==='coach-tab'){if(!tabs.some(x=>x[0]===d.tab))return true;state.tab=d.tab;state.message='';if(state.tab==='mock')await restoreMockExam(owner,level).catch(()=>{});paint(root);return true}
 if(action.startsWith('coach-mock-')){await mockExamAction(action,d,root,owner,level);paint(root);return true}
 if(action==='coach-provider-start'){try{if(!root.querySelector('#coach-phoneme-consent')?.checked)throw Error('თანხმობა აუცილებელია');state.providerReference=(root.querySelector('#coach-phoneme-reference')?.value||'').trim().slice(0,160);if(state.providerReference.length<2)throw Error('ფრაზა აუცილებელია');await beginProviderCapture();state.providerRecording=true;state.message='ჩაწერა მიმდინარეობს. შეაჩერე 15 წამში.';}catch(e){state.message=e.message}paint(root);return true}
 if(action==='coach-provider-stop'){try{state.providerRecording=false;const wav=await endProviderCapture();if(!wav)throw Error('ჩაწერა არ არსებობს');if(currentUser()?.id!==owner)throw Error('Account changed');const result=await scorePronunciation({wav,reference:state.providerReference,accessToken:currentAccessToken()});if(currentUser()?.id!==owner||germanLevel()!==level)return true;state.providerResult=result;state.message='შედეგი მიღებულია Speech სერვისიდან.'}catch(e){state.message=e.message}paint(root);return true}
 if(action==='coach-refresh'){state.ready=false;state.plan=null;state.cards=[];state.cardIndex=0;await initLearningCoach(root);return true}
 if(action==='coach-answer'){
  if(state.lastAnswer!==null||!state.cards.length)return true;
  const word=state.cards[Math.min(state.cardIndex,state.cards.length-1)],choices=translationChoices(germanVocabulary(level),word,4,state.cardIndex);
  const index=Number(d.choice);if(!Number.isInteger(index)||index<0||index>=choices.length)return true;
  const correct=choices[index]===word.translation;state.lastAnswer=correct;
  try{await recordLearningAttempt(level,state.plan?.lessonSuggested||1,'vocabulary',word.id,correct);
   await saveSrsReview(lang,word.id,{last_grade:correct?2:0,last_reviewed_at:new Date().toISOString()});
   await logStudyEvent('exercise_completed',lang,correct?100:0,{mode:'adaptive-v182',level,word_id:word.id});
  }catch(e){state.message='შენახვა მოგვიანებით შესამოწმებელია: '+String(e?.message||e)}
  paint(root);return true;
 }
 if(action==='coach-next'){state.cardIndex=(state.cardIndex+1)%Math.max(1,state.cards.length);state.lastAnswer=null;paint(root);return true}
 if(action==='coach-exam-start'){
  state.busy=true;paint(root);
  try{
   const response=await fetch('data/german/placement-v18.json',{cache:'force-cache'});
   if(!response.ok)throw Error('საგამოცდო ფაილი ვერ ჩაიტვირთა');
   const data=await response.json();
   if(data.version!=='18.2'||!Array.isArray(data.questions)||data.questions.length!==18)throw Error('საგამოცდო ფაილი არასწორია');
   if(currentUser()?.id!==owner||selectedLanguage()!==lang)return true;
   state.exam=data.questions;state.answers={};state.examIndex=0;
   state.message='საორიენტაციო 18-კითხვიანი ტესტი მზადაა (ლექსიკონის გადმოტვირთვის გარეშე).';
  }catch(e){state.message='გამოცდის ჩატვირთვის შეცდომა: '+e.message}
  finally{state.busy=false;paint(root)}return true;
 }
 if(action==='coach-exam-answer'){const q=state.exam[state.examIndex];if(!q)return true;
  const index=Number(d.choice);if(!Number.isInteger(index)||index<0||index>=q.options.length)return true;
  state.answers[q.id]=q.options[index];state.examIndex++;
  if(state.examIndex===state.exam.length){const result=placementResult(state.exam,state.answers);
   await saveLearning(owner,lang,'placement',{...result,date:dateUTC()}).catch(()=>{});
   await logStudyEvent('quiz_completed',lang,result.percent,{mode:'placement-self-check',questions:state.exam.length}).catch(()=>{});}
  paint(root);return true;
 }
 if(action==='coach-exam-reset'){state.exam=[];state.answers={};state.examIndex=0;paint(root);return true}
 if(action==='coach-record-start'){
  try{await startAcousticCapture(`${owner}:${lang}:${level}`);state.message='ჩაწერა მიმდინარეობს — მხოლოდ ამ მოწყობილობაზე.'}catch(e){state.message=e.message}paint(root);return true;
 }
 if(action==='coach-record-stop'){
  state.acoustic=await stopAcousticCapture(`${owner}:${lang}:${level}`);state.message=state.acoustic?'აკუსტიკური მონაცემები მიღებულია.':'ჩაწერა არ დაიწყო ან სესია შეიცვალა.';paint(root);return true;
 }
 if(action==='coach-download-level'){
  state.message='ფაილები იტვირთება…';state.downloads=0;state.downloadTotal=4;paint(root);
  try{await offlineLevel(level,(a,b)=>{state.downloads=a;state.downloadTotal=b;paint(root)});state.message='დონის ძირითადი JSON-ფაილები ოფლაინ შეინახა. ასახვისთვის პირველი ონლაინ შესვლა კვლავ საჭიროა.'}
  catch(e){state.message='ოფლაინ ჩამოტვირთვა ვერ დასრულდა: '+e.message}paint(root);return true;
 }
 if(action==='coach-offline-status'){state.offline=await offlineReport();paint(root);return true}
 if(action==='coach-sync'){try{const before=(await pendingOperations()).length;const done=await flushOutbox();state.message=`გაიგზავნა ${done}/${before} ცვლილება; დარჩენილი რიგი შეიძლება ჯერ კიდევ საჭიროებდეს სინქრონიზაციას.`}catch(e){state.message=e.message}paint(root);return true}
 if(action==='coach-backup-export'){try{state.message=await exportOwn(root)}catch(e){state.message=e.message}paint(root);return true}
 return false;
}

// A timeout closes the microphone and reports the local-only measurement.
if(typeof document!=='undefined')document.addEventListener('linguaos-acoustic-timeout',event=>{
 const id=`${currentUser()?.id}:${selectedLanguage()}:${germanLevel()}`;
 if(event.detail?.sessionKey!==id)return;
 state.acoustic=event.detail.report;state.message='მიკროფონი ავტომატურად გამოირთო 15 წამში.';
 const root=document.querySelector('#app');if(root?.querySelector('.coach-root'))paint(root);
});
