// V19.2: grammar library — every German grammar unit A1–C2 (the same units the lessons use),
// plus optional extra units from data/german/grammar-extra.json (see docs/GRAMMAR_FORMAT.md).
import {escapeHTML} from '../core/data.js';
import {currentUser} from '../core/store.js';
import {logStudyEvent} from '../core/supabase.js';
import {normalizeAnswer} from '../core/practice-engine-v17.js';
import {speakPractice} from '../core/pronunciation-v16-3.js';
import {grammarA1} from '../data/lesson-grammar-a1.js';
import {grammarA2} from '../data/lesson-grammar-a2.js';
import {grammarB1} from '../data/lesson-grammar-b1.js';
import {advancedGrammarCatalog} from '../data/lesson-grammar-advanced.js';
import {internalBanner} from './internal-banner.js';

const safe=x=>escapeHTML(String(x??''));
const LEVELS=['A1','A2','B1','B2','C1','C2'];
const list=x=>Array.isArray(x)?x:Object.values(x||{});
const builtIn={A1:list(grammarA1),A2:list(grammarA2),B1:list(grammarB1),B2:list(advancedGrammarCatalog.B2),C1:list(advancedGrammarCatalog.C1),C2:list(advancedGrammarCatalog.C2)};
let extra={},extraLoaded=false;
const view={level:'A1',unit:-1};
const answers=new Map(); // unit key -> {i: {value,right}}

function units(level){return [...builtIn[level],...(extra[level]||[])];}
const unitKey=(level,i)=>`${level}:${i}:${units(level)[i]?.title||''}`;
const storeKey=()=>`lm-grammar-done:${currentUser()?.id||'guest'}`;
function doneMap(){try{return JSON.parse(localStorage.getItem(storeKey())||'{}')||{}}catch{return {}}}
function markDone(key,score){try{const m=doneMap();m[key]=Math.max(Number(m[key])||0,score);localStorage.setItem(storeKey(),JSON.stringify(m))}catch{}}

export async function loadGrammarExtra(){
 if(extraLoaded)return 0;extraLoaded=true;
 try{
  const r=await fetch('data/german/grammar-extra.json',{cache:'no-cache'});
  if(!r.ok)return;
  const data=await r.json();
  for(const level of LEVELS){
   const rows=Array.isArray(data?.[level])?data[level]:[];
   extra[level]=rows.filter(u=>u&&typeof u.title==='string'&&typeof u.rule==='string'&&Array.isArray(u.questions));
  }
  return LEVELS.reduce((n,l)=>n+(extra[l]?.length||0),0);
 }catch(e){console.warn('grammar-extra.json:',e.message);}
 return 0;
}

export function renderGrammarLibrary(){
 return `<div class="internal-page gl-page">${internalBanner('grammar')}<div class="gl-body" data-grammar-body>${body()}</div></div>`;
}
function body(){return view.unit<0?listMarkup():unitMarkup(view.level,view.unit);}

function listMarkup(){
 const done=doneMap();
 const tabs=LEVELS.map(l=>`<button type="button" class="gl-tab ${l===view.level?'is-on':''}" data-action="grammar-level" data-level="${l}" aria-pressed="${l===view.level}"><b>${l}</b><small>${units(l).length}</small></button>`).join('');
 const rows=units(view.level).map((u,i)=>{
  const score=Number(done[unitKey(view.level,i)])||0;
  return `<li><button type="button" class="gl-unit ${score>=100?'is-done':score?'is-part':''}" data-action="grammar-open" data-unit="${i}">
   <span class="gl-num">${i+1}</span><span class="gl-title"><b>${safe(u.title)}</b><small>${safe(u.rule).slice(0,90)}</small></span>
   <span class="gl-state">${score>=100?'✓':score?score+'%':'›'}</span></button></li>`;
 }).join('');
 const count=units(view.level).length,finished=units(view.level).filter((_,i)=>(Number(done[unitKey(view.level,i)])||0)>=100).length;
 return `<nav class="gl-tabs" aria-label="დონეები">${tabs}</nav>
  <div class="gl-meta"><span>${view.level} · ${count} თემა</span><span>${finished}/${count} დასრულებული</span></div>
  <ol class="gl-list">${rows}</ol>`;
}

