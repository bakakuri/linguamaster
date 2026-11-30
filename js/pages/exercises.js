import {logStudyEvent} from '../core/supabase.js';
import {progressSnapshot,invalidateProgress} from '../core/progress-sync.js';
import {escapeHTML,languages} from '../core/data.js';
import {selectedLanguage,currentUser} from '../core/store.js';
import {vocabularyFor} from '../data/vocabulary-catalog.js';
import {germanLevel} from '../data/german-course.js';
import {exampleQuality} from '../core/example-quality-v16-4.js';
import {normalizeAnswer,matchesAnswer,translationChoices,sentenceTokens,isCorrectOrder,correctionFor,fillFor} from '../core/practice-engine-v17.js';

// A deliberately local, no-framework practice module. Existing shell and banner are not touched.
const modes=[
 {id:'vocabulary',label:'ლექსიკა',description:'სიტყვების მნიშვნელობები',icon:'vocabulary',theme:'violet'},
 {id:'grammar',label:'გრამატიკა',description:'წინადადებების წესები',icon:'grammar',theme:'peach'},
 {id:'listening',label:'მოსმენა',description:'მოისმინე და გამოიცანი',icon:'listening',theme:'cyan'},
 {id:'speaking',label:'საუბარი',description:'გამოთქმის პრაქტიკა',icon:'speaking',theme:'pink'},
 {id:'writing',label:'კითხვა და წერა',description:'წერითი სავარჯიშოები',icon:'writing',theme:'mint'},
 {id:'games',label:'თამაშები',description:'წყვილების პოვნა',icon:'games',theme:'lemon'},
 {id:'fill',label:'გამოტოვებული სიტყვა',description:'ჩაწერე სწორი ფორმა',icon:'../study/notepad',theme:'cyan'},
 {id:'order',label:'წინადადების აწყობა',description:'დაალაგე სიტყვები',icon:'../study/dumbbell',theme:'peach'},
 {id:'correct',label:'შეცდომების გასწორება',description:'იპოვე გრამატიკული შეცდომა',icon:'../study/correct',theme:'mint'}
];
const grammarBank={
 de:[['Ich ___ Deutsch.','lerne',['lernt','lernen','lerne','lernst'],'Ich-სთან ზმნა lernen იღებს ფორმას lerne.'],['Er ___ in Berlin.','wohnt',['wohnen','wohnst','wohnt','wohne'],'er-სთან wohnen იღებს ფორმას wohnt.'],['Wir ___ aus Georgien.','kommen',['komme','kommt','kommst','kommen'],'wir-სთან kommen ფორმაა kommen.']],
 en:[['She ___ English.','speaks',['speak','speaks','speaking','spoken'],'მესამე პირში Present Simple-ს ჩვეულებრივ -s ემატება.'],['I ___ a student.','am',['is','are','am','be'],'I-სთან გამოიყენება am.'],['They ___ at home.','are',['is','am','be','are'],'They-სთან გამოიყენება are.']],
 es:[['Yo ___ español.','hablo',['hablas','hablan','habla','hablo'],'hablar-ის პირველი პირის ფორმაა hablo.'],['Ella ___ en Madrid.','vive',['vivo','viven','vive','vivimos'],'Ella-სთან vivir არის vive.'],['Nosotros ___ estudiantes.','somos',['soy','es','son','somos'],'nosotros-სთან ser არის somos.']],
 fr:[['Je ___ français.','parle',['parles','parle','parlons','parlez'],'je-სთან parler არის parle.'],['Il ___ à Paris.','habite',['habites','habitons','habite','habitez'],'il-სთან habiter არის habite.'],['Nous ___ contents.','sommes',['êtes','sont','suis','sommes'],'nous-სთან être არის sommes.']],
 it:[['Io ___ italiano.','parlo',['parli','parla','parlo','parlano'],'io-სთან parlare არის parlo.'],['Lei ___ a Roma.','vive',['vivo','vivono','vivi','vive'],'lei-სთან vivere არის vive.'],['Noi ___ studenti.','siamo',['sono','sei','siamo','siete'],'noi-სთან essere არის siamo.']]
};
const ROUND=10;
const state={mode:null,index:0,score:0,answered:false,selected:'',matches:[],choice:'',lang:'de',level:'A1',owner:'guest',orderIds:[],step:0,right:0,wrong:0,finished:false,recorded:false,mistakes:0};
// Each exercise continues where the learner stopped last time, so rounds do not repeat.
const posKey=mode=>`lm-ex-pos:${state.owner}:${state.lang}:${state.level}:${mode}`;
const loadPos=mode=>{try{return Math.max(0,Number(localStorage.getItem(posKey(mode)))||0)}catch{return 0}};
const savePos=()=>{try{if(state.mode)localStorage.setItem(posKey(state.mode),String(state.index))}catch{}};
const fresh=(mode=state.mode)=>({index:loadPos(mode),step:0,right:0,wrong:0,finished:false,recorded:false,mistakes:0,score:0,answered:false,selected:'',matches:[],choice:'',orderIds:[]});
let speechAttempt=0;
const resetForLanguage=lang=>{
 const owner=currentUser()?.id||currentUser()?.email||'guest';
 if(lang!==state.lang||state.owner!==owner||(lang==='de'&&state.level!==germanLevel())){speechAttempt++;Object.assign(state,{lang,owner,level:germanLevel(),mode:null,index:0,score:0,answered:false,selected:'',matches:[],choice:'',orderIds:[]});}
};
const h=v=>escapeHTML(v??'');
const src=name=>`assets/exercise/${name}.png`;
function words(){return vocabularyFor(selectedLanguage());}
function currentWord(){const list=words();return list.length?list[state.index%list.length]:null;}
function spokenLanguage(){return {de:'de-DE',en:'en-GB',es:'es-ES',fr:'fr-FR',it:'it-IT'}[selectedLanguage()]||'de-DE';}
function optionsFor(index){
 const source=words();const chosen=source[index%source.length];
 const other=[...new Set(source.filter(w=>w.translation!==chosen.translation).map(w=>w.translation))];
 const picks=[chosen.translation,...[0,Math.floor(other.length/3),Math.floor(other.length*2/3)].map(x=>other[(x+index)%other.length])];
 return [...new Set(picks)].sort((a,b)=>((a.length+index*7)%11)-((b.length+index*7)%11));
}
const GROUPS=[
 {title:'სიტყვები',icon:'vocabulary',ids:['vocabulary','listening','writing','games']},
 {title:'გრამატიკა',icon:'grammar',ids:['grammar','fill','order','correct']},
 {title:'საუბარი',icon:'speaking',ids:['speaking']}
];
function modeStats(id){
 const s=progressSnapshot(),done=Number(s.modes?.[id])||0,right=Number(s.modesRight?.[id])||0;
 return {done,right,wrong:Math.max(0,done-right),pct:done?Math.round(right/done*100):0};
}
function categoryCards(){
 const allowed=modes.filter(mode=>selectedLanguage()==='de'||!['fill','order','correct'].includes(mode.id));
 const s=progressSnapshot(),total=s.exercisesRight+s.exercisesWrong;
 return `<div class="ex-summary">
   <div><b>${total}</b><small>შესრულებული</small></div>
   <div class="ok"><b>${s.exercisesRight}</b><small>სწორი</small></div>
   <div class="bad"><b>${s.exercisesWrong}</b><small>შეცდომით</small></div>
   <div><b>${total?Math.round(s.exercisesRight/total*100):0}%</b><small>სიზუსტე</small></div>
  </div>
  ${GROUPS.map(g=>{const list=g.ids.map(id=>allowed.find(m=>m.id===id)).filter(Boolean);if(!list.length)return '';return `<section class="ex-group">
   <h3><img src="${src(g.icon)}" alt="">${g.title}</h3>
   <div class="exercise-grid" role="list">${list.map(mode=>{const st=modeStats(mode.id);return `
   <button class="exercise-category exercise-theme-${mode.theme}" type="button" data-action="exercise-start" data-exercise-mode="${mode.id}" role="listitem">
    <img class="exercise-category-art" src="${src(mode.icon)}" alt="" loading="lazy">
    <strong>${mode.label}</strong><small>${mode.description}</small>
    <span class="ex-stat">${st.done?`<b class="ok">✓ ${st.right}</b><b class="bad">✕ ${st.wrong}</b><i style="--p:${st.pct}%"></i>`:'<em>ჯერ არ გაგივლია</em>'}</span>
   </button>`}).join('')}</div></section>`}).join('')}
  <p class="exercise-disclaimer">ერთი რაუნდი ${ROUND} დავალებაა. ყოველი პასუხი მაშინვე ითვლება პროფილში, პროგრესსა და მიღწევებში.</p>`;
}
function shuffledMatching(){
 const list=words(), start=(state.index*3)%Math.max(1,list.length-3);
 const three=[];for(const word of list.slice(start)){if(!three.some(x=>x.translation===word.translation))three.push(word);if(three.length===3)break;}
 return three;
}
function matchMarkup(){
 const items=shuffledMatching();const translations=[items[2],items[0],items[1]];
 return `<div class="exercise-match-board">
  <div class="exercise-match-col">${items.map(w=>`<button class="exercise-match-choice ${state.matches.includes(w.id)?'is-matched':''} ${state.choice==='term:'+w.id?'is-picked':''}" data-action="exercise-match" data-answer="term:${h(w.id)}" ${state.matches.includes(w.id)?'disabled':''}>${h(w.term)}</button>`).join('')}</div>
  <div class="exercise-match-col">${translations.map(w=>`<button class="exercise-match-choice ${state.matches.includes(w.id)?'is-matched':''} ${state.choice==='translation:'+w.id?'is-picked':''}" data-action="exercise-match" data-answer="translation:${h(w.id)}" ${state.matches.includes(w.id)?'disabled':''}>${h(w.translation)}</button>`).join('')}</div>
 </div>${state.matches.length===3?'<p class="exercise-feedback is-correct" role="status">ყველა წყვილი სწორია! 🎉</p>':'<p class="exercise-practice-hint">შეაერთე სიტყვა და მისი ქართული მნიშვნელობა.</p>'}`;
}
function questionMarkup(){
 const lang=selectedLanguage(),word=currentWord(),idx=state.index;
 if(state.mode==='fill'||state.mode==='order'||state.mode==='correct')return advancedMarkup();
 if(!word){return '<p class="exercise-practice-hint">ლექსიკონი იტვირთება. სცადე მოგვიანებით.</p>';}
 if(state.mode==='grammar'){
  const bank=grammarBank[lang],question=bank[idx%bank.length];
  return `<span class="exercise-question-label">შეავსე გამოტოვებული ადგილი</span><h3 class="exercise-question">${h(question[0])}</h3>${answerButtons(question[2],question[1])}${feedbackMarkup()}`;
 }
 if(state.mode==='speaking')return `<span class="exercise-question-label">სწორი გამოთქმის პრაქტიკა</span><h3 class="exercise-question">${h(word.term)}</h3><p class="exercise-pronunciation">${h(word.phonetic)}</p>
  <button class="exercise-audio-button" data-action="exercise-audio" type="button"> <span aria-hidden="true">🔊</span> მოისმინე</button>
  <button class="exercise-speech-button" data-action="exercise-record" type="button">🎙️ წარმოთქვი მიკროფონით</button>
  <button class="exercise-self-check" data-action="exercise-self-check" type="button">თავად შევამოწმე გამოთქმა</button>${feedbackMarkup()}`;
 if(state.mode==='writing')return `<span class="exercise-question-label">გადათარგმნე უცხო ენაზე</span><h3 class="exercise-question">${h(word.translation)}</h3>
   <label class="exercise-writing-label" for="exercise-writing-answer">შენი პასუხი</label>
   <input id="exercise-writing-answer" type="text" autocomplete="off" placeholder="დაწერე სიტყვა..." ${state.answered?'disabled':''}>
   <button class="exercise-check-button" data-action="exercise-check-writing" type="button" ${state.answered?'disabled':''}>პასუხის შემოწმება</button>${feedbackMarkup()}`;
 if(state.mode==='games')return matchMarkup();
 return `<span class="exercise-question-label">${state.mode==='listening'?'მოისმინე სიტყვა და აირჩიე მნიშვნელობა':'რას ნიშნავს ეს სიტყვა?'}</span>
  ${state.mode==='listening'?`<button class="exercise-audio-large" type="button" data-action="exercise-audio" aria-label="სიტყვის მოსმენა">🔊</button><p class="exercise-practice-hint">გამოთქმა მოუსმინე და აირჩიე სწორი თარგმანი</p>`:`<h3 class="exercise-question">${h(word.term)}</h3><p class="exercise-pronunciation">${h(word.phonetic)}</p>`}
  ${answerButtons(optionsFor(idx),word.translation)}${feedbackMarkup()}`;
}
// V17.0: typed gaps, sentence order and error correction use curated material.
function orderSource(){
 const source=words().filter(w=>w?.example&&w?.exampleKa&&exampleQuality(w).usable&&sentenceTokens(w.example).length);
 if(!source.length)return null;
 return source[state.index%source.length];
}
function advancedMarkup(){
 if(selectedLanguage()!=='de')return '<p class="exercise-practice-hint">ამ ეტაპზე ეს სავარჯიშოები გერმანულ A1–C2 კურსს მოიცავს.</p>';
 const level=germanLevel();
 if(state.mode==='fill'){
  const task=fillFor(level,state.index);
  return `<span class="exercise-question-label">შეავსე გამოტოვებული სიტყვა · ${h(level)}</span>
   <h3 class="exercise-question">${h(task.prompt)}</h3>
   <label for="v170-answer">დაწერე სწორი ფორმა</label><input id="v170-answer" class="v170-answer-input" type="text" autocomplete="off" ${state.answered?'disabled':''}>
   <button class="exercise-check-button" type="button" data-action="exercise-check-advanced" ${state.answered?'disabled':''}>შეამოწმე</button>
   ${state.answered?`<p class="v170-feedback ${state.selected==='correct'?'right':'wrong'}">სწორი პასუხი: ${h(task.answer)} · ${h(task.hint)}</p>`:''}`;
 }
 if(state.mode==='correct'){
  const task=correctionFor(level,state.index);
  return `<span class="exercise-question-label">შეასწორე წინადადება · ${h(level)}</span><h3 class="exercise-question">${h(task.wrong)}</h3>
   <label for="v170-answer">სწორი წინადადება</label><textarea id="v170-answer" class="v170-answer-input" rows="2" ${state.answered?'disabled':''}></textarea>
   <button class="exercise-check-button" type="button" data-action="exercise-check-advanced" ${state.answered?'disabled':''}>შეამოწმე</button>
   ${state.answered?`<p class="v170-feedback ${state.selected==='correct'?'right':'wrong'}">სწორი ფორმა: ${h(task.right)} · ${h(task.explanation)}</p>`:''}`;
 }
 const word=orderSource();if(!word)return '<p>ამ დონეზე შესაფერისი წინადადება ვერ მოიძებნა.</p>';
 const tiles=sentenceTokens(word.example,state.index),selected=new Set(state.orderIds);
 const ordered=state.orderIds.map(id=>tiles.find(t=>t.id===id)).filter(Boolean);
 return `<span class="exercise-question-label">დაალაგე სიტყვები გერმანულ წინადადებად</span>
  <p class="v170-order-translation">${h(word.exampleKa)}</p><div class="v170-order-picked" aria-live="polite">${ordered.length?ordered.map(t=>`<button type="button" data-action="exercise-order-undo" data-id="${t.id}" ${state.answered?'disabled':''}>${h(t.text)} ↶</button>`).join(''):'დააჭირე ქვემოთ მოცემულ სიტყვებს სწორი თანმიმდევრობით'}</div>
  <div class="v170-order-tiles">${tiles.filter(t=>!selected.has(t.id)).map(t=>`<button type="button" data-action="exercise-order-pick" data-id="${t.id}" ${state.answered?'disabled':''}>${h(t.text)}</button>`).join('')}</div>
  <button class="exercise-check-button" type="button" data-action="exercise-check-advanced" ${state.answered?'disabled':''}>შემოწმება</button>
  ${state.answered?`<p class="v170-feedback ${state.selected==='correct'?'right':'wrong'}">სწორი წინადადება: ${h(word.example)}</p>`:''}`;
}
function answerButtons(values,correct){return `<div class="exercise-answer-options">${values.map((v,i)=>`<button type="button" class="exercise-answer-choice ${state.answered&&v===correct?'is-correct':''} ${state.answered&&v===state.selected&&v!==correct?'is-wrong':''}" data-action="exercise-answer" data-answer="${h(v)}" ${state.answered?'disabled':''}>${String.fromCharCode(65+i)}. ${h(v)}</button>`).join('')}</div>`;}
function feedbackMarkup(){return `<div class="exercise-feedback ${state.answered?(state.selected==='correct'?'is-correct':'is-wrong'):''}" role="status" aria-live="polite">${state.answered?(state.selected==='correct'?'სწორია! შესანიშნავია.':'პასუხი არასწორია — სწორი პასუხი ნაჩვენებია ან შეტყობინებაშია.'):''}</div>`;}
function summaryMarkup(mode){
 const total=state.right+state.wrong,pct=total?Math.round(state.right/total*100):0;
 const mood=pct>=90?'🏆 შესანიშნავია!':pct>=70?'🎉 კარგი შედეგია!':pct>=40?'💪 ცოტაც და გამოგივა!':'📚 სცადე კიდევ ერთხელ';
 return `<section class="exercise-session ex-done" aria-label="რაუნდის შედეგი">
  <img src="${src(mode.icon)}" alt="" class="ex-done-art">
  <h3>${mood}</h3>
  <div class="ex-done-ring" style="--p:${pct}"><b>${pct}%</b></div>
  <p><b class="ok">✓ ${state.right} სწორი</b> · <b class="bad">✕ ${state.wrong} შეცდომა</b> · +${state.right*10} XP</p>
  <div class="ex-done-actions"><button class="gold-button" type="button" data-action="exercise-again">კიდევ ერთი რაუნდი</button><button class="text-button" type="button" data-action="exercise-back">კატეგორიები</button></div>
 </section>`;
}
function practiceMarkup(){
 const mode=modes.find(m=>m.id===state.mode);if(!mode)return categoryCards();
 if(state.finished)return summaryMarkup(mode);
 const canNext=state.answered||(state.mode==='games'&&state.matches.length===3);
 return `<section class="exercise-session" aria-label="${h(mode.label)} სავარჯიშო">
  <div class="exercise-session-top"><button class="exercise-back" type="button" data-action="exercise-back">‹ კატეგორიები</button><span class="ex-counts"><b class="ok">✓ ${state.right}</b><b class="bad">✕ ${state.wrong}</b></span></div>
  <div class="exercise-session-label"><img src="${src(mode.icon)}" alt=""/><div><strong>${mode.label}</strong><small>დავალება ${state.step+1} / ${ROUND}</small></div></div>
  <div class="lm-deck-bar ex-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${ROUND}" aria-valuenow="${state.step}"><i style="width:${Math.round(state.step/ROUND*100)}%"></i></div>
  <div class="exercise-prompt ${state.answered?(state.selected==='correct'?'is-right':'is-wrong'):''}">${questionMarkup()}</div>
  <div class="exercise-session-bottom"><button class="exercise-next-question ${canNext?'is-ready':''}" type="button" data-action="exercise-next">${state.step+1>=ROUND?'დასრულება':canNext?'შემდეგი დავალება':'გამოტოვება'} <span aria-hidden="true">→</span></button></div>
 </section>`;
}
export function renderExercises(){resetForLanguage(selectedLanguage());return `<section class="exercise-panel" aria-labelledby="exercise-heading">
 <div class="exercise-panel-heading"><h2 id="exercise-heading">აირჩიე სავარჯიშო</h2></div>
 <div class="exercise-workspace">${state.mode?practiceMarkup():categoryCards()}</div>
 </section>`;}
