// V19.2: profile — photo, name, about, real totals from the server summary,
// progress per level, achievements, leaderboard place, and the learner's word lists.
import {escapeHTML,languages} from '../core/data.js';
import {selectedLanguage} from '../core/store.js';
import {remoteUser,remoteProfile,saveProfile,uploadAvatar,fetchWordProgress,fetchLeaderboard} from '../core/supabase.js';
import {progressSnapshot,progressStreak,progressXP,levelProgress,syncProgress} from '../core/progress-sync.js';
import {xpRank} from '../core/gamification-v171.js';
import {achievementSnapshot} from './achievements.js';
import {lessonTotals,totalLessonCount} from '../data/curriculum-totals.js';
import {avatarMarkup,forgetPerson} from '../core/people.js';
import {localWordGrades} from './vocabulary.js';
import {findWords} from '../core/word-index.js';
import {openWordPopup} from './word-popup.js';

const safe=x=>escapeHTML(String(x??''));
const num=n=>Number(n||0).toLocaleString('ka-GE');
const LISTS={learned:{label:'ნასწავლი',icon:'assets/study/correct.png',cls:'ok'},repeat:{label:'გასამეორებელი',icon:'assets/study/star.png',cls:'mid'},hard:{label:'რთული',icon:'assets/study/wrong.png',cls:'bad'}};
let wordLists={learned:[],repeat:[],hard:[]},listsReady=false,openList='',editing=false,rankText='🏆 …';

function stat(icon,value,label,extra=''){
 return `<div class="pf-stat ${extra}"><img src="${icon}" alt=""><b>${value}</b><small>${label}</small></div>`;
}

