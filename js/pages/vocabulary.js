import {img,escapeHTML,languages} from '../core/data.js';
import {selectedLanguage,currentUser} from '../core/store.js';
import {saveWordProgress,logStudyEvent} from '../core/supabase.js';
import {vocabularyThemes,vocabularyFor} from '../data/vocabulary-catalog.js';

const asset=name=>`<img src="assets/vocabulary/${name}.png" alt="" loading="lazy">`;
const icon=(name,alt='')=>`<img src="assets/vocabulary/${name}.png" alt="${escapeHTML(alt)}" loading="lazy">`;
const defaultState=()=>({category:'all',index:0,flipped:false,favorites:[],known:[],lastDay:'',streak:0});
const sessionPrefix='linguaos-vocab-demo-v7:';
const key=lang=>sessionPrefix+String(currentUser()?.email||'guest')+':'+lang;
const memory=new Map();
const validCategory=value=>vocabularyThemes.some(x=>x.id===value)?value:'all';

function loadState(lang){
 const k=key(lang);
 if(memory.has(k))return memory.get(k);
 let state=defaultState();
 try{
  const saved=JSON.parse(sessionStorage.getItem(k)||'null');
  if(saved&&typeof saved==='object')state={...state,...saved};
 }catch{}
 state.category=validCategory(state.category);
 state.index=Number.isSafeInteger(state.index)&&state.index>=0?state.index:0;
 state.known=Array.isArray(state.known)?state.known.filter(x=>typeof x==='string'):[];
 state.favorites=Array.isArray(state.favorites)?state.favorites.filter(x=>typeof x==='string'):[];
 state.streak=Number.isSafeInteger(state.streak)&&state.streak>=0?state.streak:0;
 memory.set(k,state);
 return state;
}
function saveState(lang,state){
 try{sessionStorage.setItem(key(lang),JSON.stringify(state));}catch{}
}
const allWords=lang=>vocabularyFor(lang);
function filteredWords(lang,state){
 const words=allWords(lang);
 return state.category==='all'?words:words.filter(x=>x.category===state.category);
}
function currentWord(lang,state){
 const words=filteredWords(lang,state);
 if(!words.length)return null;
 state.index=((state.index%words.length)+words.length)%words.length;
 return words[state.index];
}
const dateKey=()=>new Date().toLocaleDateString('sv-SE');
function countStreak(state){
 if(!state.lastDay)return 0;
 const now=new Date(dateKey()+'T12:00:00');
 const last=new Date(state.lastDay+'T12:00:00');
 const days=Math.round((now-last)/86400000);
 return days>=0&&days<=1?state.streak:0;
}
function safe(value){return escapeHTML(value??'');}
const categoryForeign={
 de:{greetings:'Begrüßung',home:'Zuhause',food:'Essen',travel:'Reisen',shopping:'Einkaufen',health:'Gesundheit'},
 en:{greetings:'Greetings',home:'Home',food:'Food',travel:'Travel',shopping:'Shopping',health:'Health'},
 es:{greetings:'Saludos',home:'Casa',food:'Comida',travel:'Viajes',shopping:'Compras',health:'Salud'},
 fr:{greetings:'Salutations',home:'Maison',food:'Alimentation',travel:'Voyages',shopping:'Achats',health:'Santé'},
 it:{greetings:'Saluti',home:'Casa',food:'Cibo',travel:'Viaggi',shopping:'Acquisti',health:'Salute'}
};
function categoryLabel(word,flipped,lang){
 if(!word)return 'ყველა თემა';
 return flipped?(vocabularyThemes.find(x=>x.id===word.category)?.label||'სიტყვები'):
   (vocabularyThemes.find(x=>x.id===word.category)?.foreign?.[lang]||categoryForeign[lang]?.[word.category]||word.category);
}
function adaptive(word,back){
 const term=String(back?word?.translation||'':word?.term||'');
 return term.length>22?'is-very-long':term.length>13?'is-long':'';
}
function wordMarkup(word,flipped){
 if(!word)return '<span class="vocab-word-title">სიტყვა ვერ მოიძებნა</span>';
 const size=adaptive(word,flipped);
 const foreignSentence=String(word.example||'');
 const kaSentence=String(word.exampleKa||'');
 if(flipped)return `<span class="vocab-word-title vocab-word-ka ${size}">${safe(word.translation)}</span>
   <span class="vocab-foreign-example vocab-ka-example ${kaSentence.length>44?'is-long':''}">${safe(word.exampleKa)}</span>
   <span class="vocab-translation-hint">შეეხე ბარათს უცხო ენაზე დასაბრუნებლად</span>`;
 return `<span class="vocab-word-title ${size}">${safe(word.term)}</span>
   <span class="vocab-pronunciation" aria-label="სიტყვის ფონეტიკა">${safe(word.phonetic||'ფონეტიკა მიუწვდომელია')}</span>
   <span class="vocab-foreign-example ${foreignSentence.length>38?'is-long':''}" aria-label="მაგალითი წინადადება">${safe(word.example||'მაგალითი მიუწვდომელია')}</span>
   <span class="vocab-example-phonetic ${String(word.examplePhonetic||'').length>58?'is-long':''}" aria-label="წინადადების ფონეტიკა">${safe(word.examplePhonetic||'წინადადების ფონეტიკა მიუწვდომელია')}</span>`;
}

