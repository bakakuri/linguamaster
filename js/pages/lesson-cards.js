// V19.2: lesson words as a deck of cards, one at a time.
// ვისწავლე = learned (SRS grade 2), რთული = hard (SRS grade 0, comes back at the end of the deck),
// გამეორება = show again at the end without saving anything; the mic in the corner plays the word.
import {escapeHTML} from '../core/data.js';
import {selectedLanguage,currentUser} from '../core/store.js';
import {exampleQuality} from '../core/example-quality-v16-4.js';
import {lessonWordFlags,gradeLessonWord,toggleLessonFavorite} from './vocabulary.js';
import {vocabularyThemes} from '../data/vocabulary-catalog.js';

const themeLabels=new Map(vocabularyThemes.map(t=>[t.id,t.label]));
function categoryLabel(w){
 if(w.category&&w.category!=='general'&&themeLabels.has(w.category))return themeLabels.get(w.category);
 return w.partOfSpeech||themeLabels.get(w.category)||'ზოგადი';
}
const reduceMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

const safe=x=>escapeHTML(String(x??''));
const decks=new Map();
const deckKey=(level,num)=>(currentUser()?.id||'guest')+':'+selectedLanguage()+':'+level+':'+num;

function deckState(level,num,words){
 const k=deckKey(level,num);
 let st=decks.get(k);
 if(!st||st.size!==words.length){
  st={size:words.length,queue:words.map((_,i)=>i),pos:0,flipped:false,panel:'',learned:new Set(),hard:new Set(),seen:new Set()};
  decks.set(k,st);
 }
 return st;
}

