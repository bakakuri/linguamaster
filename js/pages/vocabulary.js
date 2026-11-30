import {img,escapeHTML,languages} from '../core/data.js';
import {selectedLanguage,currentUser} from '../core/store.js';
import {saveWordProgress,saveSrsReview} from '../core/supabase.js';
import {scheduleSrs,isDue,nextDueDate,SRS_RATINGS} from '../core/srs.js';
import {dailySrsPlan} from '../core/practice-engine-v17.js';
import {readSnapshot,writeSnapshot} from '../core/offline-outbox.js';
import {germanLevel,cefrLevels} from '../data/german-course.js';
import {speakPractice} from '../core/pronunciation-v16-3.js';
import {exampleQuality} from '../core/example-quality-v16-4.js';
import {vocabularyThemes,vocabularyFor} from '../data/vocabulary-catalog.js';

const asset=name=>`<img src="assets/vocabulary/${name}.png" alt="" loading="lazy">`;
const icon=(name,alt='')=>`<img src="assets/vocabulary/${name}.png" alt="${escapeHTML(alt)}" loading="lazy">`;
const defaultState=()=>({category:'all',index:0,flipped:false,favorites:[],known:[],srs:{},reviewing:false,dailyNew:false,dailyQueue:[],dailyLevel:'A1',dailyLearnedDate:'',dailyLearnedIds:[],lastDay:'',streak:0});
const sessionPrefix='linguaos-vocab-demo-v7:';
const key=lang=>sessionPrefix+String(currentUser()?.email||'guest')+':'+lang;
const memory=new Map();
const restoreStarted=new Set();
const snapshotWrites=new Map();
const snapshotKey=lang=>'daily-vocab-v170:'+lang;
const snapshotOwner=()=>currentUser()?.id||'guest';
// A slow response from another account or an older request must not overwrite
// the current account's optimistic, locally saved vocabulary state.
const remoteRequestOrder=new Map();
const localMutationRevision=new Map();
const ownerLanguageKey=(owner,lang)=>owner+':'+lang;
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
 state.srs=state.srs&&typeof state.srs==='object'?state.srs:{};state.reviewing=!!state.reviewing;
 state.dailyNew=!!state.dailyNew;state.dailyQueue=Array.isArray(state.dailyQueue)?state.dailyQueue.filter(x=>typeof x==='string'):[];
 state.dailyLearnedIds=Array.isArray(state.dailyLearnedIds)?state.dailyLearnedIds.filter(x=>typeof x==='string'):[];
 if(state.dailyLevel!==germanLevel()){state.dailyNew=false;state.dailyQueue=[];state.dailyLevel=germanLevel();}
 memory.set(k,state);
 return state;
}
function saveState(lang,state){
 try{sessionStorage.setItem(key(lang),JSON.stringify(state));}catch{}
 const owner=snapshotOwner(),id=owner+':'+lang,serialized=JSON.parse(JSON.stringify(state));
 const prior=snapshotWrites.get(id)||Promise.resolve();
 const next=prior.catch(()=>{}).then(()=>writeSnapshot(owner,snapshotKey(lang),serialized)).catch(()=>{});
 snapshotWrites.set(id,next);
}
/* Restore previously studied cards across browser restarts; never overwrite a
   session that has changed while IndexedDB was loading. Server SRS remains authoritative. */