const flagUrl=lang=>`assets/flags/${lang}-waving.png`;
const cityUrl=lang=>`assets/lesson-city-full-${lang}.jpg`;
function cardFace(word,lang,state,back,list){
 const isKnown=state.known.includes(word?.id);
 const favorite=state.favorites.includes(word?.id);
 return `<section class="vocab-card-face ${back?'vocab-face-back':'vocab-face-front'}" aria-label="${back?'ქართული თარგმანი':'უცხო ენა'}">
   ${back
     ?`<img class="vocab-flag-underlay" src="${flagUrl('ka')}" alt="" aria-hidden="true" loading="lazy">`
     :`<img class="vocab-city-underlay" src="${cityUrl(lang)}" alt="" aria-hidden="true" loading="lazy">`}
   <button type="button" class="vocab-face-tap" data-action="vocab-flip" aria-label="${back?'უცხოენოვან მხარეს დაბრუნება':'ქართულ თარგმანზე გადაბრუნება'}" tabindex="${back?'-1':'0'}"></button>
   <div class="vocab-card-top">
    <span class="vocab-counter">${list.length?state.index+1:0} / ${list.length}</span>
    <button type="button" class="vocab-speaker" data-action="vocab-speak" aria-label="სიტყვის გამოთქმა" tabindex="${back?'-1':'0'}">${asset('audio')}</button>
    <button type="button" class="vocab-favorite ${favorite?'is-saved':''}" data-action="vocab-favorite" aria-label="${favorite?'რჩეულებიდან ამოღება':'რჩეულებში დამატება'}" aria-pressed="${favorite}" tabindex="${back?'-1':'0'}">${asset('star')}</button>
   </div>
   <div class="vocab-card-body"><span class="vocab-word-display">${wordMarkup(word,back)}</span></div>
   <div class="vocab-card-foot"><div class="vocab-card-meta">
    <span class="vocab-category-label">${safe(categoryLabel(word,back,lang))}</span>
    <span class="vocab-level-badge">${safe(word?.level||'A1')}</span>
   </div><span class="vocab-flip-hint" aria-hidden="true">↻</span></div>
  </section>`;
}

const vocabLanguage=()=>languages.find(x=>x.code===selectedLanguage())||languages[0];

