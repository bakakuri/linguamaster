import {logStudyEvent} from '../core/supabase.js';
import {escapeHTML,languages} from '../core/data.js';
import {selectedLanguage,currentUser} from '../core/store.js';
import {vocabularyFor} from '../data/vocabulary-catalog.js';

// A deliberately local, no-framework practice module. Existing shell and banner are not touched.
const modes=[
 {id:'vocabulary',label:'ლექსიკა',description:'სიტყვების მნიშვნელობები',icon:'vocabulary',theme:'violet'},
 {id:'grammar',label:'გრამატიკა',description:'წინადადებების წესები',icon:'grammar',theme:'peach'},
 {id:'listening',label:'მოსმენა',description:'მოისმინე და გამოიცანი',icon:'listening',theme:'cyan'},
 {id:'speaking',label:'საუბარი',description:'გამოთქმის პრაქტიკა',icon:'speaking',theme:'pink'},
 {id:'writing',label:'კითხვა და წერა',description:'წერითი სავარჯიშოები',icon:'writing',theme:'mint'},
 {id:'games',label:'თამაშები',description:'წყვილების პოვნა',icon:'games',theme:'lemon'}
];
const grammarBank={
 de:[['Ich ___ Deutsch.','lerne',['lernt','lernen','lerne','lernst'],'Ich-სთან ზმნა lernen იღებს ფორმას lerne.'],['Er ___ in Berlin.','wohnt',['wohnen','wohnst','wohnt','wohne'],'er-სთან wohnen იღებს ფორმას wohnt.'],['Wir ___ aus Georgien.','kommen',['komme','kommt','kommst','kommen'],'wir-სთან kommen ფორმაა kommen.']],
 en:[['She ___ English.','speaks',['speak','speaks','speaking','spoken'],'მესამე პირში Present Simple-ს ჩვეულებრივ -s ემატება.'],['I ___ a student.','am',['is','are','am','be'],'I-სთან გამოიყენება am.'],['They ___ at home.','are',['is','am','be','are'],'They-სთან გამოიყენება are.']],
 es:[['Yo ___ español.','hablo',['hablas','hablan','habla','hablo'],'hablar-ის პირველი პირის ფორმაა hablo.'],['Ella ___ en Madrid.','vive',['vivo','viven','vive','vivimos'],'Ella-სთან vivir არის vive.'],['Nosotros ___ estudiantes.','somos',['soy','es','son','somos'],'nosotros-სთან ser არის somos.']],
 fr:[['Je ___ français.','parle',['parles','parle','parlons','parlez'],'je-სთან parler არის parle.'],['Il ___ à Paris.','habite',['habites','habitons','habite','habitez'],'il-სთან habiter არის habite.'],['Nous ___ contents.','sommes',['êtes','sont','suis','sommes'],'nous-სთან être არის sommes.']],
 it:[['Io ___ italiano.','parlo',['parli','parla','parlo','parlano'],'io-სთან parlare არის parlo.'],['Lei ___ a Roma.','vive',['vivo','vivono','vivi','vive'],'lei-სთან vivere არის vive.'],['Noi ___ studenti.','siamo',['sono','sei','siamo','siete'],'noi-სთან essere არის siamo.']]
};
const state={mode:null,index:0,score:0,answered:false,selected:'',matches:[],choice:'',lang:'de'};
const h=v=>escapeHTML(v??'');
const src=name=>`assets/exercise/${name}.png`;
function words(){return vocabularyFor(selectedLanguage());}
function currentWord(){const list=words();return list[state.index%list.length];}
function spokenLanguage(){return {de:'de-DE',en:'en-GB',es:'es-ES',fr:'fr-FR',it:'it-IT'}[selectedLanguage()]||'de-DE';}
function optionsFor(index){
 const source=words();const chosen=source[index%source.length];
 const other=[...new Set(source.filter(w=>w.translation!==chosen.translation).map(w=>w.translation))];
 const picks=[chosen.translation,...[0,Math.floor(other.length/3),Math.floor(other.length*2/3)].map(x=>other[(x+index)%other.length])];
 return [...new Set(picks)].sort((a,b)=>((a.length+index*7)%11)-((b.length+index*7)%11));
}
function categoryCards(){return `<div class="exercise-grid" role="list">${modes.map(mode=>`
 <button class="exercise-category exercise-theme-${mode.theme}" type="button" data-action="exercise-start" data-exercise-mode="${mode.id}" role="listitem">
  <img class="exercise-category-art" src="${src(mode.icon)}" alt="" loading="lazy">
  <strong>${mode.label}</strong><small>${mode.description}</small>
 </button>`).join('')}</div>
 <p class="exercise-disclaimer">სავარჯიშოები ეფუძნება ადგილობრივ სადემონსტრაციო ლექსიკონს. ქულები ამ სესიაში ითვლება.</p>`;}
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
function answerButtons(values,correct){return `<div class="exercise-answer-options">${values.map((v,i)=>`<button type="button" class="exercise-answer-choice ${state.answered&&v===correct?'is-correct':''} ${state.answered&&v===state.selected&&v!==correct?'is-wrong':''}" data-action="exercise-answer" data-answer="${h(v)}" ${state.answered?'disabled':''}>${String.fromCharCode(65+i)}. ${h(v)}</button>`).join('')}</div>`;}
function feedbackMarkup(){return `<div class="exercise-feedback ${state.answered?(state.selected==='correct'?'is-correct':'is-wrong'):''}" role="status" aria-live="polite">${state.answered?(state.selected==='correct'?'სწორია! შესანიშნავია.':'პასუხი არასწორია — სცადე შემდეგი დავალება.'):''}</div>`;}
function practiceMarkup(){
 const mode=modes.find(m=>m.id===state.mode);if(!mode)return categoryCards();
 return `<section class="exercise-session" aria-label="${h(mode.label)} სავარჯიშო">
  <div class="exercise-session-top"><button class="exercise-back" type="button" data-action="exercise-back">‹ კატეგორიები</button><span class="exercise-score">ქულა: <strong>${state.score}</strong></span></div>
  <div class="exercise-session-label"><img src="${src(mode.icon)}" alt=""/><div><strong>${mode.label}</strong><small>დავალება ${state.index+1}</small></div></div>
  <div class="exercise-prompt">${questionMarkup()}</div>
  <div class="exercise-session-bottom"><button class="exercise-next-question" type="button" data-action="exercise-next">შემდეგი დავალება <span aria-hidden="true">→</span></button></div>
 </section>`;
}
export function renderExercises(){return `<section class="exercise-panel" aria-labelledby="exercise-heading">
 <div class="exercise-panel-heading"><h2 id="exercise-heading">აირჩიე სავარჯიშოების კატეგორია</h2><p>ლექსიკა, გრამატიკა, მოსმენა, საუბარი, კითხვა/წერა და თამაშები</p></div>
 <div class="exercise-workspace">${state.mode?practiceMarkup():categoryCards()}</div>
 </section>`;}
