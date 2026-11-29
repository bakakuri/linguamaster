import {logStudyEvent} from '../core/supabase.js';
import {h,icon,heading,card,studyLang,read,save,say,motionClass} from './study-shared.js';
import {phrases} from './study-content.js';
const base={index:0,plays:0,rate:1,mode:'listen'};
const get=()=>read('listening',base);
const list=()=>phrases[studyLang()]||phrases.de;
const bars=[18,33,26,42,23,36,29,46,20,31,44,27,39,25,46,32,20,37,27,41];
function workspace(){
 const s=get(),a=list(),p=a[s.index%a.length];
 const waveform=bars.map((n,i)=>`<i style="--wave-h:${n}px;--wave-delay:${i*45}ms"></i>`).join('');
 const modes=[['listen','სიტყვების მოსმენა','სწორი პასუხი','headphones','yellow'],['dictate','კარნახი','მოისმინე და დაწერე','notepad','violet'],['dialog','დიალოგები','მოისმინე საუბარი','mic','cyan'],['quiz','აუდიო ტესტი','მინი გამოწვევა','gamepad','pink']];
 return `${heading('მოსმენის ცენტრი','სიტყვები, დიალოგები და კარნახი','headphones','A1 · '+studyLang().toUpperCase())}
 <div class="study-mini-stats"><div>${icon('headphones')}<b>${s.plays}</b><small>მოსმენა</small></div><div>${icon('target')}<b>${s.index+1}/${a.length}</b><small>ფრაზა</small></div><div>${icon('correct')}<b>${Math.min(100,Math.round(s.plays/a.length*100))}%</b><small>მიზანი</small></div></div>
 ${card(`<div class="study-card-title"><h3>მოისმინე და გაიმეორე</h3><span>${String(s.index+1).padStart(2,'0')} / ${String(a.length).padStart(2,'0')}</span></div>
 <div class="listen-player"><strong>${h(p[0])}</strong><p>${h(p[1])}</p><button class="listen-main-play" data-action="study-listen-play" type="button" aria-label="ფრაზის დაკვრა">▶</button><div class="listen-wave" aria-hidden="true">${waveform}</div></div>
 <div class="listen-controls"><button data-action="study-listen-rate" data-rate="0.75" class="${s.rate===.75?'chosen':''}">0.75×</button><button data-action="study-listen-rate" data-rate="1" class="${s.rate===1?'chosen':''}">1× ნორმა</button><button data-action="study-listen-play">გამეორება</button><button data-action="study-listen-next" aria-label="შემდეგი ფრაზა">➜</button></div><p class="study-action-status" role="status"></p>`, 'listen-work')}
 <h3 class="study-section-title">აირჩიე ვარჯიშის ტიპი</h3><div class="study-tiles">${modes.map(([id,title,desc,ico,color])=>`<button type="button" data-action="study-listen-mode" data-mode="${id}" class="study-tile ${color} ${s.mode===id?'selected':''}">${icon(ico)}<span><b>${title}</b><small>${desc}</small></span><span class="tile-chevron">›</span></button>`).join('')}</div>
 ${s.mode==='dictate'?card(`<label for="listen-dictation">მოისმინე ფრაზა და ჩაწერე მოსმენილი ტექსტი</label><input type="text" id="listen-dictation" placeholder="შეიყვანე ფრაზა"><button class="study-primary" data-action="study-listen-check">შემოწმება</button><p class="study-action-status" role="status"></p>`,'study-practice'):''}
 ${s.mode==='quiz'?card(`<p>რას ნიშნავს მოსმენილი ფრაზა?</p><div class="study-choice-row">${[p[1],'ნახვამდის!','მადლობა!'].map(x=>`<button data-action="study-listen-quiz" data-value="${h(x)}">${h(x)}</button>`).join('')}</div><p class="study-action-status" role="status"></p>`,'study-practice'):''}
 ${s.mode==='dialog'?card(`<p>დიალოგისათვის მოისმინე ფრაზა და გაიმეორე ხმამაღლა.</p><p><b>${h(p[0])}</b> — ${h(p[1])}</p>`,'study-practice'):''}
 ${card(`<b>დღის მოსმენის მიზანი</b><div class="study-meter"><i style="width:${Math.min(100,Math.round(s.plays/8*100))}%"></i></div><small>${Math.min(s.plays,8)} / 8 მოსმენა · სინთეზირებული ხმა (თუ ბრაუზერი მხარს უჭერს)</small>`,'listen-goal')}`;
}
export function renderListening(){return `<div class="study-pane study-listening ${motionClass()}">${workspace()}</div>`}
export function listeningAction(action,d,root){
 const pane=root.querySelector('.study-listening');if(!pane)return false;
 const s=get();
 if(action==='study-listen-play'){
  const p=list()[s.index%list().length];
  const status=pane.querySelector('.listen-work .study-action-status');
  if(!say(p[0],{rate:s.rate,onStart:()=>pane.classList.add('is-speaking'),onEnd:()=>pane.classList.remove('is-speaking')})){
   if(status)status.textContent='ამ ბრაუზერში ხმოვანი სინთეზი არ არის ხელმისაწვდომი.';
   return true;
  }
  s.plays++;save('listening',s);
  const goal=pane.querySelector('.listen-goal .study-meter i');if(goal)goal.style.width=Math.min(100,s.plays/8*100)+'%';
  if(status)status.textContent='დაკვრაშია: '+p[0];return true;
 }
 if(action==='study-listen-next'){s.index=(s.index+1)%list().length;}
 else if(action==='study-listen-rate'){s.rate=Number(d.rate)===.75?.75:1;}
 else if(action==='study-listen-mode'){s.mode=d.mode;}
 else if(action==='study-listen-check'){
  const input=pane.querySelector('#listen-dictation')?.value||'',value=list()[s.index%list().length][0];
  const correct=input.trim().toLocaleLowerCase().replace(/[.!?¡¿]/g,'')===value.toLocaleLowerCase().replace(/[.!?¡¿]/g,'');
  pane.querySelector('.study-practice .study-action-status').textContent=correct?'სწორია! ✓':`სწორი ფრაზა: ${value}`;
  if(correct&&s.lastRecorded!==`dictate:${s.index}`){s.lastRecorded=`dictate:${s.index}`;save('listening',s);logStudyEvent('exercise_completed',studyLang(),100,{mode:'listening',source:'dictation'}).catch(console.warn)}
  return true;
 }else if(action==='study-listen-quiz'){
  const correct=d.value===list()[s.index%list().length][1];
  pane.querySelector('.study-practice .study-action-status').textContent=correct?'სწორია! ✓':'სცადე კიდევ ერთხელ';
  if(correct&&s.lastRecorded!==`quiz:${s.index}`){s.lastRecorded=`quiz:${s.index}`;save('listening',s);logStudyEvent('exercise_completed',studyLang(),100,{mode:'listening',source:'audio-quiz'}).catch(console.warn)}
  return true;
 }else return false;
 save('listening',s);pane.innerHTML=workspace();
 if(action==='study-listen-next'&&read('settings',{autoAudio:true}).autoAudio){const phrase=list()[s.index%list().length][0];if(say(phrase,{rate:s.rate})){s.plays++;save('listening',s);pane.querySelector('.listen-work .study-action-status').textContent='დაკვრაშია: '+phrase;}}
 return true;
}