export function renderVocabulary(){
 const l=vocabLanguage(),lang=l.code,state=loadState(lang),words=allWords(lang);
 const current=currentWord(lang,state),currentList=filteredWords(lang,state);
 const learned=state.known.filter(id=>words.some(word=>word.id===id)).length;
 const streak=countStreak(state);
 const categories=vocabularyThemes.map(theme=>{
  const count=words.filter(x=>x.category===theme.id).length;
  const active=state.category===theme.id;
  return `<button type="button" class="vocab-topic ${active?'is-active':''}" data-action="vocab-category" data-category="${theme.id}" aria-pressed="${active}" aria-label="${theme.label}, ${count} სიტყვა">
     ${asset(theme.icon)}<strong>${theme.label}</strong><small>${count} სიტყვა</small>
  </button>`;
 }).join('');
 return `<div class="vocab-page">
  <section class="lesson-banner vocab-hero" aria-label="ლექსიკის ბანერი">
   ${img('lesson-city-full-'+lang+'.jpg',l.label+' ენის ქალაქის ილუსტრაცია','lesson-banner-city')}
   ${img('lesson-banner-flag-'+lang+'.png',l.label+' ენის დროშა','lesson-banner-corner-flag')}
   <div class="lesson-banner-glass" aria-hidden="true"></div>
   <div class="lesson-banner-copy">${icon('vocab-title','')}
    <div><h1>ლექსიკა</h1><p>დაიმახსოვრე ახალი სიტყვები, გაიმდიდრე ლექსიკური მარაგი.</p></div>
   </div>
   ${img('lessons-mascot.png','მოსწავლე ყვითელი ყურსასმენებით და ლურჯი წიგნით','lesson-banner-girl')}
  </section>
  <section class="vocab-stats" aria-label="ლექსიკის სტატისტიკა">
    <div class="vocab-stat">${asset('books')}<span><small>სასწავლო სიტყვები</small><strong data-vocab-stat="total">${words.length}</strong></span></div>
    <div class="vocab-stat">${asset('check')}<span><small>დამახსოვრებული</small><strong data-vocab-stat="known">${learned}</strong></span></div>
    <div class="vocab-stat">${asset('flame')}<span><small>სერია (დღე)</small><strong data-vocab-stat="streak">${streak}</strong></span></div>
  </section>
  <section class="vocab-study" aria-label="სიტყვების ფლეშბარათები">
   <div class="vocab-flashcard-wrap">
    <button class="vocab-side-arrow vocab-prev" type="button" data-action="vocab-prev" aria-label="წინა სიტყვა">${asset('previous')}</button>
    <article class="vocab-flashcard ${state.flipped?'is-flipped':''}" id="vocab-flashcard" aria-label="სიტყვის ბარათი — შეხებით გადაბრუნება">
     <div class="vocab-card-rotor">
      ${cardFace(current,lang,state,false,currentList)}
      ${cardFace(current,lang,state,true,currentList)}
     </div>
    </article>
    <button class="vocab-side-arrow vocab-next" type="button" data-action="vocab-next" aria-label="შემდეგი სიტყვა">${asset('next')}</button>
   </div>
   <div class="vocab-actions">
     <button type="button" class="vocab-action vocab-action-plain" data-action="vocab-repeat">${asset('repeat')}<span>გადამეორება</span></button>
     <button type="button" class="vocab-action vocab-action-learn ${state.known.includes(current?.id)?'is-known':''}" data-action="vocab-known" aria-pressed="${state.known.includes(current?.id)}">${asset(state.known.includes(current?.id)?'forgotten':'check')}<span>${state.known.includes(current?.id)?'დამავიწყდა':'სიტყვა ვისწავლე'}</span></button>
     <button type="button" class="vocab-action vocab-action-plain vocab-action-next" data-action="vocab-next"><span>შემდეგი სიტყვა</span>${asset('next')}</button>
   </div>
  </section>
  <section class="vocab-categories" aria-labelledby="vocab-themes-heading">
    <div class="vocab-themes-heading"><div>${asset('topics-stack')}<h2 id="vocab-themes-heading">სიტყვების თემები</h2></div>
      <button type="button" class="vocab-all-themes" data-action="vocab-all" aria-pressed="${state.category==='all'}">ყველა თემა <span aria-hidden="true">→</span></button>
    </div>
    <label class="vocab-theme-filter" for="vocab-theme-search">
      ${asset('topics-stack')}<input id="vocab-theme-search" type="search" placeholder="მოძებნე სიტყვების თემა..." autocomplete="off" aria-label="სიტყვების თემების ძებნა">
    </label>
    <div class="vocab-topics-grid">${categories}</div>
  </section>
  <p class="vocab-demo-note">დემო ლექსიკა: ${words.length} სიტყვა ${l.label} ენაზე. სრული სასწავლო JSON ბაზა მოგვიანებით დაუკავშირდება.</p>
 </div>`;
}