export async function restoreVocabularySnapshot(lang,root=document){
 const owner=snapshotOwner(),id=owner+':'+lang;
 if(restoreStarted.has(id))return;
 restoreStarted.add(id);
 const state=loadState(lang),before=JSON.stringify(state);
 try{
  const saved=await readSnapshot(owner,snapshotKey(lang));
  if(!saved||snapshotOwner()!==owner||selectedLanguage()!==lang||JSON.stringify(loadState(lang))!==before)return;
  if(saved.dailyLevel!==germanLevel())return;
  const stored={...defaultState(),...saved};
  // A fresh authenticated server sync may already have delivered newer grades.
  const live=loadState(lang);
  if(currentUser()?.id){stored.srs=live.srs;stored.known=live.known;stored.favorites=live.favorites;}
  else{stored.srs=saved.srs||{};stored.known=Array.isArray(saved.known)?saved.known:[];stored.favorites=Array.isArray(saved.favorites)?saved.favorites:[];}
  memory.set(key(lang),stored);try{sessionStorage.setItem(key(lang),JSON.stringify(stored));}catch{}
  if(root.querySelector('.vocab-page'))updateVocabulary(root,{animateWord:false});
 }catch(error){console.warn('Practice restoration:',error.message)}
}
/** Fit the 3D card to both visible and translated sides; never clip the headword. */
export function fitVocabularyCard(root=document){
 const card=root.querySelector?.('#vocab-flashcard');
 if(!card)return;
 const isNarrow=typeof window!=='undefined'&&window.matchMedia?.('(max-width:460px)').matches;
 const minimum=isNarrow?330:300;
 let height=minimum;
 for(const face of card.querySelectorAll('.vocab-card-face')){
  const body=face.querySelector('.vocab-card-body');
  const display=face.querySelector('.vocab-word-display');
  const top=face.querySelector('.vocab-card-top');
  const foot=face.querySelector('.vocab-card-foot');
  if(!body||!display)continue;
  const styles=getComputedStyle(body);
  const horizontal=parseFloat(styles.paddingLeft||0)+parseFloat(styles.paddingRight||0);
  const width=Math.max(80,body.clientWidth-horizontal);
  // Intrinsic measurement in an offscreen copy prevents flex-shrink from masking overflow.
  const clone=display.cloneNode(true);
  clone.setAttribute('aria-hidden','true');
  clone.style.cssText=`position:absolute;left:0;top:0;width:${width}px;max-width:none;height:auto;min-height:0;overflow:visible;visibility:hidden;pointer-events:none;transform:none;transition:none;`;
  face.appendChild(clone);
  const required=clone.scrollHeight+(top?.offsetHeight||39)+(foot?.offsetHeight||30)
    +parseFloat(styles.paddingTop||0)+parseFloat(styles.paddingBottom||0)+22;
  clone.remove();
  height=Math.max(height,Math.ceil(required));
 }
 card.style.setProperty('--v173-card-height',`${Math.min(1200,height)}px`);
}