function questionMarkup(level,ui,q,i){
 const st=answers.get(unitKey(level,ui))?.[i];
 const done=!!st;
 const fb=done?`<p class="gl-fb ${st.right?'ok':'bad'}">${st.right?'✓ სწორია!':`✕ სწორი პასუხი: <b>${safe(q.correctText??q.a?.[q.correct])}</b>`}${q.why?` <span>${safe(q.why)}</span>`:''}</p>`:'';
 let controls='';
 const type=q.type||'choice';
 if(type==='choice'){
  controls=`<div class="gl-choices">${q.a.map((opt,j)=>`<button type="button" class="gl-choice ${done&&j===q.correct?'ok':''} ${done&&st.value===j&&!st.right?'bad':''}" data-action="grammar-answer" data-q="${i}" data-choice="${j}" ${done?'disabled':''}>${safe(opt)}</button>`).join('')}</div>`;
 }else if(type==='order'){
  const words=String(q.sentence||q.correctText).split(/\s+/);
  const picked=done?String(st.value).split(' '):(orderPicks.get(unitKey(level,ui)+':'+i)||[]);
  const pool=shuffle(words.map((w,k)=>({w,k})),i+ui);
  const used=new Set(picked.map(Number));
  controls=`<div class="gl-order-line" aria-live="polite">${done?safe(st.value):picked.map(k=>`<button type="button" class="gl-tile is-picked" data-action="grammar-unpick" data-q="${i}" data-k="${k}">${safe(words[k])}</button>`).join('')||'<span class="gl-hint">შეეხე სიტყვებს სწორი რიგით</span>'}</div>
   ${done?'':`<div class="gl-order-pool">${pool.filter(t=>!used.has(t.k)).map(t=>`<button type="button" class="gl-tile" data-action="grammar-pick" data-q="${i}" data-k="${t.k}">${safe(t.w)}</button>`).join('')}</div>
   <button type="button" class="gold-button gl-check" data-action="grammar-check-order" data-q="${i}" ${picked.length===words.length?'':'disabled'}>შემოწმება</button>`}`;
 }else{
  controls=`<div class="gl-fill"><input type="text" id="gl-in-${i}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${type==='rewrite'?'დაწერე მთელი წინადადება':'ჩაწერე პასუხი'}" ${done?`disabled value="${safe(st.value)}"`:''}>${done?'':`<button type="button" class="gold-button" data-action="grammar-check-text" data-q="${i}">შემოწმება</button>`}</div>`;
 }
 return `<fieldset class="gl-q ${done?(st.right?'is-ok':'is-bad'):''}"><legend><span>${i+1}</span>${safe(q.q)}</legend>${controls}${fb}</fieldset>`;
}
const orderPicks=new Map();
function shuffle(arr,seed){const a=[...arr];let s=seed*9301+49297;for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 if(a.every((t,i)=>t.k===i)&&a.length>1)[a[0],a[1]]=[a[1],a[0]];return a;}

function unitMarkup(level,i){
 const u=units(level)[i];if(!u){view.unit=-1;return listMarkup();}
 const qs=u.questions||[],st=answers.get(unitKey(level,i))||{};
 const answered=Object.keys(st).length,right=Object.values(st).filter(x=>x.right).length;
 return `<div class="gl-unit-head"><button type="button" class="text-button" data-action="grammar-back">‹ ${level} თემები</button><span class="lm-tag lm-tag-level">${level} · ${i+1}/${units(level).length}</span></div>
 <article class="gl-card">
  <h2>${safe(u.title)}</h2>
  ${u.intro?`<p class="gl-intro">${safe(u.intro)}</p>`:''}
  <div class="gl-rule"><span>📘 წესი</span><p>${safe(u.rule)}</p></div>
  ${(u.examples||[]).length?`<h3>მაგალითები</h3><ul class="gl-examples">${u.examples.map(([de,ka])=>`<li><button type="button" class="gl-say" data-action="grammar-say" data-text="${safe(de)}" aria-label="მოსმენა">🔊</button><div><b lang="de">${safe(de)}</b><small>${safe(ka)}</small></div></li>`).join('')}</ul>`:''}
 </article>
 ${qs.length?`<section class="gl-practice"><div class="gl-practice-head"><h3>ივარჯიშე</h3><span><b class="ok">✓ ${right}</b> <b class="bad">✕ ${answered-right}</b> · ${answered}/${qs.length}</span></div>
  ${qs.map((q,k)=>questionMarkup(level,i,q,k)).join('')}
  ${answered===qs.length?`<div class="gl-done"><b>${Math.round(right/qs.length*100)}%</b> <span>${right===qs.length?'შესანიშნავია! თემა დასრულებულია.':'სცადე თავიდან, რომ 100%-ს მიაღწიო.'}</span><button type="button" class="text-button" data-action="grammar-retry">თავიდან</button></div>`:''}
 </section>`:''}
 <nav class="gl-pager">${i>0?`<button type="button" class="text-button" data-action="grammar-open" data-unit="${i-1}">‹ წინა</button>`:'<span></span>'}${i<units(level).length-1?`<button type="button" class="gold-button" data-action="grammar-open" data-unit="${i+1}">შემდეგი თემა ›</button>`:''}</nav>`;
}