export function updateVocabulary(root=document,{animateWord=true}={}){
 const page=root.querySelector('.vocab-page');if(!page)return;
 const lang=selectedLanguage(),state=loadState(lang),all=allWords(lang),words=filteredWords(lang,state),word=currentWord(lang,state);
 const card=page.querySelector('#vocab-flashcard');
 if(!card)return;
 // Front and back always exist, so the browser rotates real 3D surfaces rather than swapping text.
 for(const [i,face] of [...card.querySelectorAll('.vocab-card-face')].entries()){
  const back=i===1;
  const display=face.querySelector('.vocab-word-display');
  if(display){
   const html=wordMarkup(word,back);
   if(display.innerHTML!==html){display.innerHTML=html;if(animateWord){display.classList.remove('vocab-change');void display.offsetWidth;display.classList.add('vocab-change');}}
  }
  const counter=face.querySelector('.vocab-counter');if(counter)counter.textContent=`${words.length?state.index+1:0} / ${words.length}`;
  const topic=face.querySelector('.vocab-category-label');if(topic)topic.textContent=categoryLabel(word,back,lang);
  const level=face.querySelector('.vocab-level-badge');if(level)level.textContent=word?.level||'A1';
  const fav=face.querySelector('.vocab-favorite');if(fav){const selected=state.favorites.includes(word?.id);fav.classList.toggle('is-saved',selected);fav.setAttribute('aria-pressed',String(selected));fav.setAttribute('aria-label',selected?'რჩეულებიდან ამოღება':'რჩეულებში დამატება');}
  face.querySelectorAll('button').forEach(el=>el.tabIndex=(back===state.flipped)?0:-1);
 }
 card.classList.toggle('is-flipped',state.flipped);
 card.setAttribute('data-current-word',word?.id||'');
 const learn=page.querySelector('.vocab-action-learn');
 if(learn){const known=state.known.includes(word?.id);learn.classList.toggle('is-known',known);learn.setAttribute('aria-pressed',String(known));learn.setAttribute('aria-label',known?'დამავიწყდა — მონიშვნის მოხსნა':'სიტყვა ვისწავლე და შემდეგზე გადასვლა');learn.querySelector('span').textContent=known?'დამავიწყდა':'სიტყვა ვისწავლე';learn.querySelector('img').src=`assets/vocabulary/${known?'forgotten':'check'}.png`;}
 const knownNumber=page.querySelector('[data-vocab-stat="known"]');if(knownNumber)knownNumber.textContent=state.known.filter(id=>all.some(x=>x.id===id)).length;
 const streak=page.querySelector('[data-vocab-stat="streak"]');if(streak)streak.textContent=countStreak(state);
 for(const item of page.querySelectorAll('.vocab-topic')){const selected=item.dataset.category===state.category;item.classList.toggle('is-active',selected);item.setAttribute('aria-pressed',String(selected));}
 page.querySelector('.vocab-all-themes')?.setAttribute('aria-pressed',String(state.category==='all'));
}

