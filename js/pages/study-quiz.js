import {logStudyEvent} from '../core/supabase.js';
import {h,icon,heading,card,studyLang,lexicon,read,save,normalize,currentUser,motionClass} from './study-shared.js';
import {quizPhrases} from './study-content.js';
import {practiceLevel} from '../data/practice-deck-v17.js';
import {translationChoices} from '../core/practice-engine-v17.js';
const base={index:0,score:0,answer:'',mode:'long',errors:[],finished:false};
const section=()=>`quiz-v17-${practiceLevel(studyLang())}`;
const get=()=>read(section(),base);
const labels={quick:'სწრაფი ტესტი',long:'10-კითხვიანი ტესტი',errors:'შეცდომების ტესტი'};
function questions(){
 const all=lexicon().filter(w=>w?.id&&w.term&&w.translation);
 const seen=new Set(),unique=[];for(const w of all){if(seen.has(w.translation))continue;seen.add(w.translation);unique.push(w);}
 if(unique.length<3){const phrase=quizPhrases[studyLang()]||quizPhrases.de;
  return [{id:'fallback',word:phrase[0],correct:phrase[1],options:[phrase[1],'სხვა პასუხი','არცერთი']}];}
 // Deterministically sample across the full, currently loaded CEFR vocabulary.
 const count=Math.min(10,unique.length),step=Math.max(1,Math.floor(unique.length/count));
 return Array.from({length:count},(_,i)=>{
  const word=unique[Math.min(unique.length-1,i*step)];
  return {id:word.id,word:word.term,correct:word.translation,options:translationChoices(unique,word,3,i)};
 });
}
function entries(s){
 const all=questions();
 if(s.mode==='errors'&&s.errors.length){
  const errors=s.errors.map(id=>typeof id==='number'?all[id%all.length]:all.find(q=>q.id===id)).filter(Boolean);
  if(errors.length)return errors;
 }
 return all.slice(0,s.mode==='quick'?5:10);
}
function recordResult(isCorrect){if(!isCorrect)return;const user=currentUser()?.email||'guest',key=`linguaos-exercise-demo:${user}:${studyLang()}`;
 try{const state=JSON.parse(sessionStorage.getItem(key)||'{}');state.total=(state.total||0)+1;state.vocabulary=(state.vocabulary||0)+1;sessionStorage.setItem(key,JSON.stringify(state))}catch{}
}
function workspace(){const s=get(),set=entries(s),total=set.length,idx=Math.min(s.index,total-1),q=set[idx];
 return `${heading('ქვიზები და ტესტები','შეამოწმე შენი ცოდნა','gamepad',practiceLevel(studyLang()))}
 ${card(`<div class="study-card-title"><h3>შერჩეული ქვიზი · ${h(practiceLevel(studyLang()))}</h3><span>${String(Math.min(s.index+1,total)).padStart(2,'0')} / ${String(total).padStart(2,'0')}</span></div><div class="study-meter"><i style="width:${Math.round((s.finished?total:s.index)/total*100)}%"></i></div>`, 'quiz-progress')}
 ${s.finished?card(`<div class="quiz-complete">${icon('trophy')}<h2>ქვიზი დასრულებულია!</h2><p>${s.score} სწორია ${total}-დან</p><button class="study-primary" data-action="study-quiz-reset">თავიდან დაწყება</button></div>`):card(`<div class="study-card-title"><h3>რომელია სწორი თარგმანი?</h3><span class="quiz-xp">+20 XP</span></div><div class="quiz-question"><strong>${h(q.word)}</strong><small>აირჩიე სწორი პასუხი</small></div>
 <div class="quiz-options">${q.options.map((choice,i)=>`<button data-action="study-quiz-answer" data-choice="${h(choice)}" class="${s.answer?(choice===q.correct?'correct':choice===s.answer?'wrong':''):''}" ${s.answer?'disabled':''}><span>${'ABC'[i]}</span><b>${h(choice)}</b>${s.answer&&choice===q.correct?icon('correct'):''}</button>`).join('')}</div>
 ${s.answer?`<div class="quiz-feedback ${s.answer===q.correct?'correct':'wrong'}">${icon(s.answer===q.correct?'correct':'wrong')}<div><b>${s.answer===q.correct?'სწორია! +20 XP':'სწორია: '+h(q.correct)}</b><p>${h(q.word)} = ${h(q.correct)}</p></div></div>`:''}
 <button class="study-primary quiz-next" data-action="study-quiz-next" ${s.answer?'':'disabled'}>შემდეგი შეკითხვა →</button>`, 'quiz-main')}
 <h3 class="study-section-title">სხვა ტესტის არჩევა</h3><div class="quiz-modes">${[['quick','სწრაფი ტესტი'],['long','სრული 10 კითხვა'],['errors','შეცდომების ტესტი']].map(([v,name])=>`<button data-action="study-quiz-mode" data-mode="${v}" ${v==='errors'&&!s.errors.length?'disabled title="ჯერ შეცდომები არ არის"':''} class="${s.mode===v?'chosen':''}">${name}</button>`).join('')}</div>
 <p class="study-note">ქვიზის დასრულების შედეგი Supabase-ის სინქრონიზაციაში გადაეცემა. კითხვები არჩეული დონის რეალური ლექსიკიდანაა, მაგრამ გამოცდის სერტიფიცირებული შეფასება არ არის.</p>`;
}
export function renderQuizCenter(){return `<div class="study-pane study-quiz ${motionClass()}">${workspace()}</div>`}
export function quizAction(action,d,root){const pane=root.querySelector('.study-quiz');if(!pane)return false;
 const s=get(),set=entries(s),q=set[Math.min(s.index,set.length-1)];
 if(action==='study-quiz-answer'){if(s.answer)return true;s.answer=d.choice;
  if(normalize(d.choice)===normalize(q.correct)){s.score++;recordResult(true)}
  else{if(!s.errors.includes(q.id))s.errors.push(q.id)}
 }else if(action==='study-quiz-next'){if(!s.answer)return true;s.index++;s.answer='';if(s.index>=set.length){s.finished=true;logStudyEvent('quiz_completed',studyLang(),Math.round(s.score/set.length*100),{mode:s.mode,question_count:set.length}).catch(e=>console.warn('Quiz sync:',e.message));}
 }else if(action==='study-quiz-mode'){if(d.mode==='errors'&&!s.errors.length)return true;Object.assign(s,{mode:d.mode,index:0,score:0,answer:'',finished:false});
 }else if(action==='study-quiz-reset'){Object.assign(s,{index:0,score:0,answer:'',finished:false});}
 else return false;
 save(section(),s);pane.innerHTML=workspace();return true;
}
