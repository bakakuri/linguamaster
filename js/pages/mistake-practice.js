// Personalized review derived only from actual recorded question attempts.
import {learningMistakes,recordLearningAttempt} from '../core/learning-mistakes.js';
import {germanVocabulary,hasGermanLevel} from '../data/german-course.js';
import {escapeHTML} from '../core/data.js';
import {remoteUser} from '../core/supabase.js';
import {a1Grammar} from '../data/lesson-grammar-a1.js';
import {a2Grammar} from '../data/lesson-grammar-a2.js';
import {b1Grammar} from '../data/lesson-grammar-b1.js';
const safe=v=>escapeHTML(String(v??''));
const reviews=new Map();
const key=level=>`${remoteUser()?.id||''}:${level}`;
function practice(level){
 const all=learningMistakes(level);
 const words=new Map(germanVocabulary(level).map(w=>[w.id,w]));
 const vocab=all.filter(r=>r.item_kind==='vocabulary'&&words.has(r.item_key));
 const grammar=all.filter(r=>r.item_kind==='grammar');
 const old=reviews.get(key(level))||{};
 const entry=vocab.find(x=>x.item_key===old.wordId)||vocab[0];
 const current=entry?words.get(entry.item_key):null;
 if(!current)return {vocab,grammar,entry:null,current:null};
 const alternatives=[];
 for(const word of words.values()){
  if(word.id!==current.id&&word.translation&&word.translation!==current.translation&&!alternatives.includes(word.translation))alternatives.push(word.translation);
  if(alternatives.length===2)break;
 }
 const options=[current.translation,...alternatives];
 const offset=(current.term.length+level.charCodeAt(1))%options.length;
 const ordered=options.map((_,i)=>options[(i+offset)%options.length]);
 return {vocab,grammar,entry,current,options:ordered,answer:old.wordId===current.id?old.answer:undefined};
}
export function renderMistakePractice(level){
 if(!hasGermanLevel(level))return '';
 const s=practice(level);
 const current=s.current;
 const answer=reviews.get(key(level))?.answer;
 const selected=answer!==undefined&&reviews.get(key(level))?.wordId===current?.id;
 const isCorrect=selected&&answer===current.translation;
 const grammarBlocks=s.grammar.slice(0,3).map(item=>{
  const unit=a1Grammar(level,item.lesson_id)||a2Grammar(level,item.lesson_id)||b1Grammar(level,item.lesson_id);
  return `<button class="lm-review-grammar-link" data-action="open-lesson" data-lesson="${safe(item.lesson_id)}" data-locked="false" type="button"><span>🧠 ${safe(unit?.title||'გრამატიკის დამატებითი პრაქტიკა')}</span><small>გაკვეთილი ${safe(item.lesson_id)} · განმეორება ›</small></button>`;
 }).join('');
 const choices=current?s.options.map((v,i)=>`<button type="button" class="lm-review-choice ${selected&&v===current.translation?'is-good':''} ${selected&&v===answer&&v!==current.translation?'is-bad':''}" data-action="lesson-error-answer" data-choice="${i}" ${selected?'disabled':''}>${safe(v)}</button>`).join(''):'';
 return `<section class="lm-review-panel" aria-label="შეცდომებზე მორგებული სწავლება" data-lesson-review>
  <div class="lm-review-head"><img src="assets/achievements/practice-target.png" alt=""><div><h2>შეცდომებზე მორგებული სწავლება</h2><p>მხოლოდ შენს რეალურ პასუხებზე დაყრდნობით</p></div><span>${s.vocab.length+s.grammar.length}</span></div>
  ${current?`<div class="lm-review-question"><p>🔁 გაიმეორე შეცდომით ნასწავლი სიტყვა</p><strong lang="de">${safe(current.term)}</strong>
    <div class="lm-review-choices">${choices}</div>
    ${selected?`<p class="lm-review-result ${isCorrect?'is-good':'is-bad'}">${isCorrect?'✓ სწორია, ეს სიტყვა აღარ იქნება შეცდომების სიაში.':'სწორია: '+safe(current.translation)}</p>
    <button type="button" class="lm-review-next" data-action="lesson-error-next">შემდეგი სიტყვა →</button>`:''}</div>`:'<p class="lm-review-empty">ამ დონეზე დასამუშავებელი ლექსიკური შეცდომა ჯერ არ არის. გააგრძელე გაკვეთილები!</p>'}
  ${grammarBlocks?`<div class="lm-review-grammar"><strong>გრამატიკა — სუსტი თემები</strong>${grammarBlocks}</div>`:''}
  <small class="lm-review-disclaimer">შეცდომები ინახება შენს ანგარიშზე და ოფლაინ რიგში; სწორი განმეორების შემდეგ პრიორიტეტი იცვლება.</small>
 </section>`;
}
export function mistakePracticeAction(action,data,root,level){
 if(!hasGermanLevel(level))return false;
 const area=root.querySelector('[data-lesson-review]');if(!area)return false;
 const s=practice(level);
 if(action==='lesson-error-answer'&&s.current&&s.answer===undefined){
  const choice=Number(data.choice);
  if(!Number.isInteger(choice)||choice<0||choice>=s.options.length)return true;
  const value=s.options[choice];
  reviews.set(key(level),{wordId:s.current.id,answer:value});
  recordLearningAttempt(level,Number(s.entry.lesson_id),'vocabulary',s.current.id,value===s.current.translation).catch(e=>console.warn('Review logging:',e.message));
 }else if(action==='lesson-error-next'){
  const old=reviews.get(key(level));
  const others=learningMistakes(level).filter(x=>x.item_kind==='vocabulary'&&x.item_key!==old?.wordId);
  reviews.set(key(level),{wordId:others[0]?.item_key||null});
 }else return false;
 area.outerHTML=renderMistakePractice(level);
 return true;
}