export function renderProfile(){
 const me=remoteUser(),p=remoteProfile()||{};
 if(!me)return `<div class="internal-page pf-page"><section class="pf-card"><p>პროფილის სანახავად შედი ანგარიშზე.</p></section></div>`;
 const s=progressSnapshot(),xp=progressXP(s),rank=xpRank(xp),streak=progressStreak(s.days);
 const lessonsDone=Object.values(s.lessons).reduce((a,b)=>a+Number(b||0),0);
 const ach=achievementSnapshot();
 const lang=languages.find(x=>x.code===selectedLanguage())||languages[0];
 const counts=listsReady?{learned:wordLists.learned.length,repeat:wordLists.repeat.length,hard:wordLists.hard.length}:{learned:s.mastered,repeat:s.repeat,hard:s.hard};
 const exTotal=s.exercisesRight+s.exercisesWrong, ansTotal=s.answersRight+s.answersWrong;
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 return `<div class="internal-page pf-page">
 <section class="pf-hero">
  <div class="pf-photo">
   ${avatarMarkup(me.id,104,'pf-ava')}
   <label class="pf-photo-btn" title="ფოტოს შეცვლა"><input id="profile-photo-input" type="file" accept="image/jpeg,image/png,image/webp" hidden><span aria-hidden="true">📷</span><span class="sr-only">ფოტოს შეცვლა</span></label>
  </div>
  <div class="pf-id">
   ${editing?`<form class="pf-edit" data-profile-form>
     <label>სახელი<input name="display_name" maxlength="40" required value="${safe(p.display_name||'')}" autocomplete="nickname"></label>
     <label>ჩემ შესახებ<textarea name="bio" maxlength="300" rows="3" placeholder="მაგ.: ვსწავლობ გერმანულს სამსახურისთვის">${safe(p.bio||'')}</textarea></label>
     <label class="pf-check"><input type="checkbox" name="show_on_leaderboard" ${p.show_on_leaderboard!==false?'checked':''}> ლიდერბორდზე გამოჩენა</label>
     <div class="pf-edit-actions"><button type="button" class="text-button" data-action="profile-edit-cancel">გაუქმება</button><button type="submit" class="gold-button">შენახვა</button></div>
    </form>`:`<h1>${safe(p.display_name||'მოსწავლე')}</h1>
   <p class="pf-bio">${p.bio?safe(p.bio):'<span class="pf-muted">დაწერე რამე შენ შესახებ</span>'}</p>
   <div class="pf-badges"><span class="lm-tag lm-tag-level">${safe(p.current_level||'A1')}</span><span class="lm-tag">${safe(lang.label)}</span><span class="lm-tag">⭐ დონე ${rank.level}</span><span class="lm-tag" data-profile-rank>${rankText}</span></div>
   <button type="button" class="text-button pf-edit-btn" data-action="profile-edit">✏️ რედაქტირება</button>`}
  </div>
  <div class="pf-xp"><div class="pf-xp-row"><b>${num(xp)} XP</b><small>შემდეგ დონემდე ${num(rank.to-xp)} XP</small></div><div class="lm-deck-bar"><i style="width:${rank.percent}%"></i></div></div>
 </section>

 <section class="pf-section">
  <h2>📊 შედეგები</h2>
  <div class="pf-stats">
   ${stat('assets/lessons.png',`${lessonsDone}<span>/${totalLessonCount}</span>`,'დასრულებული გაკვეთილი')}
   ${stat('assets/words.png',num(s.learned),'ნასწავლი სიტყვა')}
   ${stat('assets/games.png',`${num(s.exercisesRight)}<span class="bad"> / ${num(s.exercisesWrong)}</span>`,`სავარჯიშო: სწორი / შეცდომით${exTotal?` · ${pct(s.exercisesRight,exTotal)}%`:''}`)}
   ${stat('assets/quiz.png',`${num(s.answersRight)}<span class="bad"> / ${num(s.answersWrong)}</span>`,`გაკვეთილის კითხვა: სწორი / შეცდომა${ansTotal?` · ${pct(s.answersRight,ansTotal)}%`:''}`)}
   ${stat('assets/trophy.png',num(s.quizzes),'დასრულებული ქვიზი')}
   ${stat('assets/achievements/fire.png',num(streak),'დღე ზედიზედ')}
  </div>
  ${s.ready?'':'<p class="pf-muted">შედეგები სერვერიდან იტვირთება…</p>'}
 </section>

 <section class="pf-section">
  <h2>📚 ჩემი სიტყვები</h2>
  <div class="pf-lists">${Object.entries(LISTS).map(([k,v])=>`<button type="button" class="pf-list-btn ${v.cls} ${openList===k?'is-on':''}" data-action="profile-words" data-kind="${k}" aria-expanded="${openList===k}"><img src="${v.icon}" alt=""><b>${num(counts[k])}</b><span>${v.label}</span></button>`).join('')}</div>
  <div class="pf-wordlist" data-profile-wordlist ${openList?'':'hidden'}></div>
 </section>

 <section class="pf-section">
  <div class="pf-head"><h2>📈 პროგრესი</h2><button type="button" class="text-button" data-section="progress">დეტალურად →</button></div>
  <div class="pf-levels">${Object.keys(lessonTotals).map(l=>{const done=Number(s.lessons[l])||0,pc=levelProgress(l,s);return `<div class="pf-level"><span class="lm-tag lm-tag-level">${l}</span><div class="lm-deck-bar"><i style="width:${pc}%"></i></div><small>${done}/${lessonTotals[l]}</small></div>`}).join('')}</div>
 </section>

 <section class="pf-section">
  <div class="pf-head"><h2>🏅 მიღწევები <small>${ach.earned}/${ach.items.length}</small></h2><button type="button" class="text-button" data-section="trophy">ყველა →</button></div>
  <div class="pf-awards">${[...ach.items].sort((a,b)=>(b.unlocked-a.unlocked)||(b.percent-a.percent)).slice(0,8).map(it=>`<div class="pf-award ${it.unlocked?'is-earned':''}" title="${safe(it.desc)}"><img src="assets/achievements/${safe(it.awardIcon)}.png" alt=""><small>${safe(it.title)}</small><i style="--p:${it.percent}%"></i></div>`).join('')}</div>
 </section>
 </div>`;
}

function classify(rows,local){
 const byId=new Map(rows.map(r=>[r.word_id,{grade:Number.isInteger(r.last_grade)?r.last_grade:(r.learned?2:null),at:r.last_reviewed_at||''}]));
 for(const [id,v] of local){const cur=byId.get(id);if(!cur||String(v.at)>=String(cur.at))byId.set(id,v);}
 const out={learned:[],repeat:[],hard:[]};
 for(const [id,v] of byId){
  if(v.grade===0)out.hard.push(id);else if(v.grade===1)out.repeat.push(id);else if(v.grade>=2)out.learned.push(id);
 }
 return out;
}

