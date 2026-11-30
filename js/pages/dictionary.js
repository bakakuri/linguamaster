// V19.2: the vocabulary page as a dictionary. Every word A1–C2, numbered,
// 50 rows at a time: when the reader reaches the 40th row of the last batch,
// the next 50 are added. Levels are fetched one after another as the list needs them.
import {escapeHTML} from '../core/data.js';
import {internalBanner} from './internal-banner.js';
import {selectedLanguage} from '../core/store.js';
import {cefrLevels,ensureGermanLevel} from '../data/german-course.js';
import {vocabularyThemes,vocabularyFor} from '../data/vocabulary-catalog.js';

const BATCH=50,LOOKAHEAD=10;
const safe=x=>escapeHTML(String(x??''));
const asset=name=>`<img src="assets/vocabulary/${name}.png" alt="" loading="lazy">`;
const state={category:'all',query:'',shown:0,rows:[],levelIndex:0,lang:'',loading:false,done:false,token:0};
const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de-DE').replace(/ß/g,'ss').trim();
let observer=null;

export function renderDictionary(){
 const themes=[{id:'all',label:'ყველა სიტყვა',icon:'books'},...vocabularyThemes].map(t=>{
  const active=state.category===t.id;
  return `<button type="button" class="vocab-topic ${active?'is-active':''}" data-action="dict-category" data-category="${safe(t.id)}" aria-pressed="${active}">
   ${asset(t.icon)}<strong>${safe(t.label)}</strong></button>`;
 }).join('');
 return `<div class="internal-page dict-page">
  ${internalBanner('words')}
  <section class="vocab-categories dict-themes" aria-label="სიტყვების თემები">
   <div class="vocab-topics-grid" role="region" tabindex="0" aria-label="სიტყვების თემები">${themes}</div>
  </section>
  <section class="dict" aria-label="ლექსიკონი">
   <div class="dict-top">
    <label class="dict-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
     <input id="dict-search" type="search" placeholder="მოძებნე სიტყვა ან თარგმანი…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="ლექსიკონში ძებნა" value="${safe(state.query)}"></label>
    <div class="dict-info" data-dict-info>A1 · A2 · B1 · B2 · C1 · C2</div>
   </div>
   <ol class="dict-list" data-dict-list></ol>
   <div class="dict-status" data-dict-status role="status" aria-live="polite"></div>
  </section>
 </div>`;
}

function matches(w){
 if(state.category!=='all'&&w.category!==state.category)return false;
 if(!state.query)return true;
 return norm(w.term).includes(state.query)||norm(w.translation).includes(state.query);
}

function rowMarkup(w,n,level){
 const phon=w.phoneticKa||w.phonetic||'';
 return `<li class="dict-row" value="${n}"><span class="dict-num">${n}${level?`<i class="dict-lv">${level}</i>`:''}</span><b class="dict-term" lang="${state.lang}">${safe(w.term)}</b><span class="dict-phon">${phon?`[${safe(phon)}]`:''}</span><span class="dict-tr">${safe(w.translation)}</span></li>`;
}

// Pull rows from the next level until there are enough for one more batch.
async function fill(root,token){
 const lang=state.lang;
 while(!state.done&&state.rows.length<state.shown+BATCH){
  if(lang!=='de'){
   state.rows=vocabularyFor(lang).filter(matches).map(w=>({w,level:''}));state.done=true;break;
  }
  const level=cefrLevels[state.levelIndex];
  if(!level){state.done=true;break;}
  status(root,`${level} იტვირთება…`);
  let words;
  try{words=await ensureGermanLevel(level);}
  catch(e){if(token===state.token)status(root,`${level} ვერ ჩაიტვირთა. <button type="button" data-action="dict-retry">ხელახლა ცდა</button>`,true);return false;}
  if(token!==state.token)return false;
  const picked=words.filter(matches);
  if(picked.length)state.rows.push(...picked.map(w=>({w,level})));
  state.levelIndex+=1;
 }
 return true;
}

function status(root,text,html=false){
 const el=root.querySelector('[data-dict-status]');if(!el)return;
 if(html)el.innerHTML=text;else el.textContent=text;
}

let numberSeen=0;
async function appendBatch(root){
 if(state.loading)return;
 const list=root.querySelector('[data-dict-list]');if(!list)return;
 state.loading=true;
 const token=state.token;
 const ok=await fill(root,token);
 state.loading=false;
 if(token!==state.token||!ok||!list.isConnected)return;
 // A batch is 50 words; level headers ride along and are not counted.
 let added=0,html='',i=state.shown;
 while(i<state.rows.length&&added<BATCH){
  const r=state.rows[i++];
  numberSeen+=1;added+=1;html+=rowMarkup(r.w,numberSeen,r.level);
 }
 state.shown=i;
 list.insertAdjacentHTML('beforeend',html);
 const finished=state.done&&state.shown>=state.rows.length;
 status(root,finished?(numberSeen?`სულ ${numberSeen} სიტყვა`:state.query?'ასეთი სიტყვა ვერ მოიძებნა':'ამ თემაში სიტყვები არ არის'):'');
 const info=root.querySelector('[data-dict-info]');
 if(info)info.textContent=finished?`${numberSeen} სიტყვა${state.query?' მოიძებნა':''} · A1–C2`:`ნაჩვენებია ${numberSeen} · ჩატვირთულია ${cefrLevels.slice(0,state.levelIndex).join(', ')||'…'}`;
 watch(root,finished);
}

function watch(root,finished){
 observer?.disconnect();
 if(finished)return;
 const rows=root.querySelectorAll('[data-dict-list] .dict-row');
 const target=rows[Math.max(0,rows.length-LOOKAHEAD)];
 if(!target)return;
 observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){observer.disconnect();appendBatch(root);}
 },{rootMargin:'200px 0px'});
 observer.observe(target);
}

export function mountDictionary(root){
 const list=root.querySelector('[data-dict-list]');if(!list)return;
 state.token+=1;state.lang=selectedLanguage();state.shown=0;state.rows=[];state.levelIndex=0;state.done=false;state.loading=false;numberSeen=0;
 list.innerHTML='';
 appendBatch(root);
}

export function dictionaryAction(root,action,d){
 if(action==='dict-category'){
  state.category=d.category||'all';
  for(const b of root.querySelectorAll('[data-action=dict-category]')){
   const on=b.dataset.category===state.category;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));
  }
  mountDictionary(root);
  root.querySelector('.dict')?.scrollIntoView({block:'start',behavior:'smooth'});
  return true;
 }
 if(action==='dict-retry'){status(root,'');appendBatch(root);return true;}
 return false;
}

let searchTimer=0;
export function dictionarySearch(root,value){
 clearTimeout(searchTimer);
 searchTimer=setTimeout(()=>{const q=norm(value);if(q===state.query)return;state.query=q;mountDictionary(root);},250);
}