function renderWorkspace(root){const el=root.querySelector('.exercise-workspace');if(!el)return;el.innerHTML=state.mode?practiceMarkup():categoryCards();}
const canonical=s=>String(s||'').trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.!?¡¿,;:]/g,'').replace(/\s+/g,' ');
function speakTerm(term){if(!('speechSynthesis'in window))return false;
 try{const utterance=new SpeechSynthesisUtterance(term);utterance.lang=spokenLanguage();utterance.rate=.84;speechSynthesis.cancel();speechSynthesis.speak(utterance);return true;}catch{return false;}}
function updateFeedback(root,message,correct){const feedback=root.querySelector('.exercise-feedback');if(feedback){feedback.textContent=message;feedback.classList.toggle('is-correct',!!correct);feedback.classList.toggle('is-wrong',!correct);}}
// V19.2: every answer is recorded once, the moment it is given (not when "next" is pressed),
// so the profile, progress and achievements see right and wrong answers.
function record(right,extra={},score=right?100:0){
 if(state.recorded||!state.mode)return;
 state.recorded=true;
 if(right)state.right++;else state.wrong++;
 logStudyEvent('exercise_completed',selectedLanguage(),Math.max(0,Math.min(100,score)),{mode:state.mode,source:'exercise-categories',level:germanLevel(),...extra})
  .catch(e=>console.warn('Exercise sync:',e.message));
}