function answer(root,level,ui,i,value,right){
 const key=unitKey(level,ui);
 const st=answers.get(key)||{};if(st[i])return;
 st[i]={value,right};answers.set(key,st);
 logStudyEvent('exercise_completed','de',right?100:0,{mode:'grammar',source:'grammar-library',level,unit:units(level)[ui]?.title?.slice(0,80)}).catch(()=>{});
 const qs=units(level)[ui].questions;
 if(Object.keys(st).length===qs.length)markDone(key,Math.round(Object.values(st).filter(x=>x.right).length/qs.length*100));
 paint(root,`.gl-q:nth-of-type(${i+1})`);
}
function paint(root,focusSel){
 const box=root.querySelector('[data-grammar-body]');if(!box)return;
 const y=scrollY;box.innerHTML=body();scrollTo(0,y);
 if(focusSel)box.querySelector(focusSel)?.classList.add('just-answered');
}

export function grammarLibraryAction(root,action,d,{toast=()=>{}}={}){
 if(!root.querySelector('[data-grammar-body]'))return false;
 const level=view.level,ui=view.unit,i=Number(d.q);
 const q=ui>=0?units(level)[ui]?.questions?.[i]:null;
 switch(action){
  case 'grammar-level':view.level=LEVELS.includes(d.level)?d.level:'A1';view.unit=-1;paint(root);return true;
  case 'grammar-open':view.unit=Number(d.unit)||0;paint(root);root.querySelector('[data-grammar-body]')?.scrollIntoView({block:'start',behavior:'smooth'});return true;
  case 'grammar-back':view.unit=-1;paint(root);return true;
  case 'grammar-refresh':paint(root);return true;
  case 'grammar-retry':answers.delete(unitKey(level,ui));for(const k of [...orderPicks.keys()])if(k.startsWith(unitKey(level,ui)))orderPicks.delete(k);paint(root);return true;
  case 'grammar-say':{const r=speakPractice(d.text||'',{lang:'de'});if(!r.ok)toast(r.message);return true;}
  case 'grammar-answer':if(q)answer(root,level,ui,i,Number(d.choice),Number(d.choice)===q.correct);return true;
  case 'grammar-check-text':{
   if(!q)return true;const v=root.querySelector('#gl-in-'+i)?.value||'';
   if(!v.trim()){toast('ჯერ ჩაწერე პასუხი');return true;}
   const ok=(q.accepted||[q.correctText]).some(a=>normalizeAnswer(a)===normalizeAnswer(v));
   answer(root,level,ui,i,v.trim(),ok);return true;
  }
  case 'grammar-pick':case 'grammar-unpick':{
   const k=unitKey(level,ui)+':'+i,cur=orderPicks.get(k)||[];
   orderPicks.set(k,action==='grammar-pick'?[...cur,Number(d.k)]:cur.filter(x=>x!==Number(d.k)));
   paint(root);return true;
  }
  case 'grammar-check-order':{
   if(!q)return true;const words=String(q.sentence||q.correctText).split(/\s+/);
   const picked=(orderPicks.get(unitKey(level,ui)+':'+i)||[]).map(k=>words[k]).join(' ');
   answer(root,level,ui,i,picked,normalizeAnswer(picked)===normalizeAnswer(q.correctText||q.sentence));return true;
  }
 }
 return false;
}