export async function mountProfile(root,{toast=()=>{}}={}){
 if(!root.querySelector('.pf-page')||!remoteUser())return;
 const lang=selectedLanguage();
 syncProgress(lang).then(()=>{if(root.querySelector('.pf-page')&&!editing)refresh(root);}).catch(()=>{});
 fetchLeaderboard(lang,50).then(rows=>{
  const me=rows.find(r=>r.is_me);const el=root.querySelector('[data-profile-rank]');
  rankText=me?`🏆 #${me.rank} ლიდერბორდზე`:'🏆 ლიდერბორდი';if(el)el.textContent=rankText;
 }).catch(()=>{});
 const rows=await fetchWordProgress(lang).catch(()=>[]);
 wordLists=classify(rows,localWordGrades(lang));listsReady=true;
 if(root.querySelector('.pf-page')&&!editing){refresh(root);if(openList)showList(root,openList,toast);}
}

function refresh(root){
 const content=root.querySelector('#dashboard-content');
 const page=root.querySelector('.pf-page');if(!page)return;
 const y=scrollY;page.outerHTML=renderProfile();scrollTo(0,y);
}

async function showList(root,kind,toast){
 const box=root.querySelector('[data-profile-wordlist]');if(!box)return;
 const ids=wordLists[kind]||[];
 box.hidden=false;
 if(!ids.length){box.innerHTML=`<p class="pf-muted">ჯერ არცერთი სიტყვა არ არის. გაკვეთილის ბარათებზე „${LISTS[kind].label}“ მონიშნე.</p>`;return;}
 box.innerHTML='<p class="pf-muted">სიტყვები იტვირთება…</p>';
 const found=await findWords(ids,selectedLanguage());
 const words=ids.map(id=>found.get(id)).filter(Boolean);
 box.innerHTML=`<ol class="dict-list pf-dict">${words.map((w,i)=>`<li><button type="button" class="dict-row pf-word" data-action="profile-word" data-word="${safe(w.id)}"><span class="dict-num">${i+1}</span><b class="dict-term" lang="de">${safe(w.term)}</b><span class="dict-phon">${w.phoneticKa||w.phonetic?`[${safe(w.phoneticKa||w.phonetic)}]`:''}</span><span class="dict-tr">${safe(w.translation)}</span></button></li>`).join('')}</ol>`;
 box._words=new Map(words.map(w=>[w.id,w]));
}

export async function profileAction(root,action,d,{toast=()=>{}}={}){
 if(action==='profile-edit'){editing=true;refresh(root);root.querySelector('[data-profile-form] input')?.focus();return true;}
 if(action==='profile-edit-cancel'){editing=false;refresh(root);return true;}
 if(action==='profile-words'){
  openList=openList===d.kind?'':d.kind;
  for(const b of root.querySelectorAll('.pf-list-btn')){const on=b.dataset.kind===openList;b.classList.toggle('is-on',on);b.setAttribute('aria-expanded',String(on));}
  const box=root.querySelector('[data-profile-wordlist]');
  if(!openList){if(box)box.hidden=true;return true;}
  await showList(root,openList,toast);
  return true;
 }
 if(action==='profile-word'){
  const box=root.querySelector('[data-profile-wordlist]'),w=box?._words?.get(d.word);
  if(!w)return true;
  openWordPopup(w,{toast,onError:e=>toast(e.message||'სინქრონიზაცია ვერ მოხერხდა'),onGraded:(id,grade)=>{
   for(const k of Object.keys(wordLists))wordLists[k]=wordLists[k].filter(x=>x!==id);
   wordLists[grade===0?'hard':grade===1?'repeat':'learned'].unshift(id);
   const kind=openList;refresh(root);if(kind)showList(root,kind,toast);
  }});
  return true;
 }
 return false;
}

export async function profileSubmit(form,root,{toast=()=>{}}={}){
 const data=new FormData(form);
 const name=String(data.get('display_name')||'').trim();
 if(!name){toast('სახელი სავალდებულოა');return;}
 try{
  await saveProfile({display_name:name,bio:String(data.get('bio')||''),show_on_leaderboard:data.get('show_on_leaderboard')==='on'});
  forgetPerson(remoteUser()?.id);
  editing=false;refresh(root);toast('პროფილი შენახულია');
 }catch(e){toast('შენახვა ვერ მოხერხდა: '+e.message);}
}

export async function profilePhoto(input,root,{toast=()=>{}}={}){
 const file=input.files?.[0];if(!file)return;
 const label=input.closest('.pf-photo');label?.classList.add('is-busy');
 try{await uploadAvatar(file);forgetPerson(remoteUser()?.id);refresh(root);toast('ფოტო განახლდა');
  document.dispatchEvent(new CustomEvent('linguamaster-avatar-changed'));}
 catch(e){toast('ფოტო ვერ აიტვირთა: '+e.message);}
 finally{label?.classList.remove('is-busy');input.value='';}
}
