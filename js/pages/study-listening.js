import {logStudyEvent} from '../core/supabase.js';
import {h,icon,heading,card,studyLang,read,save,say,motionClass,normalize} from './study-shared.js';
import {practiceDeck,practiceLevel,listeningChoices} from '../data/practice-deck-v17.js';
import {matchesAnswer} from '../core/practice-engine-v17.js';
const base={index:0,plays:0,rate:1,mode:'listen',correct:0,attempts:0};
const section=()=>`listening-v17-${practiceLevel(studyLang())}`;
const get=()=>read(section(),base);
const list=()=>practiceDeck(studyLang(),'listening');
const safeIndex=(s,a)=>((Number(s.index)||0)%a.length+a.length)%a.length;
function workspace(){
 const s=get(),a=list(),idx=safeIndex(s,a),p=a[idx],hidden=s.mode==='dictate'||s.mode==='quiz';
 const modes=[['listen','თავისუფალი მოსმენა','headphones'],['dictate','კარნახი','notepad'],['quiz','აუდიო ტესტი','gamepad'],['dialog','დიალოგის პრაქტიკა','mic']];
 const rate=s.rate===.75?.75:1;
 return `${heading('მოსმენის ცენტრი','შენი არჩეული CEFR დონის რეალური წინადადებები','headphones',practiceLevel(studyLang())+' · '+studyLang().toUpperCase())}
 <div class="study-mini-stats"><div>${icon('headphones')}<b>${s.plays}</b><small>მოსმენა</small></div><div>${icon('target')}<b>${idx+1}/${a.length}</b><small>ფრაზა</small></div><div>${icon('correct')}<b>${s.correct||0}/${s.attempts||0}</b><small>სწორი პასუხი</small></div></div>
 ${card(`<div class="study-card-title"><h3>${hidden?'მოუსმინე და უპასუხე':'მოისმინე და გაიმეორე'}</h3><span>${idx+1} / ${a.length}</span></div>
  <div class="listen-player"><strong>${hidden?'🔊 მოსმენის დავალება':h(p.text)}</strong><p>${hidden?'სწორი წინადადება შემოწმების შემდეგ გამოჩნდება':h(p.translation)}</p>
  <button class="listen-main-play" type="button" data-action="study-listen-play" aria-label="მოსმენა">▶</button></div>
  <div class="listen-controls"><button type="button" data-action="study-listen-rate" data-rate="0.75" class="${rate===.75?'chosen':''}">0.75× ნელა</button><button type="button" data-action="study-listen-rate" data-rate="1" class="${rate===1?'chosen':''}">1×</button><button type="button" data-action="study-listen-next">შემდეგი ›</button></div>
  <p class="study-action-status" role="status" aria-live="polite">დაკვრისთვის გამოიყენება ბრაუზერის TTS ხმა.</p>`,'listen-work')}
 <h3 class="study-section-title">მოსმენის რეჟიმები</h3><div class="study-tiles v170-listen-modes">${modes.map(([mode,name,ico])=>`<button type="button" class="study-tile ${s.mode===mode?'selected':''}" data-action="study-listen-mode" data-mode="${mode}">${icon(ico)}<span><b>${name}</b></span></button>`).join('')}</div>
 ${s.mode==='dictate'?card(`<label for="listen-dictation">დაწერე ზუსტად ის, რაც მოისმინე</label><input type="text" id="listen-dictation" autocomplete="off" lang="${studyLang()}" placeholder="მოსმენილი წინადადება"><button class="study-primary" type="button" data-action="study-listen-check">შეამოწმე</button><p class="study-action-status" role="status" aria-live="polite"></p>`,'study-practice'):''}
 ${s.mode==='quiz'?card(`<p>რას ნიშნავს მოსმენილი წინადადება?</p><div class="study-choice-row">${listeningChoices(a,idx).map(value=>`<button type="button" data-action="study-listen-quiz" data-value="${h(value)}">${h(value)}</button>`).join('')}</div><p class="study-action-status" role="status" aria-live="polite"></p>`,'study-practice'):''}
 ${s.mode==='dialog'?card(`<p>მოისმინე და ხმამაღლა გაიმეორე.</p><b>${h(p.text)}</b><p>${h(p.translation)}</p><button type="button" class="study-primary" data-action="study-listen-play">დიალოგის ფრაზის დაკვრა</button>`,'study-practice'):''}
 ${card(`<b>🎯 დღის მოსმენის მიზანი</b><div class="study-meter"><i style="width:${Math.min(100,Math.round(s.plays/8*100))}%"></i></div><small>${Math.min(8,s.plays)} / 8 დაკვრა · სტატისტიკა სესიაში ინახება</small>`,'listen-goal')}
 <p class="study-note">აუდიო სინთეზირებულია მოწყობილობაზე ან ბრაუზერის TTS სერვისში. ხარისხი დამოკიდებულია დაყენებულ ხმებზე. ხმის ფაილი LinguaOS-ის სერვერზე არ იტვირთება.</p>`;
}
export function renderListening(){return `<div class="study-pane study-listening ${motionClass()}">${workspace()}</div>`}
export function listeningAction(action,d,root){
 const pane=root.querySelector('.study-listening');if(!pane)return false;
 const s=get(),a=list(),idx=safeIndex(s,a),p=a[idx];
 if(action==='study-listen-play'){
  const msg=pane.querySelector('.listen-work .study-action-status');
  if(say(p.text,{rate:s.rate,onStart:()=>pane.isConnected&&pane.classList.add('is-speaking'),onEnd:()=>pane.isConnected&&pane.classList.remove('is-speaking')})){
   s.plays=(s.plays||0)+1;save(section(),s);
   if(msg)msg.textContent='დაკვრა მიმდინარეობს · '+(s.rate===.75?'ნელი':'ჩვეულებრივი')+' ტემპი';
   const progress=pane.querySelector('.listen-goal i');if(progress)progress.style.width=Math.min(100,s.plays/8*100)+'%';
  }else if(msg)msg.textContent='ამ ბრაუზერში TTS მიუწვდომელია';
  return true;
 }
 if(action==='study-listen-check'||action==='study-listen-quiz'){
  if((action==='study-listen-check'&&s.mode!=='dictate')||(action==='study-listen-quiz'&&s.mode!=='quiz'))return true;
  const value=action==='study-listen-check'?pane.querySelector('#listen-dictation')?.value||'':d.value||'';
  if(!String(value).trim())return true;
  const correct=action==='study-listen-check'?matchesAnswer(value,p.text):normalize(value)===normalize(p.translation);
  const status=pane.querySelector('.study-practice .study-action-status');
  if(status)status.textContent=(correct?'✅ სწორია!':'❌ სცადე კიდევ ერთხელ.')+' ნიმუში: '+p.text+' — '+p.translation;
  if(s.lastRecorded!==`${s.mode}:${p.id}`){
   s.attempts=(s.attempts||0)+1;if(correct)s.correct=(s.correct||0)+1;
   s.lastRecorded=`${s.mode}:${p.id}`;save(section(),s);
   logStudyEvent('exercise_completed',studyLang(),correct?100:0,{mode:'listening',source:s.mode,level:practiceLevel(studyLang()),word_id:p.id}).catch(()=>{});
  }
  return true;
 }
 if(action==='study-listen-next'){s.index=(idx+1)%a.length;s.lastRecorded='';}
 else if(action==='study-listen-rate'){s.rate=Number(d.rate)===.75?.75:1;}
 else if(action==='study-listen-mode'&&['listen','dictate','quiz','dialog'].includes(d.mode)){s.mode=d.mode;s.lastRecorded='';}
 else return false;
 save(section(),s);pane.innerHTML=workspace();
 return true;
}