export function exerciseAction(action,dataset,root=document){
 if(!root.querySelector('.exercise-panel'))return {handled:false};
 let message='';const lang=selectedLanguage();
 resetForLanguage(lang);
 switch(action){
  case 'exercise-start':{const mode=modes.find(m=>m.id===dataset.exerciseMode);if(!mode)return {handled:true};speechAttempt++;Object.assign(state,{mode:mode.id,...fresh(mode.id)});break;}
  case 'exercise-back':speechAttempt++;if(state.right+state.wrong)invalidateProgress(lang);state.mode=null;break;
  case 'exercise-next':{
   speechAttempt++;
   state.step++;state.index++;savePos();
   Object.assign(state,{answered:false,selected:'',matches:[],choice:'',orderIds:[],recorded:false,mistakes:0});
   if(state.step>=ROUND){state.finished=true;invalidateProgress(lang);}
   break;
  }
  case 'exercise-again':speechAttempt++;Object.assign(state,fresh());break;
  case 'exercise-audio':return {handled:true,message:currentWord()&&speakTerm(currentWord().term)?'':'აუდიო ან სიტყვა ამ ბრაუზერში მიუწვდომელია'};
  case 'exercise-answer':{
   if(state.answered||!['vocabulary','grammar','listening'].includes(state.mode))return {handled:true};
   const correct=state.mode==='grammar'?grammarBank[lang][state.index%grammarBank[lang].length][1]:currentWord().translation;
   const right=matchesAnswer(dataset.answer,correct);state.answered=true;state.selected=right?'correct':dataset.answer;if(right)state.score+=10;record(right);
   if(!right)message='სწორი პასუხი: '+correct;
   break;
  }
  case 'exercise-check-writing':{
   if(state.answered)return {handled:true};const answer=root.querySelector('#exercise-writing-answer')?.value||'';if(!answer.trim())return {handled:true,message:'ჯერ ჩაწერე შენი პასუხი'};
   const right=matchesAnswer(answer,currentWord().term);state.answered=true;state.selected=right?'correct':answer;record(right);
   if(right)state.score+=10;else message='სწორი პასუხი: '+currentWord().term;
   break;
  }
  case 'exercise-self-check':{if(!state.answered){state.answered=true;state.selected='correct';state.score+=5;record(true,{self_check:true});message='თვითშეფასება დაფიქსირდა (+5 ქულა)';}break;}
  case 'exercise-record':{
   const API=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!API)return {handled:true,message:'ხმის ამოცნობა ამ ბრაუზერში არ არის მხარდაჭერილი. გამოიყენე თვითშეფასება.'};
   try{const rec=new API();rec.lang=spokenLanguage();rec.interimResults=false;
    const expectedTerm=currentWord().term,expectedIndex=state.index,expectedMode=state.mode,expectedLanguage=lang,attempt=++speechAttempt;
    const stillCurrent=()=>attempt===speechAttempt&&state.index===expectedIndex&&state.mode===expectedMode
      &&state.lang===expectedLanguage&&selectedLanguage()===expectedLanguage&&Boolean(root.querySelector('.exercise-panel'));
    rec.onresult=e=>{
    if(!stillCurrent())return;
    const heard=e.results[0][0].transcript;
    const right=matchesAnswer(heard,expectedTerm);
    if(right&&!state.answered){state.score+=10;state.answered=true;state.selected='correct';record(true,{speech:true});renderWorkspace(root);}
    updateFeedback(root,`ამოვიცანი: ${heard}. ${right?'სწორია!':'შეადარე ნიმუშს და სცადე ხელახლა.'}`,right);
   };rec.onerror=e=>{if(stillCurrent())updateFeedback(root,'მიკროფონის შეცდომა: '+e.error,false)};rec.start();return {handled:true,message:'მიკროფონი ჩართულია'};
   }catch{return {handled:true,message:'მიკროფონის ჩართვა ვერ მოხერხდა'};}
  }
  case 'exercise-order-pick':{
   if(state.mode!=='order'||state.answered)return {handled:true};
   const word=orderSource(),tiles=sentenceTokens(word?.example,state.index),id=Number(dataset.id);
   if(tiles.some(t=>t.id===id)&&!state.orderIds.includes(id))state.orderIds.push(id);
   break;
  }
  case 'exercise-order-undo':{
   if(state.mode==='order'&&!state.answered)state.orderIds=state.orderIds.filter(id=>id!==Number(dataset.id));
   break;
  }
  case 'exercise-check-advanced':{
   if(state.answered||!['fill','order','correct'].includes(state.mode)||lang!=='de')return {handled:true};
   let right=false,reference='';
   if(state.mode==='fill'){
    reference=fillFor(germanLevel(),state.index).answer;
    const given=root.querySelector('#v170-answer')?.value||'';if(!given.trim())return {handled:true,message:'ჯერ შეიყვანე პასუხი'};
    right=matchesAnswer(given,reference);
   }else if(state.mode==='correct'){
    reference=correctionFor(germanLevel(),state.index).right;
    const given=root.querySelector('#v170-answer')?.value||'';if(!given.trim())return {handled:true,message:'ჯერ ჩაწერე გასწორებული წინადადება'};
    right=matchesAnswer(given,reference);
   }else{
    const word=orderSource(),tiles=sentenceTokens(word?.example,state.index);
    if(!tiles.length||state.orderIds.length!==tiles.length)return {handled:true,message:'ჯერ ყველა სიტყვა დაალაგე'};
    reference=word.example;right=isCorrectOrder(state.orderIds,tiles.length);
   }
   state.answered=true;state.selected=right?'correct':'wrong';if(right)state.score+=10;record(right);
   message=right?'სწორია! +10 ქულა':'სწორი პასუხი: '+reference;
   break;
  }
  case 'exercise-match':{
   if(state.mode!=='games'||state.matches.length===3)return {handled:true};
   const [side,id]=(dataset.answer||'').split(':');if(!['term','translation'].includes(side)||!id||state.matches.includes(id))break;
   const before=state.choice;
   if(!before){state.choice=side+':'+id;break;}
   const [otherSide,otherId]=before.split(':');
   if(otherSide===side){state.choice=side+':'+id;break;}
   if(otherId===id){state.matches.push(id);state.score+=10;message='სწორია!';if(state.matches.length===3){state.answered=true;state.selected=state.mistakes?'partial':'correct';record(state.mistakes===0,{mistakes:state.mistakes},Math.max(0,100-state.mistakes*25));}}else{state.mistakes++;message='არ დაემთხვა. სცადე თავიდან.';}
   state.choice='';break;
  }
  default:return {handled:false};
 }
 renderWorkspace(root);
 if(message&&root.querySelector('.exercise-feedback')&&['exercise-check-writing','exercise-answer'].includes(action)){
  updateFeedback(root,message,false);return {handled:true};
 }
 return {handled:true,message};
}

// Category stats repaint when fresh totals arrive from the server.
if(typeof document!=='undefined')document.addEventListener('linguamaster-progress-updated',()=>{if(!state.mode)renderWorkspace(document);});