const svg={
 repeat:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 20a15 15 0 0 0-27-5" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M8 7v11h11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 28a15 15 0 0 0 27 5" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M40 41V30H29" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 speaker:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18h8l11-9v30l-11-9H6z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 17a10 10 0 0 1 0 14M37 11a18 18 0 0 1 0 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
 star:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="var(--star-fill,#ffd23a)" stroke="#d98b00" stroke-width="3" stroke-linejoin="round"/></svg>',
 left:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M29 12L17 24l12 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 right:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 12l12 12-12 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

function summary(st,words){
 const hard=[...st.hard].map(i=>words[i]).filter(Boolean);
 return `<div class="lm-deck-done">
  <img src="assets/trophy.png" alt="" width="96" height="96">
  <h3>ყველა სიტყვა გაიარე!</h3>
  <p><b class="ok">✓ ${st.learned.size}</b> ვისწავლე · <b class="bad">✕ ${hard.length}</b> რთული</p>
  ${hard.length?`<p class="lm-deck-hardlist" lang="de">${hard.map(w=>safe(w.term)).join(' · ')}</p>`:''}
  <div class="lm-deck-done-actions">
   ${hard.length?`<button type="button" class="lm-pill lm-pill-yellow" data-action="lesson-card-restart" data-only="hard">${svg.repeat}<span>რთულების გამეორება</span></button>`:''}
   <button type="button" class="lm-pill lm-pill-soft" data-action="lesson-card-restart">${svg.repeat}<span>ყველა თავიდან</span></button>
  </div>
 </div>`;
}

function cardMarkup(st,words){
 const lang=selectedLanguage();
 const total=words.length,done=st.learned.size;
 const head=`<div class="lm-deck-head"><span>სიტყვა <b>${Math.min(st.pos+1,st.queue.length)}</b> / ${st.queue.length}</span><span class="lm-deck-counts"><b class="ok">✓ ${done}</b><b class="bad">✕ ${st.hard.size}</b></span></div>
 <div class="lm-deck-bar" role="progressbar" aria-label="ნასწავლი სიტყვები" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${total?Math.round(done/total*100):0}%"></i></div>`;
 if(st.pos>=st.queue.length)return head+summary(st,words);
 const i=st.queue[st.pos],w=words[i];
 const flags=lessonWordFlags(lang,w.id);
 const ex=exampleQuality(w).usable;
 const panel=st.panel==='example'&&ex?`<div class="lm-wcard-panel"><p lang="de">${safe(w.example)}</p><p>${safe(w.exampleKa)}</p><button type="button" class="lm-mini-speak" data-action="lesson-speak" data-term="${safe(w.example)}" aria-label="მაგალითის მოსმენა">${svg.speaker}</button></div>`
  :st.panel==='grammar'&&w.grammarTip?`<div class="lm-wcard-panel"><p>📘 ${safe(w.grammarTip)}</p></div>`:'';
 return `${head}
 <article class="lm-wcard${st.flipped?' is-flipped':''}${flags.learned?' is-learned':''}" data-card="${safe(w.id)}">
  <button type="button" class="lm-flip" data-action="lesson-card-flip" aria-pressed="${st.flipped}" aria-label="ბარათის გადაბრუნება">
   <span class="lm-flip-inner">
    <span class="lm-face lm-front">
     <span class="lm-wcard-term" lang="de">${safe(w.term)}</span>
     ${w.phonetic||w.phoneticKa?`<span class="lm-wcard-phon">${w.phonetic?safe(w.phonetic):''}${w.phonetic&&w.phoneticKa?' · ':''}${w.phoneticKa?safe(w.phoneticKa):''}</span>`:''}
     <span class="lm-wcard-hint"><i aria-hidden="true">👆</i> შეეხე, რომ გადაბრუნდეს</span>
    </span>
    <span class="lm-face lm-back">
     <span class="lm-wcard-translation">${safe(w.translation)}</span>
     <span class="lm-wcard-term-small" lang="de">${safe(w.term)}</span>
    </span>
   </span>
  </button>
  <span class="lm-corner lm-corner-tl">${flags.favorite?`<span class="lm-wcard-fav" title="ფავორიტი">${svg.star}</span>`:''}${flags.learned?'<span class="lm-wcard-badge">ნასწავლი</span>':''}</span>
  <button type="button" class="lm-corner lm-corner-tr lm-mic" data-action="lesson-speak" data-term="${safe(w.term)}" aria-label="${safe(w.term)} — გამოთქმის მოსმენა"><img src="assets/study/mic.png" alt=""></button>
  <span class="lm-corner lm-corner-bl lm-tag lm-tag-level">${safe(w.level||'')}</span>
  <span class="lm-corner lm-corner-br lm-tag">${safe(categoryLabel(w))}</span>
 </article>
 ${panel}
 <div class="lm-deck-main">
  <button type="button" class="lm-pill lm-pill-green" data-action="lesson-card-grade" data-grade="2"><img src="assets/study/correct.png" alt=""><span>ვისწავლე</span></button>
  <button type="button" class="lm-pill lm-pill-red" data-action="lesson-card-grade" data-grade="0"><img src="assets/study/wrong.png" alt=""><span>რთული</span></button>
  <button type="button" class="lm-pill lm-pill-yellow lm-pill-wide" data-action="lesson-card-again">${svg.repeat}<span>გამეორება</span></button>
 </div>
 <div class="lm-deck-row">
  <button type="button" class="lm-round" data-action="lesson-card-prev" aria-label="წინა სიტყვა" ${st.pos===0?'disabled':''}>${svg.left}</button>
  <button type="button" class="lm-chip${st.panel==='example'?' is-on':''}" data-action="lesson-card-panel" data-panel="example" aria-pressed="${st.panel==='example'}" ${ex?'':'disabled'}><img src="assets/lessons-open-book.png" alt=""><span>მაგალითი</span></button>
  <button type="button" class="lm-chip${st.panel==='grammar'?' is-on':''}" data-action="lesson-card-panel" data-panel="grammar" aria-pressed="${st.panel==='grammar'}" ${w.grammarTip?'':'disabled'}><img src="assets/graduation.png" alt=""><span>გრამატიკა</span></button>
  <button type="button" class="lm-chip${flags.favorite?' is-on':''}" data-action="lesson-card-favorite" aria-pressed="${flags.favorite}">${svg.star}<span>ფავორიტი</span></button>
  <button type="button" class="lm-round" data-action="lesson-card-next" aria-label="შემდეგი სიტყვა">${svg.right}</button>
 </div>`;
}

export function lessonCardsMarkup(level,num,words){
 if(!words.length)return '';
 const st=deckState(level,num,words);
 return `<div class="lm-deck" data-deck>${cardMarkup(st,words)}</div>
 <details class="lm-deck-list"><summary>სიტყვების სრული სია (${words.length})</summary><ol>${words.map(w=>`<li><b lang="de">${safe(w.term)}</b> — ${safe(w.translation)}</li>`).join('')}</ol></details>`;
}

const FLY={'lesson-card-grade-2':'fly-right','lesson-card-grade-0':'fly-left','lesson-card-again':'fly-up','lesson-card-next':'fly-left-soft','lesson-card-prev':'fly-right-soft'};
export function lessonCardAction(root,level,num,words,action,d,onError){
 const deck=root.querySelector('[data-deck]');if(!deck||!words.length)return '';
 const st=deckState(level,num,words);
 if(st.busy)return '';
 const current=st.queue[st.pos],w=words[current];
 let message='';
 const advance=()=>{st.pos+=1;st.flipped=false;st.panel='';};
 switch(action){
  case 'lesson-card-flip':{
   // Flip in place so the 3D turn animates; no re-render.
   st.flipped=!st.flipped;
   const card=deck.querySelector('.lm-wcard');
   card?.classList.toggle('is-flipped',st.flipped);
   card?.querySelector('.lm-flip')?.setAttribute('aria-pressed',String(st.flipped));
   return '';
  }
  case 'lesson-card-prev':if(st.pos>0){st.pos-=1;st.flipped=false;st.panel='';}break;
  case 'lesson-card-next':if(st.pos<st.queue.length)advance();break;
  case 'lesson-card-panel':st.panel=st.panel===d.panel?'':d.panel;break;
  case 'lesson-card-again':
   if(!w)break;
   st.queue.push(current);advance();message='ეს სიტყვა ბოლოში კიდევ ერთხელ გამოჩნდება';
   break;
  case 'lesson-card-grade':{
   if(!w)break;
   const grade=Number(d.grade);
   gradeLessonWord(selectedLanguage(),w.id,grade,onError);
   if(grade>=2){st.learned.add(current);st.hard.delete(current);}
   else{st.hard.add(current);st.learned.delete(current);st.queue.push(current);message='რთული სიტყვა ბოლოში კიდევ ერთხელ გამოჩნდება';}
   advance();
   break;
  }
  case 'lesson-card-favorite':
   if(!w)break;
   message=toggleLessonFavorite(selectedLanguage(),w.id,onError)?'დაემატა ფავორიტებში':'ამოიშალა ფავორიტებიდან';
   break;
  case 'lesson-card-restart':{
   const only=d.only==='hard'?[...st.hard]:words.map((_,i)=>i);
   st.queue=only;st.pos=0;st.flipped=false;st.panel='';
   if(d.only!=='hard'){st.learned.clear();st.hard.clear();}
   break;
  }
  default:return '';
 }
 const render=()=>{
  deck.innerHTML=cardMarkup(st,words);
  const moved=action!=='lesson-card-panel'&&action!=='lesson-card-favorite';
  if(moved){
   const card=deck.querySelector('.lm-wcard,.lm-deck-done');
   card?.classList.add(action==='lesson-card-prev'?'enter-left':'enter-right');
   deck.querySelector('.lm-flip,.lm-deck-done button')?.focus({preventScroll:true});
  }else if(action==='lesson-card-favorite')deck.querySelector('[data-action=lesson-card-favorite]')?.classList.add('just-toggled');
  if(action==='lesson-card-grade'&&Number(d.grade)>=2)deck.querySelector('.lm-deck-counts .ok')?.classList.add('bump');
  if(action==='lesson-card-grade'&&Number(d.grade)<2)deck.querySelector('.lm-deck-counts .bad')?.classList.add('bump');
 };
 const fly=FLY[action==='lesson-card-grade'?`lesson-card-grade-${Number(d.grade)>=2?2:0}`:action];
 const card=deck.querySelector('.lm-wcard');
 if(fly&&card&&!reduceMotion()){
  st.busy=true;card.classList.add(fly);
  setTimeout(()=>{st.busy=false;render();},260);
 }else render();
 return message;
}