const allWords=lang=>vocabularyFor(lang);
function filteredWords(lang,state){
 const words=allWords(lang);
 if(state.dailyNew){const set=new Set(state.dailyQueue);return words.filter(w=>set.has(w.id)&&!Number(state.srs[w.id]?.review_count));}
 return state.category==='all'?words:words.filter(x=>x.category===state.category);
}
function currentWord(lang,state){
 const words=filteredWords(lang,state);
 if(!words.length)return null;
 state.index=((state.index%words.length)+words.length)%words.length;
 return words[state.index];
}
const dueWordList=(lang,state)=>dailySrsPlan(allWords(lang),state.srs).due;
const dueTotal=(lang,state)=>dailySrsPlan(allWords(lang),state.srs).dueTotal;
const dateKey=()=>new Date().toLocaleDateString('sv-SE');
const newGoalRemaining=state=>Math.max(0,12-(state.dailyLearnedDate===dateKey()?state.dailyLearnedIds.length:0));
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
 const exampleState=exampleQuality(word);
 const foreignSentence=exampleState.usable?String(word.example||''):'';
 const kaSentence=exampleState.usable?String(word.exampleKa||''):'';
 if(flipped)return `<span class="vocab-word-title vocab-word-ka ${size}">${safe(word.translation)}</span>
   ${kaSentence?`<span class="vocab-foreign-example vocab-ka-example ${kaSentence.length>44?'is-long':''}">${safe(kaSentence)}</span>`:''}
   <span class="vocab-translation-hint">შეეხე ბარათს უცხო ენაზე დასაბრუნებლად</span>`;
 return `<span class="vocab-word-title ${size}">${safe(word.term)}</span>
   ${word.phonetic||word.phoneticKa?`<span class="vocab-pronunciation" aria-label="სიტყვის ფონეტიკა">${safe(word.phonetic||'')}${word.phoneticKa?`<span class="v162-ka-reading"> · ქართ. მიახლოებით ${safe(word.phoneticKa)}</span>`:''}</span>`:''}
   ${foreignSentence?`<span class="vocab-foreign-example ${foreignSentence.length>38?'is-long':''}" aria-label="მაგალითი წინადადება">${safe(foreignSentence)}</span>`:''}
   ${exampleState.usable&&word.examplePhonetic?`<span class="vocab-example-phonetic ${String(word.examplePhonetic).length>58?'is-long':''}" aria-label="წინადადების ფონეტიკა">${safe(word.examplePhonetic)}</span>`:''}`;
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
  return `<button type="button" class="vocab-topic ${active?'is-active':''}" data-action="vocab-category" data-category="${theme.id}" aria-pressed="${active}" ${count?'':'disabled'} aria-label="${theme.label}, ${count} სიტყვა">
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
  ${lang==='de'?`<div class="lm-vocab-level-picker"><label for="vocab-level-select">სასწავლო დონე</label><select id="vocab-level-select" aria-label="ლექსიკის CEFR დონე">${cefrLevels.map(lv=>`<option value="${lv}" ${germanLevel()===lv?'selected':''}>${lv}</option>`).join('')}</select><span>გერმანული კრებული · დონეები A1–C2</span></div>`:''}
  ${lang==='de'&&!words.length?`<div class="v173-load-notice" role="status">${germanLevel()} დონის ლექსიკა ჯერ არ არის ჩატვირთული. <button type="button" data-action="vocab-retry-load">ხელახლა ჩატვირთვა</button></div>`:''}
  <div class="lm-sync-state" data-lm-sync-state role="status" aria-live="polite">სინქრონიზაციის სტატუსის შემოწმება…</div>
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
   ${(state.reviewing||state.dailyNew)?'<p class="lm-vocab-review-mode">შეაფასე მეხსიერება: დამავიწყდა / რთულია / საშუალო / ადვილი.</p>':''}
   <div class="lm-vocab-ratings" ${(state.reviewing||state.dailyNew)?'':'hidden'} role="group" aria-label="გამეორების შეფასება">${SRS_RATINGS.map(r=>`<button type="button" data-action="vocab-rate" data-category="${r.grade}">${r.label}<small>${r.hint}</small></button>`).join('')}</div>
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
    <p class="v174-topics-hint">გადაფურცლე გვერდით თემების სანახავად <span aria-hidden="true">↔</span></p>
    <div class="vocab-topics-grid" role="region" tabindex="0" aria-label="სიტყვების თემები — ორი რიგი, ჰორიზონტალური სქროლი">${categories}</div>
  </section>
  <p class="vocab-demo-note">${lang==='de'?`გერმანული: ${words.length} ჩანაწერი ${germanLevel()} დონეზე.`:`${l.label} — ${words.length} სადემონსტრაციო სიტყვა; სრული მონაცემები ჯერ დაუკავშირებელია.`}</p>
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
 fitVocabularyCard(root);
 const ratings=page.querySelector('.lm-vocab-ratings');if(ratings)ratings.hidden=!(state.reviewing||state.dailyNew);
 let reviewTip=page.querySelector('.lm-vocab-review-mode');if((state.reviewing||state.dailyNew)&&!reviewTip){reviewTip=document.createElement('p');reviewTip.className='lm-vocab-review-mode';reviewTip.textContent='🔁 გამეორების რეჟიმი — შეაფასე, რამდენად კარგად გახსოვს სიტყვა';ratings?.before(reviewTip)}else if(!(state.reviewing||state.dailyNew))reviewTip?.remove();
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
 if(!word&&!['vocab-all','vocab-category','vocab-daily-new','vocab-daily-review','vocab-daily-stop','vocab-repeat'].includes(action))return {handled:true,message:'სიტყვა ვერ მოიძებნა'};
 let message='',graded=null;
 const beforeKnown=[...state.known],beforeSrs=word?state.srs[word.id]:undefined,beforeFavorites=[...state.favorites];
 const accountId=currentUser()?.id;
 const assignGrade=(grade)=>{
  const firstToday=state.dailyNew&&!Number(state.srs[word.id]?.review_count);
  const metrics=scheduleSrs(state.srs[word.id]||{},grade);
  if(firstToday){
   const today=dateKey();
   if(state.dailyLearnedDate!==today){state.dailyLearnedDate=today;state.dailyLearnedIds=[];}
   if(!state.dailyLearnedIds.includes(word.id))state.dailyLearnedIds.push(word.id);
  }
  state.srs[word.id]=metrics;
  const today=dateKey();
  if(state.lastDay!==today){
   const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
   const prev=yesterday.toLocaleDateString('sv-SE');
   state.streak=state.lastDay===prev?(state.streak||0)+1:1;
   state.lastDay=today;
  }
  state.known=state.known.filter(id=>id!==word.id);
  if(metrics.learned)state.known.push(word.id);
  graded={id:word.id,metrics,favorite:state.favorites.includes(word.id)};
  if(grade===0)message='გამეორება დაგეგმილია 10 წუთში';
  else message='შემდეგი გამეორება: '+new Date(metrics.due_at).toLocaleDateString('ka-GE');
 };
 switch(action){
 case 'vocab-daily-new':{
  const plan=dailySrsPlan(allWords(lang),state.srs,Date.now(),newGoalRemaining(state));
  if(!plan.newWords.length){message=newGoalRemaining(state)===0?'დღის 12 ახალი სიტყვის მიზანი უკვე შესრულებულია':'ამ დონეზე ახალი სიტყვები აღარ დარჩა';break;}
  state.dailyNew=true;state.reviewing=false;state.category='all';state.dailyLevel=germanLevel();
  state.dailyQueue=plan.newWords.map(w=>w.id);state.index=0;state.flipped=false;
  message='დღევანდელი ახალი სიტყვები: '+state.dailyQueue.length;break;
 }
 case 'vocab-daily-review':case 'vocab-repeat':{
  const due=dueWordList(lang,state);
  if(!due.length){
   const future=nextDueDate(Object.values(state.srs).filter(x=>Number(x?.review_count)>0||x?.learned));
   message=future?'ახლა გასამეორებელი სიტყვები არ გაქვს. შემდეგი: '+future.toLocaleString('ka-GE'):'გამეორებისთვის ჯერ მონიშნე ახალი სიტყვები როგორც ნასწავლი';
   break;
  }
  state.dailyNew=false;state.reviewing=true;state.category='all';state.index=allWords(lang).findIndex(x=>x.id===due[0].id);state.flipped=false;
  message='გამეორების რეჟიმი: '+due.length+' სიტყვა';break;
 }
 case 'vocab-daily-stop':{
  state.dailyNew=false;state.reviewing=false;state.dailyQueue=[];state.index=0;state.category='all';state.flipped=false;break;
 }
 case 'vocab-prev':state.index=(state.index-1+list.length)%list.length;state.flipped=false;break;
 case 'vocab-next':state.index=(state.index+1)%list.length;state.flipped=false;break;
 case 'vocab-flip':state.flipped=!state.flipped;break;
 case 'vocab-category':state.category=validCategory(category);state.index=0;state.flipped=false;state.reviewing=false;state.dailyNew=false;break;
 case 'vocab-all':state.category='all';state.index=0;state.flipped=false;state.reviewing=false;state.dailyNew=false;break;
 case 'vocab-favorite':{
  if(state.favorites.includes(word.id)){state.favorites=state.favorites.filter(id=>id!==word.id);message='რჩეულებიდან ამოღებულია';}
  else{state.favorites.push(word.id);message='დაემატა რჩეულებს';}break;
 }
 case 'vocab-known':{
  const alreadyKnown=state.known.includes(word.id);
  assignGrade(alreadyKnown?0:2);
  if(state.dailyNew){state.index=0;if(!filteredWords(lang,state).length){state.dailyNew=false;state.dailyQueue=[];message+=' · ახალი სიტყვების სესია დასრულდა';}}
  else{state.reviewing=false;state.index=(state.index+1)%list.length;}state.flipped=false;
  break;
 }
 case 'vocab-rate':{
  const grade=Number(category);if(!(state.reviewing||state.dailyNew)||![0,1,2,3].includes(grade))return {handled:true,message:'გამეორების რეჟიმი არ არის ჩართული'};
  assignGrade(grade);
  if(state.dailyNew){
   const remaining=filteredWords(lang,state);
   if(remaining.length){state.index=0;state.flipped=false;}
   else{state.dailyNew=false;state.dailyQueue=[];state.index=0;state.flipped=false;message+=' · ახალი სიტყვების სესია დასრულდა';}
  }else{
   const remaining=dueWordList(lang,state).filter(x=>x.id!==word.id);
   if(remaining.length){state.category='all';state.index=allWords(lang).findIndex(x=>x.id===remaining[0].id);state.flipped=false;}
   else{state.reviewing=false;state.index=0;state.flipped=false;message+=' · გამეორება დასრულდა';}
  }
  break;
 }
 case 'vocab-speak':
 case 'vocab-speak-slow':
 case 'vocab-speak-sentence':
 case 'vocab-speak-sentence-slow':{
  const isSentence=action.includes('sentence');
  const rateSlow=action.endsWith('slow');
  if(isSentence&&!exampleQuality(word).usable)return {handled:true,message:'სიტყვის ძველი შაბლონური წინადადება მოსასმენად დაბლოკილია.'};
  const result=speakPractice(isSentence?word.example:word.term,{lang,slow:rateSlow});
  return {handled:true,message:result.ok?'':result.message};
 }
 default:return {handled:false};
 }
 saveState(lang,state);
 if(graded||action==='vocab-favorite'){
  const requestKey=ownerLanguageKey(accountId||'guest',lang);
  localMutationRevision.set(requestKey,(localMutationRevision.get(requestKey)||0)+1);
 }
 if(graded){
  saveSrsReview(lang,graded.id,graded.metrics,{favorite:graded.favorite}).catch(error=>{
   console.warn('SRS sync:',error.message);
   state.known=beforeKnown; if(beforeSrs)state.srs[word.id]=beforeSrs;else delete state.srs[word.id];
   saveState(lang,state);
   if(currentUser()?.id===accountId&&selectedLanguage()===lang)updateVocabulary(root,{animateWord:false});
   root.dispatchEvent(new CustomEvent('linguamaster-sync-error',{bubbles:true,detail:error.message}));
  });
 }else if(action==='vocab-favorite'){
  saveWordProgress(lang,word.id,{favorite:state.favorites.includes(word.id)}).catch(error=>{
   state.favorites=beforeFavorites;saveState(lang,state);
   if(currentUser()?.id===accountId&&selectedLanguage()===lang)updateVocabulary(root,{animateWord:false});
   root.dispatchEvent(new CustomEvent('linguamaster-sync-error',{bubbles:true,detail:error.message}));
  });
 }
 updateVocabulary(root,{animateWord:!['vocab-favorite','vocab-flip'].includes(action)});
 return {handled:true,message};
}

// V19.2: word cards inside a lesson share the vocabulary state, so a word marked
// "learned" or "hard" in a lesson shows up the same way on the vocabulary page.
export function localWordGrades(lang){
 const state=loadState(lang),out=new Map();
 for(const [id,m] of Object.entries(state.srs||{}))if(m&&Number.isInteger(m.last_grade))out.set(id,{grade:m.last_grade,at:m.last_reviewed_at||''});
 return out;
}
export function lessonWordFlags(lang,wordId){
 const state=loadState(lang);
 return {learned:state.known.includes(wordId),favorite:state.favorites.includes(wordId)};
}
export function gradeLessonWord(lang,wordId,grade,onError=()=>{}){
 const state=loadState(lang);
 const beforeKnown=[...state.known],beforeSrs=state.srs[wordId];
 const metrics=scheduleSrs(state.srs[wordId]||{},grade);
 state.srs[wordId]=metrics;
 const today=dateKey();
 if(state.lastDay!==today){
  const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
  state.streak=state.lastDay===yesterday.toLocaleDateString('sv-SE')?(state.streak||0)+1:1;
  state.lastDay=today;
 }
 state.known=state.known.filter(id=>id!==wordId);
 if(metrics.learned)state.known.push(wordId);
 saveState(lang,state);
 bumpRevision(lang);
 if(!currentUser())return metrics;
 saveSrsReview(lang,wordId,metrics).catch(error=>{
  state.known=beforeKnown;if(beforeSrs)state.srs[wordId]=beforeSrs;else delete state.srs[wordId];
  saveState(lang,state);onError(error);
 });
 return metrics;
}
export function toggleLessonFavorite(lang,wordId,onError=()=>{}){
 const state=loadState(lang),before=[...state.favorites];
 const on=!state.favorites.includes(wordId);
 state.favorites=on?[...state.favorites,wordId]:state.favorites.filter(id=>id!==wordId);
 saveState(lang,state);
 bumpRevision(lang);
 if(currentUser())saveWordProgress(lang,wordId,{favorite:on}).catch(error=>{state.favorites=before;saveState(lang,state);onError(error);});
 return on;
}
function bumpRevision(lang){
 const k=ownerLanguageKey(currentUser()?.id||'guest',lang);
 localMutationRevision.set(k,(localMutationRevision.get(k)||0)+1);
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
 const owner=currentUser()?.id;
 if(!owner)return 0;
 const requestKey=ownerLanguageKey(owner,lang);
 const order=(remoteRequestOrder.get(requestKey)||0)+1;
 remoteRequestOrder.set(requestKey,order);
 const beforeRevision=localMutationRevision.get(requestKey)||0;
 const {fetchWordProgress}=await import('../core/supabase.js');
 const rows=await fetchWordProgress(lang);
 // Never write results belonging to another account or superseded local edits.
 if(currentUser()?.id!==owner||remoteRequestOrder.get(requestKey)!==order
   ||(localMutationRevision.get(requestKey)||0)!==beforeRevision)return 0;
 const state=loadState(lang);
 state.known=rows.filter(r=>r.learned).map(r=>r.word_id);
 state.favorites=rows.filter(r=>r.favorite).map(r=>r.word_id);
 state.srs=Object.fromEntries(rows.map(r=>[r.word_id,r]));state.reviewing=false;
 saveState(lang,state);
 if(root.querySelector('.vocab-page')&&selectedLanguage()===lang)updateVocabulary(root,{animateWord:false});
 return rows.length;
}