function renderWorkspace(root){const el=root.querySelector('.exercise-workspace');if(!el)return;el.innerHTML=state.mode?practiceMarkup():categoryCards();}
const canonical=s=>String(s||'').trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.!?¡¿,;:]/g,'').replace(/\s+/g,' ');
function speakTerm(term){if(!('speechSynthesis'in window))return false;
 try{const utterance=new SpeechSynthesisUtterance(term);utterance.lang=spokenLanguage();utterance.rate=.84;speechSynthesis.cancel();speechSynthesis.speak(utterance);return true;}catch{return false;}}
function updateFeedback(root,message,correct){const feedback=root.querySelector('.exercise-feedback');if(feedback){feedback.textContent=message;feedback.classList.toggle('is-correct',!!correct);feedback.classList.toggle('is-wrong',!correct);}}
function saveExerciseResult(mode,score=0){
 if(!mode)return;
 const user=currentUser()?.email||'guest';
 const key=`linguaos-exercise-demo:${user}:${selectedLanguage()}`;
 let scores={};try{scores=JSON.parse(sessionStorage.getItem(key)||'{}')||{}}catch{}
 scores.total=(Math.max(0,Number(scores.total)||0)+1);
 scores[mode]=(Math.max(0,Number(scores[mode])||0)+1);
 try{sessionStorage.setItem(key,JSON.stringify(scores))}catch{}
 logStudyEvent('exercise_completed',selectedLanguage(),Math.max(0,Math.min(100,score)),{mode,source:'exercise-categories'}).catch(e=>console.warn('Exercise sync:',e.message));
}

