// Source-backed V14.2 lesson player. 15 actual words and a 5-question knowledge check.
import {selectedLanguage,completedLesson,currentUser} from '../core/store.js';
import {escapeHTML} from '../core/data.js';
import {germanLesson,hasGermanLevel,germanVocabulary,germanLessonCount} from '../data/german-course.js';
import {b1Grammar} from '../data/lesson-grammar-b1.js';
import {advancedGrammar} from '../data/lesson-grammar-advanced.js';
import {productionMarkup} from './lesson-production.js';
import {advancedTopicMarkup} from './lesson-topic-v15-1.js';
import {recordLearningAttempt} from '../core/learning-mistakes.js';
import {exampleQuality} from '../core/example-quality-v16-4.js';
import {pronunciationQuality} from '../core/pronunciation-quality-v16-7.js';
import {germanPronunciationGuide} from '../data/pronunciation-guide-v16-7.js';
import {a1Dialogue} from '../data/lesson-dialogues.js';
import {a1Grammar} from '../data/lesson-grammar-a1.js';
import {a2Grammar} from '../data/lesson-grammar-a2.js';
// The first block introduces new grammar; later lessons explicitly revisit it.
// All 467 lessons retain their original vocabulary plan/IDs.
const grammarSize={A1:20,A2:20,B1:25};
export function lessonGrammar(level,num){
 const number=Number(num);if(!Number.isInteger(number)||number<1)return null;
 if(['B2','C1','C2'].includes(level))return advancedGrammar(level,number);
 const size=grammarSize[level];if(!size)return null;
 const cycle=((number-1)%size)+1;
 const unit=a1Grammar(level,cycle)||a2Grammar(level,cycle)||b1Grammar(level,cycle);
 return unit?{...unit,isRevision:number>size}:null;
}
import {demoLessonTitles} from '../data/lesson-catalog.js';
import {internalBanner} from './internal-banner.js';
const safe=x=>escapeHTML(String(x??''));
const questions=new Map();
const key=(level,num)=>(currentUser()?.id||'guest')+':'+selectedLanguage()+':'+level+':'+num;
function sourceLesson(level,num){
 const plan=germanLesson(level,num);if(!plan)return null;
 const words=new Map(germanVocabulary(level).map(x=>[x.id,x]));
 return {plan,words:plan.wordIds.map(id=>words.get(id)).filter(Boolean)};
}
function choicesFor(words,index){
 const target=words[index],extras=[];
 for(let n=1;n<words.length;n++){
  const x=words[(index+n*3)%words.length];
  if(x.id!==target.id&&x.translation!==target.translation&&!extras.includes(x.translation))extras.push(x.translation);
  if(extras.length===2)break;
 }
 const correct=target.translation,options=[correct,...extras];
 while(options.length<3)options.push('სხვა მნიშვნელობა');
 // Stable varying answer position, not a trivially always-correct middle button.
 const position=(index+target.term.length)%3;
 options.splice(0,options.length,...(position===0?[correct,options[1],options[2]]:position===1?[options[1],correct,options[2]]:[options[1],options[2],correct]));
 return {word:target,options,correct:position};
}
function session(level,num){
 const id=key(level,num);if(!questions.has(id))questions.set(id,{answers:{},grammarAnswers:{}});
 const value=questions.get(id);value.grammarAnswers??={};return value;
}
function quizData(words){return [0,3,6,9,12].map(i=>choicesFor(words,i))}
function scores(values,quiz){
 const done=Object.keys(values.answers).length;
 const correct=quiz.filter((q,i)=>Number(values.answers[i])===q.correct).length;
 return {done,correct,pass:done===quiz.length&&correct>=4};
}
export function canCompleteLesson(level,num){
 if(selectedLanguage()!=='de')return false;
 const data=sourceLesson(level,num);if(!data||data.words.length<13)return false;
 const wordsPassed=scores(session(level,num),quizData(data.words)).pass;
 const unit=lessonGrammar(level,num);
 return wordsPassed&&(!unit||grammarScore(session(level,num),unit).pass);
}
function normalizeAnswer(value){return String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').replace(/\s+,/g,',').replace(/[.!?]+$/,'').toLocaleLowerCase('de');}
function grammarCorrect(q,value){
 if(value===undefined||value===null)return false;
 if(!q.type||q.type==='choice')return Number(value)===q.correct;
 if(q.type==='fill'||q.type==='rewrite')return q.accepted.some(v=>normalizeAnswer(v)===normalizeAnswer(value));
 return normalizeAnswer(value)===normalizeAnswer(q.correctText);
}
function grammarScore(state,unit){
 const answers=state.grammarAnswers||{};
 const done=unit.questions.filter((q,i)=>answers[i]!==undefined).length;
 const correct=unit.questions.filter((q,i)=>grammarCorrect(q,answers[i])).length;
 return {done,correct,pass:done===unit.questions.length&&correct===unit.questions.length};
}
function orderTokens(question){
 const tokens=question.sentence.split(/\s+/).filter(Boolean);
 return tokens.map((token,index)=>({token,index})).reverse();
}
function grammarQuestionMarkup(state,q,i){
 const answer=state.grammarAnswers[i],isDone=answer!==undefined,right=grammarCorrect(q,answer);
 const heading=`<legend>${i+1}. ${safe(q.q)}</legend>`;
 let controls='';
 if(!q.type||q.type==='choice'){
  controls=q.a.map((option,j)=>`<button type="button" class="lm-lesson-choice ${answer===j?'is-chosen':''} ${isDone&&q.correct===j?'is-right':''} ${answer===j&&j!==q.correct?'is-wrong':''}"
  data-action="lesson-grammar-answer" data-question="${i}" data-choice="${j}" ${isDone?'disabled':''}>${String.fromCharCode(65+j)}. ${safe(option)}</button>`).join('');
 }else if(q.type==='fill'||q.type==='rewrite'){
  controls=`<div class="lm-a2-fill"><label for="a2-blank-${i}">${q.type==='rewrite'?'გადააკეთე მთელი წინადადება გერმანულად':'შეავსე გამოტოვებული ადგილი გერმანულად'}</label>
  <input id="a2-blank-${i}" class="lm-a2-input" type="text" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false"
  maxlength="90" placeholder="ჩაწერე პასუხი…" value="${isDone?safe(answer):safe(state.grammarDrafts?.[i]||'')}" ${isDone?'disabled':''}>
  ${!isDone?`<button type="button" class="lm-a2-verify" data-action="lesson-grammar-check" data-question="${i}">შეამოწმე ✓</button>`:''}</div>`;
 }else{
  const picks=(state.wordOrders?.[i]||[]);
  const tokens=q.sentence.split(/\s+/).filter(Boolean);
  controls=`<div class="lm-a2-order"><p class="lm-a2-instruction">დააჭირე სიტყვებს სწორი თანმიმდევრობით</p>
  <div class="lm-a2-order-answer" aria-live="polite">${picks.length?picks.map(n=>`<span>${safe(tokens[n])}</span>`).join(''):'აქ გამოჩნდება შენ მიერ დალაგებული წინადადება'}</div>
  <div class="lm-a2-order-choices">${orderTokens(q).map(v=>`<button type="button" data-action="lesson-grammar-token" data-question="${i}" data-token="${v.index}" ${isDone||picks.includes(v.index)?'disabled':''}>${safe(v.token)}</button>`).join('')}</div>
  ${!isDone?`<div class="lm-a2-order-actions"><button type="button" data-action="lesson-grammar-undo" data-question="${i}" ${picks.length?'':'disabled'}>↶ გაუქმება</button>
  <button type="button" class="lm-a2-verify" data-action="lesson-grammar-check" data-question="${i}" ${picks.length===tokens.length?'':'disabled'}>შეამოწმე ✓</button></div>`:''}</div>`;
 }
 const feedback=isDone?`<p class="lm-grammar-feedback ${right?'is-correct':'is-incorrect'}" role="status">${right?'✓ სწორია!':`✗ სწორი პასუხი: <strong>${safe(q.type==='order'||q.type==='fill'||q.type==='rewrite'?q.correctText:q.a[q.correct])}</strong>`} ${safe(q.why)}</p>`:'';
 return `<fieldset class="lm-lesson-question lm-grammar-question ${q.type==='fill'||q.type==='rewrite'?'lm-a2-fill-question':q.type==='order'?'lm-a2-order-question':''}">${heading}${controls}${feedback}</fieldset>`;
}
function grammarQuizMarkup(level,num,unit){
 const state=session(level,num),r=grammarScore(state,unit);
 return `<div class="lm-lesson-grammar-practice">
 <div class="lm-quiz-heading"><h3>🧠 ${['B1','B2','C1','C2'].includes(level)?'გრამატიკის პრაქტიკა — 4 ფორმატი':level==='A2'?'გრამატიკის პრაქტიკა — 3 ფორმატი':'გრამატიკის მინი-ტესტი'}</h3><span>${r.done}/${unit.questions.length}</span></div>
 ${unit.questions.map((q,i)=>grammarQuestionMarkup(state,q,i)).join('')}
 ${r.done===unit.questions.length?`<div role="status" class="lm-lesson-feedback ${r.pass?'is-success':'is-retry'}">
 ${r.pass?'✅ გრამატიკის ტესტი ჩაბარებულია':`შედეგი ${r.correct}/${unit.questions.length}. გადახედე წესსა და ახსნებს.`}
 ${!r.pass?'<button type="button" data-action="lesson-grammar-retry">🔁 თავიდან სცადე</button>':''}
 </div>`:`<p class="lm-lesson-hint">${['B1','B2','C1','C2'].includes(level)?'შეასრულე ოთხივე: არჩევა, ჩაწერა, სიტყვების დალაგება და წინადადების წარმოება. საჭიროა 4/4.':level==='A2'?'შეავსე სამივე დავალება: არჩევა, ჩაწერა და დალაგება. დასასრულებლად საჭიროა 3/3.':'ორივე პასუხი სწორად შეავსე, რომ გაკვეთილის დასრულება შეძლო.'}</p>`}
 </div>`;
}
function grammarMarkup(level,num){
 const unit=lessonGrammar(level,num);if(!unit)return '';
 return `<section class="lm-lesson-block lm-grammar-unit ${level!=='A1'?'lm-grammar-a2':''}" aria-label="გრამატიკის ნაწილი">
 <div class="lm-grammar-heading"><img src="assets/study/book-aa.png" alt=""><div><small>${level} · ${unit.isRevision?'გრამატიკის განმტკიცება':'ახალი გრამატიკული თემა'} · გაკვეთილი ${num}/${germanLessonCount(level)}</small><h2>${safe(unit.title)}</h2></div></div>
 <p>${safe(unit.intro)}</p><div class="lm-grammar-rule"><strong>📌 წესი</strong><span lang="de">${safe(unit.rule)}</span></div>
 <div class="lm-grammar-examples" aria-label="გრამატიკის მაგალითები">
 ${unit.examples.map(([de,ka])=>`<div class="lm-grammar-example"><div><strong lang="de">${safe(de)}</strong><small>${safe(ka)}</small></div>
 <button type="button" data-action="lesson-speak" data-term="${safe(de)}" aria-label="მაგალითის მოსმენა">🔊</button></div>`).join('')}
 </div>
 ${grammarQuizMarkup(level,num,unit)}
 </section>`;
}
function wordList(words){return words.map((w,i)=>{
 const exampleState=exampleQuality(w);
 const ipaState=pronunciationQuality(w);
 return `<details class="lm-lesson-word" ${i===0?'open':''}>
 <summary><span class="lm-lesson-index">${String(i+1).padStart(2,'0')}</span><strong>${safe(w.term)}</strong><small>${safe(w.translation)}</small></summary>
 <div class="lm-word-inner"><p><b>IPA:</b> ${safe(w.phonetic||'სიტყვის IPA დამოწმებას ელოდება')} ${w.phoneticKa?`<span>· ქართული მიახლოება: ${safe(w.phoneticKa)}</span>`:''}</p>
 <small class="v167-pronunciation-status">🔎 ${safe(ipaState.short)}. ${safe(ipaState.message)}</small>
 ${exampleState.usable?`<p lang="de">${safe(w.example)}</p><p>${safe(w.exampleKa)}</p>`:`<p class="v164-template-warning" role="note">${safe(exampleState.message)}</p>`}
 ${exampleState.usable&&w.examplePhonetic?`<small>${/[ა-ჰ]/.test(w.examplePhonetic)?'წინადადების ქართული ფონეტიკური მიახლოება':'წინადადების IPA (წყაროში მოცემული)'}: ${safe(w.examplePhonetic)}</small>`:''}
 ${w.grammarTip?`<small>📘 ${safe(w.grammarTip)}</small>`:''}
 ${(w.v168ExampleStatus||w.v167ExampleStatus||w.v166ExampleStatus||w.v165ExampleStatus||w.v164ExampleStatus)?`<small class="lm-source-note">✍️ ${safe(exampleState.message)}</small>`:''}
 ${w.v167HeadwordSource?`<small class="lm-source-note">📖 V16.7: არტიკლი ან სიტყვა ლექსიკონურ წყაროსთან გასწორდა; ძველი IPA და ქართული წაკითხვა გაუქმდა, რადგან ახალ ფორმას აღარ შეესაბამებოდა.</small>`:''}
 ${w.v166DictionarySource?`<small class="lm-source-note">📖 V16.6: სიტყვის ფორმა/მნიშვნელობა გადამოწმებულია ლექსიკონთან; ${w.v166IPAScope==='headword_only_no_article'?'IPA მხოლოდ მთავარ სიტყვას შეესაბამება, არტიკლის გარეშე.':'სრული IPA ჯერ გადასამოწმებელია.'}</small>`:''}
 ${w.v165NounArticleStatus?`<small class="lm-source-note">📖 არსებითი სახელის არტიკლი გადამოწმებულია Duden-ის მიხედვით. სრული გამოთქმა მხოლოდ შესაბამისი წყაროს არსებობისას განახლდა.</small>`:''}
 ${!w.v167ExampleStatus&&!w.v166ExampleStatus&&!w.v165ExampleStatus&&!w.v164ExampleStatus&&w.v163ExampleStatus?`<small class="lm-source-note">ℹ V16.3-ში განახლებული წინადადება ჯერ გადასამოწმებელია.</small>`:w.v162ExampleStatus?`<small class="lm-source-note">ℹ V16.2-ის მაგალითი დამოუკიდებლად არ შემოწმებულა.</small>`:w.v161ExampleStatus?`<small class="lm-source-note">ℹ V16.1-ის მაგალითი საჭიროებს დამატებით შემოწმებას.</small>`:''}
 ${w.v162WordTranscriptionSource?`<small class="v162-word-provenance">🔎 სიტყვების IPA და ქართული გამოთქმა საორიენტაციოა და არა დამოუკიდებლად დამოწმებული.</small>`:''}
 ${(w.qaFlags||[]).includes('foreign_ka_phonetic')?`<small class="lm-source-note">ℹ სიტყვის ქართული ფონეტიკა წყაროში არ არის.</small>`:''}
 <div class="lm-lesson-tts-actions"><button type="button" data-action="lesson-speak" data-term="${safe(w.term)}" aria-label="${safe(w.term)} სიტყვის მოსმენა">🔊 სიტყვა</button><button type="button" data-action="lesson-speak" data-rate="slow" data-term="${safe(w.term)}" aria-label="სიტყვის ნელა მოსმენა">🔊 0.7× სიტყვა</button>
 ${exampleState.usable?`<button type="button" data-action="lesson-speak" data-term="${safe(w.example)}" aria-label="მაგალითის მოსმენა">▶ წინადადება</button><button type="button" data-action="lesson-speak" data-rate="slow" data-term="${safe(w.example)}" aria-label="წინადადების ნელა მოსმენა">▶ 0.7× წინადადება</button>`:''}
 </div></div></details>`;
 }).join('');}
function dialogueMarkup(level,num){
 const d=a1Dialogue(level,num);
 if(!d)return '';
 return `<section class="lm-lesson-block lm-dialogue"><h2>💬 ყოველდღიური დიალოგი — ${safe(d.title)}</h2>
 <p class="lm-dialogue-grammar">${safe(d.grammar)}</p>
 <div class="lm-dialogue-lines">${d.lines.map(([person,de,ka])=>`<div class="lm-dialogue-line">
 <strong>${safe(person)}</strong><div><p lang="de">${safe(de)}</p><small>${safe(ka)}</small></div>
 <button type="button" data-action="lesson-speak" data-term="${safe(de)}" aria-label="მოისმინე დიალოგის ფრაზა">🔊</button>
 </div>`).join('')}</div><p class="lm-dialogue-note">დიალოგი დამატებითი სასწავლო მასალაა; გამოთქმა გენერირდება ბრაუზერის ხმოვანი სისტემით, როცა ხელმისაწვდომია.</p></section>`;
}
function assessmentSummary(level,num,vocab){
 const grammar=lessonGrammar(level,num);const g=grammar?grammarScore(session(level,num),grammar):null;
 const passed=vocab.pass&&(!g||g.pass);
 const attempted=vocab.done+(g?.done||0);
 const correct=vocab.correct+(g?.correct||0);
 const total=5+(grammar?.questions?.length||0);
 const percent=attempted?Math.round(correct/total*100):0;
 return `<div class="lm-assessment-summary" role="status" aria-label="გაკვეთილის შეფასების შეჯამება">
 <div class="lm-assessment-title"><strong>📊 შენი შეფასება</strong><span>${percent}% · ${correct}/${total}</span></div>
 <div class="lm-assessment-meter"><span style="width:${percent}%"></span></div>
 <div class="lm-assessment-breakdown"><span>📘 ლექსიკა: <b>${vocab.correct}/${5}</b> ${vocab.pass?'✓':'· მინ. 4'}</span>
 ${g?`<span>🧠 ${level} გრამატიკა: <b>${g.correct}/${grammar.questions.length}</b> ${g.pass?'✓':'· ყველა სწორი'}</span>`:''}</div>
 <small>${passed?'ყველა მოთხოვნა შესრულებულია — გაკვეთილი შეგიძლია დაასრულო.':
 !vocab.pass?'ჯერ დაასრულე ლექსიკის ტესტი მინიმუმ 4 სწორი პასუხით.':
 g&&!g.pass?'გრამატიკის ყველა შეკითხვას სწორად უნდა უპასუხო.':'გააგრძელე სწავლა.'}</small>
 </div>`;
}
function quizMarkup(level,num,quiz){
 const state=session(level,num),result=scores(state,quiz);
 return `<div class="lm-lesson-quiz-body"><div class="lm-quiz-heading"><h2>ცოდნის შემოწმება</h2><span>${result.done}/${quiz.length} შეკითხვა</span></div>
 ${quiz.map((q,i)=>`<fieldset class="lm-lesson-question"><legend>${i+1}. რას ნიშნავს „${safe(q.word.term)}“?</legend>
 ${q.options.map((text,j)=>`<button type="button" class="lm-lesson-choice ${state.answers[i]===j?'is-chosen':''} ${state.answers[i]!==undefined&&q.correct===j?'is-right':''} ${state.answers[i]===j&&j!==q.correct?'is-wrong':''}"
 data-action="lesson-answer" data-question="${i}" data-choice="${j}" ${state.answers[i]!==undefined?'disabled':''}>${String.fromCharCode(65+j)}. ${safe(text)}</button>`).join('')}
 </fieldset>`).join('')}
 ${result.done===5?`<div class="lm-lesson-feedback ${result.pass?'is-success':'is-retry'}" role="status">${result.pass?`✅ ლექსიკა: ${result.correct}/5 — ${lessonGrammar(level,num)?'გრამატიკის ტესტიც უნდა ჩააბარო':'გაკვეთილის დასრულება შეგიძლია'}`:`შედეგი: ${result.correct}/5 — საჭიროა მინიმუმ 4 სწორი პასუხი. <button type="button" data-action="lesson-retry">სცადე თავიდან</button>`}</div>`:'<p class="lm-lesson-hint">დაასრულე 5 შეკითხვა. ჩასაბარებლად საჭიროა მინიმუმ 4 სწორი პასუხი.</p>'}
 ${assessmentSummary(level,num,result)}
 <button class="gold-button lm-lesson-complete" data-action="complete-lesson" type="button" ${!canCompleteLesson(level,num)?'disabled':''}>${completedLesson(num,level)?'კიდევ ერთხელ გავლილია ✓':'გაკვეთილის დასრულება და შენახვა ✓'}</button></div>`;
}
export function renderLessonPlayer({level='A1',lessonNumber=1}={}){
 const title=germanLesson(level,lessonNumber)?.title||demoLessonTitles[level]?.[lessonNumber-1]||'სასწავლო გაკვეთილი';
 const head=internalBanner('lesson-detail',{level,lessonNumber});
 if(selectedLanguage()!=='de')return `<div class="internal-page lm-lesson-page">${head}<section class="lm-lesson-block"><h1>${safe(title)}</h1><p>ამ ეტაპზე წყაროდან სრული სასწავლო ბაზა გერმანულისთვისაა დაკავშირებული. დანარჩენი ენების გაკვეთილების სრული კონტენტი ჯერ არ არის დამატებული.</p><button type="button" data-section="lessons">გაკვეთილებზე დაბრუნება</button></section></div>`;
 if(!hasGermanLevel(level))return `<div class="internal-page lm-lesson-page">${head}<section class="lm-lesson-block"><p role="status">📖 ${level} დონის გაკვეთილი იტვირთება…</p></section></div>`;
 const data=sourceLesson(level,lessonNumber);
 if(!data?.words.length)return `<div class="internal-page lm-lesson-page">${head}<section class="lm-lesson-block"><p>გაკვეთილის მასალა ვერ მოიძებნა.</p></section></div>`;
 const quiz=quizData(data.words);
 const goal=data.plan.curriculum;
 return `<div class="internal-page lm-lesson-page">${head}
 <div class="lm-lesson-strip"><img src="assets/study/books.png" alt=""/><div><h1>${safe(title)}</h1><p>${level} · გაკვეთილი ${lessonNumber}/${germanLessonCount(level)} · ${data.words.length} ახალი სიტყვა</p></div></div>
 ${goal?`<section class="lm-lesson-block lm-v16-objectives" aria-label="გაკვეთილის სასწავლო მიზნები">
 <h2>🎯 ამ გაკვეთილის მიზანი</h2><p>${safe(goal.measurableObjective)}</p>
 <p class="lm-v16-practice"><strong>დამატებითი პრაქტიკა:</strong> ${safe(goal.practiceSuggestion)}</p>
 <small>ძირითადი შეფასება სრულდება არსებული ლექსიკისა და გრამატიკის ტესტებით. დამატებითი პრაქტიკის შესრულება ავტომატურად არ ფასდება.</small>
 </section>`:''}
 <section class="lm-lesson-block"><h2>📘 სიტყვები და მაგალითები</h2><p>გახსენი თითოეული სიტყვა ქართული თარგმანის, ფონეტიკისა და მაგალითისთვის.</p><div class="lm-lesson-words">${wordList(data.words)}</div></section>
 <details class="lm-lesson-block v167-pronunciation-guide"><summary>🔊 გერმანული გამოთქმის მოკლე სახელმძღვანელო — IPA და ქართული მიახლოება</summary>
 <p>ეს ზოგადი წესებია და არა ზემოთ მოცემული სიტყვების ინდივიდუალურად გადამოწმებული IPA. ქართული ტრანსკრიფცია მიახლოებითია; მოუსმინე ნამდვილ გერმანულ ხმას, როცა შესაძლებელია.</p>
 <div class="v167-guide-items">${germanPronunciationGuide.map(r=>`<div class="v167-guide-item"><strong>${safe(r.pattern)}</strong><span>${safe(r.sound)}</span><span lang="de">${safe(r.example)}</span><small>${safe(r.hint)}</small><button type="button" data-action="lesson-speak" data-term="${safe(r.example)}" aria-label="${safe(r.example)} სიტყვის მოსმენა">🔊</button></div>`).join('')}</div>
 </details>
 ${grammarMarkup(level,lessonNumber)}
 ${dialogueMarkup(level,lessonNumber)}
 ${advancedTopicMarkup(level,lessonNumber)}
 ${productionMarkup(level,lessonNumber,lessonGrammar(level,lessonNumber))}
 <section class="lm-lesson-block lm-lesson-quiz" id="lesson-knowledge-check">${quizMarkup(level,lessonNumber,quiz)}</section>
 <button type="button" class="lm-lesson-back" data-section="lessons">← გაკვეთილების ჩამონათვალი</button>
 <p class="lm-lesson-disclaimer">გრამატიკის მაგალითები სარედაქციო სასწავლო მასალაა და ლექსიკის წყაროს პირდაპირი ნაწყვეტი არ არის. სიტყვების მონაცემები მოწოდებული A1–C2 JSON კრებულიდანაა. CEFR კლასიფიკაცია და ფონეტიკა ოფიციალურად არ არის დამოწმებული. გაკვეთილი სრულდება მხოლოდ ტესტის ჩაბარების შემდეგ.</p></div>`;
}
export function lessonPlayerAction(action,d,root,level,num){
 if(!hasGermanLevel(level))return {handled:false};
 const state=session(level,num),unit=lessonGrammar(level,num);
 if(action.startsWith('lesson-grammar-')){
  if(!unit)return {handled:false};
  const container=root.querySelector('.lm-lesson-grammar-practice');if(!container)return {handled:false};
  const i=Number(d.question),q=unit.questions[i];
  state.wordOrders??={};
  if(action==='lesson-grammar-retry'){state.grammarAnswers={};state.wordOrders={};state.grammarDrafts={};}
  else if(!Number.isInteger(i)||!q||state.grammarAnswers[i]!==undefined)return {handled:true};
  else if(action==='lesson-grammar-answer'){
   const j=Number(d.choice);
   if((q.type&&q.type!=='choice')||!Number.isInteger(j)||j<0||j>=q.a.length)return {handled:true};
   state.grammarAnswers[i]=j;
  }else if(action==='lesson-grammar-token'&&q.type==='order'){
   const n=Number(d.token),tokens=q.sentence.split(/\s+/);
   const current=state.wordOrders[i]||[];
   if(Number.isInteger(n)&&n>=0&&n<tokens.length&&!current.includes(n))state.wordOrders[i]=[...current,n];
  }else if(action==='lesson-grammar-undo'&&q.type==='order'){
   state.wordOrders[i]=(state.wordOrders[i]||[]).slice(0,-1);
  }else if(action==='lesson-grammar-check'){
   if(q.type==='fill'||q.type==='rewrite'){
    const input=container.querySelector(`#a2-blank-${i}`);
    const value=input?.value.trim()||'';if(!value)return {handled:true};
    state.grammarAnswers[i]=value;state.grammarDrafts??={};state.grammarDrafts[i]=value;
   }else if(q.type==='order'){
    const selection=state.wordOrders[i]||[];const tokens=q.sentence.split(/\s+/);
    if(selection.length!==tokens.length)return {handled:true};
    state.grammarAnswers[i]=selection.map(index=>tokens[index]).join(' ');
   }else return {handled:true};
  }else return {handled:false};
  if(action==='lesson-grammar-answer'||action==='lesson-grammar-check'){
   const selected=state.grammarAnswers[i];
   if(selected!==undefined)recordLearningAttempt(level,num,'grammar',String(i+1),grammarCorrect(q,selected)).catch(e=>console.warn('Mistake storage:',e.message));
  }
  container.outerHTML=grammarQuizMarkup(level,num,unit);
 }else if(action==='lesson-answer'||action==='lesson-retry'){
  const data=sourceLesson(level,num);if(!data?.words.length)return {handled:false};
  if(action==='lesson-retry')state.answers={};
  else{
   const i=Number(d.question),j=Number(d.choice);
   if(!Number.isInteger(i)||i<0||i>=5||![0,1,2].includes(j)||state.answers[i]!==undefined)return {handled:true};
   state.answers[i]=j;
   const picked=quizData(data.words)[i];
   if(picked)recordLearningAttempt(level,num,'vocabulary',picked.word.id,j===picked.correct).catch(e=>console.warn('Mistake storage:',e.message));
  }
 }else return {handled:false};
 const quiz=root.querySelector('.lm-lesson-quiz-body');
 const data=sourceLesson(level,num);if(quiz&&data?.words.length)quiz.outerHTML=quizMarkup(level,num,quizData(data.words));
 return {handled:true};
}

export function rememberGrammarDraft(level,num,index,value){
 const unit=lessonGrammar(level,num);const i=Number(index);
 if(!unit||!Number.isInteger(i)||!['fill','rewrite'].includes(unit.questions[i]?.type))return;
 const state=session(level,num);state.grammarDrafts??={};state.grammarDrafts[i]=String(value).slice(0,90);
}
