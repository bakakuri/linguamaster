// V19.2: one word as a pop-up flip card with the same three marks as in lessons.
import {escapeHTML} from '../core/data.js';
import {selectedLanguage} from '../core/store.js';
import {speakPractice} from '../core/pronunciation-v16-3.js';
import {exampleQuality} from '../core/example-quality-v16-4.js';
import {gradeLessonWord} from './vocabulary.js';

const safe=x=>escapeHTML(String(x??''));
const repeatSvg='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 20a15 15 0 0 0-27-5" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M8 7v11h11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 28a15 15 0 0 0 27 5" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M40 41V30H29" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function openWordPopup(w,{onGraded=()=>{},onError=()=>{},toast=()=>{}}={}){
 document.querySelector('.lm-word-popup')?.remove();
 const ex=exampleQuality(w).usable;
 const wrap=document.createElement('div');
 wrap.className='lm-word-popup';
 wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label',w.term);
 wrap.innerHTML=`<button type="button" class="lm-popup-backdrop" data-pop="close" aria-label="დახურვა"></button>
 <div class="lm-popup-body">
  <button type="button" class="lm-popup-close" data-pop="close" aria-label="დახურვა">✕</button>
  <article class="lm-wcard enter-right">
   <button type="button" class="lm-flip" data-pop="flip" aria-pressed="false" aria-label="ბარათის გადაბრუნება">
    <span class="lm-flip-inner">
     <span class="lm-face lm-front">
      <span class="lm-wcard-term" lang="de">${safe(w.term)}</span>
      ${w.phonetic||w.phoneticKa?`<span class="lm-wcard-phon">${safe(w.phonetic||'')}${w.phonetic&&w.phoneticKa?' · ':''}${safe(w.phoneticKa||'')}</span>`:''}
      ${ex?`<span class="lm-wcard-example" lang="de">${safe(w.example)}</span>${w.examplePhonetic?`<span class="lm-wcard-example-phon">${safe(w.examplePhonetic)}</span>`:''}`:''}
      ${w.grammarTip?`<span class="lm-wcard-grammar">📘 ${safe(w.grammarTip)}</span>`:''}
      <span class="lm-wcard-hint"><i aria-hidden="true">👆</i> შეეხე თარგმანისთვის</span>
     </span>
     <span class="lm-face lm-back">
      <span class="lm-wcard-translation">${safe(w.translation)}</span>
      <span class="lm-wcard-term-small" lang="de">${safe(w.term)}</span>
      ${ex?`<span class="lm-wcard-example-ka">${safe(w.exampleKa)}</span>`:''}
     </span>
    </span>
   </button>
   <button type="button" class="lm-corner lm-corner-tr lm-mic" data-pop="speak" aria-label="გამოთქმის მოსმენა"><img src="assets/study/mic.png" alt=""></button>
   <span class="lm-corner lm-corner-bl lm-tag lm-tag-level">${safe(w.level||'')}</span>
   <span class="lm-corner lm-corner-br lm-tag">${safe(w.partOfSpeech||'')}</span>
  </article>
  <div class="lm-deck-main">
   <button type="button" class="lm-pill lm-pill-red" data-pop="grade" data-grade="0"><img src="assets/study/wrong.png" alt=""><span>რთული</span></button>
   <button type="button" class="lm-pill lm-pill-yellow" data-pop="grade" data-grade="1">${repeatSvg}<span>გამეორება</span></button>
   <button type="button" class="lm-pill lm-pill-green" data-pop="grade" data-grade="2"><img src="assets/study/correct.png" alt=""><span>ვისწავლე</span></button>
  </div>
 </div>`;
 const close=()=>{wrap.classList.add('is-closing');setTimeout(()=>wrap.remove(),180);document.removeEventListener('keydown',onKey);last?.focus?.();};
 const onKey=e=>{if(e.key==='Escape')close();};
 const last=document.activeElement;
 wrap.addEventListener('click',e=>{
  const b=e.target.closest('[data-pop]');if(!b)return;
  const kind=b.dataset.pop;
  if(kind==='close')close();
  else if(kind==='flip'){const card=wrap.querySelector('.lm-wcard');const on=!card.classList.contains('is-flipped');card.classList.toggle('is-flipped',on);b.setAttribute('aria-pressed',String(on));}
  else if(kind==='speak'){const r=speakPractice(w.term,{lang:selectedLanguage(),slow:false});if(!r.ok)toast(r.message);}
  else if(kind==='grade'){
   const grade=Number(b.dataset.grade);
   gradeLessonWord(selectedLanguage(),w.id,grade,onError);
   const card=wrap.querySelector('.lm-wcard');
   card.classList.add(grade===2?'fly-right':grade===0?'fly-left':'fly-up');
   toast(grade===2?'მონიშნულია ნასწავლად':grade===1?'დაემატა გასამეორებლებში':'მონიშნულია რთულად');
   onGraded(w.id,grade);
   setTimeout(close,240);
  }
 });
 document.addEventListener('keydown',onKey);
 document.body.append(wrap);
 wrap.querySelector('.lm-flip').focus({preventScroll:true});
}