export function vocabAction(action,category=null,root=document){
 const page=root.querySelector('.vocab-page');if(!page)return {handled:false};
 const lang=selectedLanguage(),state=loadState(lang),list=filteredWords(lang,state),word=currentWord(lang,state);
 let message='';
 switch(action){
 case 'vocab-prev':state.index=(state.index-1+list.length)%list.length;state.flipped=false;break;
 case 'vocab-next':state.index=(state.index+1)%list.length;state.flipped=false;break;
 case 'vocab-flip':state.flipped=!state.flipped;break;
 case 'vocab-category':state.category=validCategory(category);state.index=0;state.flipped=false;break;
 case 'vocab-all':state.category='all';state.index=0;state.flipped=false;break;
 case 'vocab-favorite':{
  if(!word)break;
  if(state.favorites.includes(word.id)){state.favorites=state.favorites.filter(id=>id!==word.id);message='რჩეულებიდან ამოღებულია';}
  else{state.favorites.push(word.id);message='დაემატა რჩეულებს';}
  break;
 }
 case 'vocab-known':{
  if(!word)break;
  if(state.known.includes(word.id)){state.known=state.known.filter(id=>id!==word.id);message='სიტყვა გამეორებისთვის დაბრუნდა';}
  else{
   state.known.push(word.id);message='ნასწავლია — შემდეგი სიტყვა';
   const today=dateKey();
   if(state.lastDay!==today){
    const previous=new Date(state.lastDay+'T12:00:00');
    const current=new Date(today+'T12:00:00');
    const diff=state.lastDay?Math.round((current-previous)/86400000):99;
    state.streak=diff===1?state.streak+1:1;state.lastDay=today;
   }
   // Immediately show the next word, without rebuilding the header or entire page.
   state.index=(state.index+1)%list.length;state.flipped=false;
  }
  break;
 }
 case 'vocab-repeat':{
  const known=allWords(lang).filter(x=>state.known.includes(x.id));
  if(!known.length){message='გამეორებისთვის ჯერ ერთი სიტყვა მაინც მონიშნე როგორც ნასწავლი';break;}
  const index=known.findIndex(x=>x.id===word?.id);
  const next=known[(index+1)%known.length];
  state.category='all';state.index=allWords(lang).findIndex(x=>x.id===next.id);state.flipped=false;
  message='გამეორება: '+next.term;
  break;
 }
 case 'vocab-speak':{
  if(!word)return {handled:true,message:'სიტყვა ვერ მოიძებნა'};
  if(!('speechSynthesis'in window))return {handled:true,message:'აუდიო ამ ბრაუზერში მიუწვდომელია'};
  try{
   const synth=new SpeechSynthesisUtterance(word.term);
   synth.lang={de:'de-DE',en:'en-US',es:'es-ES',fr:'fr-FR',it:'it-IT'}[lang]||'de-DE';synth.rate=.85;
   speechSynthesis.cancel();speechSynthesis.speak(synth);
  }catch{return {handled:true,message:'გამოთქმის ჩართვა ვერ მოხერხდა'};}
  return {handled:true};
 }
 default:return {handled:false};
 }
 saveState(lang,state);
 // Supabase is the source of truth for learned/favorite status.
 if(word&&['vocab-known','vocab-favorite'].includes(action)){
   const learned=state.known.includes(word.id);
   const favorite=state.favorites.includes(word.id);
   saveWordProgress(lang,word.id,{learned,favorite}).catch(error=>{
     console.warn('Supabase vocabulary sync:',error.message);
     root.dispatchEvent(new CustomEvent('linguamaster-sync-error',{bubbles:true,detail:error.message}));
   });
   if(action==='vocab-known')logStudyEvent(learned?'word_learned':'word_forgotten',lang,null,{word_id:word.id}).catch(console.warn);
 }
 updateVocabulary(root,{animateWord:!['vocab-favorite','vocab-flip'].includes(action)});
 return {handled:true,message};
}

export function filterVocabularyThemes(value,root=document){
 const page=root.querySelector('.vocab-page');if(!page)return;
 const query=String(value||'').trim().toLocaleLowerCase('ka');
 for(const btn of page.querySelectorAll('.vocab-topic')){
  btn.hidden=!btn.textContent.toLocaleLowerCase('ka').includes(query);
 }
}

// V14: Server state replaces the transient demo status after login. The current
// card and category remain on this page; only learned/favorite flags are synced.
export async function syncVocabularyRemote(lang,root=document){
 const {fetchWordProgress}=await import('../core/supabase.js');
 const rows=await fetchWordProgress(lang);
 const state=loadState(lang);
 state.known=rows.filter(r=>r.learned).map(r=>r.word_id);
 state.favorites=rows.filter(r=>r.favorite).map(r=>r.word_id);
 saveState(lang,state);
 if(root.querySelector('.vocab-page')&&selectedLanguage()===lang)updateVocabulary(root,{animateWord:false});
 return rows.length;
}