export function exerciseAction(action,dataset,root=document){
 if(!root.querySelector('.exercise-panel'))return {handled:false};
 let message='';const lang=selectedLanguage();
 if(lang!==state.lang){Object.assign(state,{lang,mode:null,index:0,score:0,answered:false,selected:'',matches:[],choice:''});}
 switch(action){
  case 'exercise-start':{const mode=modes.find(m=>m.id===dataset.exerciseMode);if(!mode)return {handled:true};Object.assign(state,{mode:mode.id,index:0,score:0,answered:false,selected:'',matches:[],choice:''});break;}
  case 'exercise-back':state.mode=null;break;
  case 'exercise-next':if(state.answered||(state.mode==='games'&&state.matches.length===3))saveExerciseResult(state.mode,state.mode==='games'?100:state.selected==='correct'?100:0);state.index++;state.answered=false;state.selected='';state.matches=[];state.choice='';break;
  case 'exercise-audio':return {handled:true,message:speakTerm(currentWord().term)?'':'აუდიო ამ ბრაუზერში არ არის მხარდაჭერილი'};
  case 'exercise-answer':{
   if(state.answered||!['vocabulary','grammar','listening'].includes(state.mode))return {handled:true};
   const correct=state.mode==='grammar'?grammarBank[lang][state.index%grammarBank[lang].length][1]:currentWord().translation;
   const right=dataset.answer===correct;state.answered=true;state.selected=right?'correct':dataset.answer;if(right)state.score+=10;
   if(!right)message='სწორი პასუხი: '+correct;
   break;
  }
  case 'exercise-check-writing':{
   if(state.answered)return {handled:true};const answer=root.querySelector('#exercise-writing-answer')?.value||'';if(!answer.trim())return {handled:true,message:'ჯერ ჩაწერე შენი პასუხი'};
   const right=canonical(answer)===canonical(currentWord().term);state.answered=true;state.selected=right?'correct':answer;
   if(right)state.score+=10;else message='სწორი პასუხი: '+currentWord().term;
   break;
  }
  case 'exercise-self-check':{if(!state.answered){state.answered=true;state.selected='correct';state.score+=5;message='თვითშეფასება დაფიქსირდა (+5 ქულა)';}break;}
  case 'exercise-record':{
   const API=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!API)return {handled:true,message:'ხმის ამოცნობა ამ ბრაუზერში არ არის მხარდაჭერილი. გამოიყენე თვითშეფასება.'};
   try{const rec=new API();rec.lang=spokenLanguage();rec.interimResults=false;rec.onresult=e=>{
    const heard=e.results[0][0].transcript;
    const right=canonical(heard)===canonical(currentWord().term);
    if(right&&!state.answered){state.score+=10;state.answered=true;state.selected='correct';renderWorkspace(root);}
    updateFeedback(root,`ამოვიცანი: ${heard}. ${right?'სწორია!':'შეადარე ნიმუშს და სცადე ხელახლა.'}`,right);
   };rec.onerror=e=>updateFeedback(root,'მიკროფონის შეცდომა: '+e.error,false);rec.start();return {handled:true,message:'მიკროფონი ჩართულია'};
   }catch{return {handled:true,message:'მიკროფონის ჩართვა ვერ მოხერხდა'};}
  }
  case 'exercise-match':{
   if(state.mode!=='games'||state.matches.length===3)return {handled:true};
   const [side,id]=(dataset.answer||'').split(':');if(!['term','translation'].includes(side)||!id||state.matches.includes(id))break;
   const before=state.choice;
   if(!before){state.choice=side+':'+id;break;}
   const [otherSide,otherId]=before.split(':');
   if(otherSide===side){state.choice=side+':'+id;break;}
   if(otherId===id){state.matches.push(id);state.score+=10;message='სწორია!';}else message='არ დაემთხვა. სცადე თავიდან.';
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
