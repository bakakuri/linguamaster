// V14.1: Supabase-driven progress dashboard. No generated or random sample history.
import {achievementSnapshot} from './achievements.js';
import {progressSnapshot,overallProgress,levelProgress,progressStreak,localDay,shiftDay} from '../core/progress-sync.js';
import {totalLessonCount} from '../data/curriculum-totals.js';
import {attemptHistory} from '../core/learning-mistakes.js';
import {selectedLanguage} from '../core/store.js';
import {gameSnapshot} from '../core/gamification-v171.js';
import {remoteUser} from '../core/supabase.js';

const pgIcon=name=>`<img src="assets/achievements/${name}.png" alt="" loading="lazy">`;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pgModes=[['vocabulary','ლექსიკა','#b74de9'],['grammar','გრამატიკა','#ff527d'],['listening','მოსმენა','#36baf6'],['speaking','საუბარი','#2cccb4'],['writing','კითხვა/წერა','#ffaa36'],['games','თამაშები','#ffe24b']];
const levels=[['A1','#44cb53'],['A2','#ffce2f'],['B1','#65aaff'],['B2','#b9a3f1'],['C1','#e6b4ec'],['C2','#ecc2e6']];
const week=['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'];
let lastRange='30';
const dayKey=date=>date.toISOString().slice(0,10);
function dataByDay(){return new Map(progressSnapshot().days.map(x=>[x.date,Number(x.count)||0]))}
function trailingDates(n){const today=localDay();return Array.from({length:n},(_,i)=>shiftDay(today,-(n-1-i)))}
function periodCounts(n){const map=dataByDay();return trailingDates(n).map(date=>({date,count:map.get(date)||0}))}
function summary(){
 const remote=progressSnapshot(),s=achievementSnapshot();
 const total=remote.exercises+remote.quizzes;
 const counts=pgModes.map(([key,label,color])=>({key,label,color,count:Number(remote.modes[key])||0}));
 const counted=counts.reduce((sum,item)=>sum+item.count,0);
 let sum=0;counts.forEach((item,i)=>{item.pct=counted?(i===counts.length-1?Math.max(0,100-sum):Math.round(item.count/counted*100)):0;sum+=item.pct});
 return {overall:overallProgress(remote),learned:remote.learned,done:total,streak:progressStreak(remote.days),awards:s.earned,counts,counted,ready:remote.ready};
}
function statsCard(image,value,label){return `<div class="pg-stat-card">${pgIcon(image)}<span><strong>${escape(value)}</strong><small>${escape(label)}</small></span></div>`}
function levelRow(level,color,percent){return `<div class="pg-level-row"><span class="pg-cefr">${level}</span><div class="pg-level-track" role="progressbar" aria-label="${level} დონის პროგრესი" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><i style="--pg-width:${percent}%;background:${color}"></i></div><b>${percent}%</b></div>`}
function activityChart(s){
 let cursor=0;
 const segments=s.counts.map(c=>{const from=cursor;cursor+=c.pct;return `${c.color} ${from}% ${cursor}%`}).join(',');
 return `<div class="pg-activity-flex"><div class="pg-donut" style="--pg-chart:${s.counted?segments:'#e8e1db 0% 100%'}" role="img" aria-label="რეალური სავარჯიშოების ტიპების განაწილება"><div class="pg-donut-center"><b>${s.counted}</b><span>ვარჯიში</span></div></div><div class="pg-chart-legend">${s.counts.map(c=>`<div><i style="background:${c.color}"></i><span>${c.label}</span><strong>${c.pct}%</strong></div>`).join('')}</div></div>`;
}
function weeklyBars(){
 const daily=periodCounts(7),max=Math.max(1,...daily.map(d=>d.count));
 return `<div class="pg-week-bars" role="img" aria-label="ბოლო შვიდი დღის რეალური აქტივობა">${daily.map((d,i)=>`<div class="pg-week-day"><div class="pg-week-track"><div class="pg-week-fill" style="--pg-bar:${Math.round(d.count/max*100)}%"></div></div><small>${week[(new Date(d.date+'T12:00:00Z').getUTCDay()+6)%7]}</small><strong>${d.count}</strong></div>`).join('')}</div>`;
}
function mistakeAnalytics(){
 const attempts=selectedLanguage()==='de'?attemptHistory('de'):[];
 const total=attempts.length,wrong=attempts.filter(x=>!x.is_correct),correct=total-wrong.length;
 const accuracy=total?Math.round(correct/total*100):0;
 const byLevel=['A1','A2','B1','B2','C1','C2'].map(level=>{
  const rows=attempts.filter(x=>x.level===level),wins=rows.filter(x=>x.is_correct).length;
  return {level,total:rows.length,accuracy:rows.length?Math.round(wins/rows.length*100):0};
 });
 const byKind=['vocabulary','grammar'].map(kind=>{
  const rows=attempts.filter(x=>x.item_kind===kind);
  return {kind,label:kind==='vocabulary'?'ლექსიკა':'გრამატიკა',count:rows.length,wrong:rows.filter(x=>!x.is_correct).length};
 });
 const recent=wrong.slice(0,30);
 return `<section class="pg-panel v171-accuracy" aria-label="სასწავლო მცდელობების ანალიტიკა">
  <h2>🎯 პასუხების სიზუსტე და შეცდომების ისტორია</h2>
  <div class="v171-summary-stats"><strong>${accuracy}% <small>სიზუსტე</small></strong><strong>${total} <small>სულ შეფასებული პასუხი</small></strong><strong>${wrong.length} <small>არასწორი</small></strong></div>
  <p class="v171-note">დათვლილია მხოლოდ სერვერში შენახული/სინქრონიზაციის რიგში მყოფი გაკვეთილის ლექსიკისა და გრამატიკის მცდელობები, არა ყველა ქვიზი. აქტივობა ანგარიშის მიხედვით იზოლირებულია.</p>
  <div class="v171-accuracy-bars">${byLevel.map(row=>`<div class="v171-accuracy-row"><span>${row.level}</span><div class="v171-track" role="progressbar" aria-label="${row.level} სიზუსტე" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${row.accuracy}"><i style="width:${row.accuracy}%"></i></div><strong>${row.total?row.accuracy+'%':'—'}</strong><small>${row.total} პასუხი</small></div>`).join('')}</div>
  <div class="v171-error-types">${byKind.map(x=>`<span>${x.label}: <strong>${x.wrong}</strong> შეცდომა / ${x.count} პასუხი</span>`).join('')}</div>
  <details><summary>ბოლო ${recent.length} შეცდომის ნახვა</summary>${recent.length?`<div class="v171-error-history">${recent.map(x=>`<div><b>${escape(x.level)} · ${escape(x.item_kind==='grammar'?'გრამატიკა':'ლექსიკა')}</b><span>${escape(x.item_key)}</span><small>${escape(String(x.occurred_at).slice(0,16).replace('T',' '))} UTC</small></div>`).join('')}</div>`:'<p>შეცდომების ისტორია ჯერ არ არის.</p>'}</details>
 </section>`;
}
function accRow(label,right,wrong){
 const t=right+wrong,p=t?Math.round(right/t*100):0;
 return `<div class="pg-acc"><div class="pg-acc-top"><span>${label}</span><b>${t?p+'%':'—'}</b></div><div class="pg-acc-bar"><i style="width:${p}%"></i></div><small><span class="ok">✓ ${right}</span> · <span class="bad">✕ ${wrong}</span></small></div>`;
}
export function renderProgress(){
 const s=summary(),p=s.overall,r=lastRange,remote=progressSnapshot(),game=gameSnapshot(remoteUser()?.id,selectedLanguage());
 return `<section class="progress-dashboard" aria-label="რეალური სწავლის პროგრესის პანელი">
 <section class="pg-panel pg-overview" aria-labelledby="pg-overview-heading">
  <div class="pg-panel-header"><h2 id="pg-overview-heading">${pgIcon('chart')} შენი პროგრესი</h2><label class="pg-select-wrap"><span class="sr-only">დროის პერიოდი</span><span aria-hidden="true">▦</span><select id="pg-period" aria-label="პროგრესის პერიოდი"><option value="7" ${r==='7'?'selected':''}>ბოლო 7 დღე</option><option value="30" ${r==='30'?'selected':''}>ბოლო 30 დღე</option><option value="90" ${r==='90'?'selected':''}>ბოლო 90 დღე</option></select></label></div>
  <div class="pg-overview-body"><div class="pg-ring-shell" aria-label="საერთო პროგრესი ${p}%" role="img"><div class="pg-ring" style="--pg-overall:${p}"><div class="pg-ring-inner"><strong>${p}%</strong><span>საერთო პროგრესი</span><b aria-hidden="true">↗</b></div></div></div><div class="pg-stat-grid">
  ${statsCard('books',s.learned,'ნასწავლი სიტყვა')}
  ${statsCard('check',s.done,'დავალება და ქვიზი')}
  ${statsCard('fire',s.streak+' დღე','სწავლის სერია')}
  ${statsCard('trophy',s.awards,'მიღწევა')}
  </div></div>
 </section>
 <section class="pg-panel pg-accuracy" aria-labelledby="pg-acc-heading"><h2 id="pg-acc-heading">${pgIcon('practice-target')} სწორი და შეცდომა</h2>
  <div class="pg-acc-grid">
   ${accRow('სავარჯიშოები',remote.exercisesRight,remote.exercisesWrong)}
   ${accRow('გაკვეთილის კითხვები',remote.answersRight,remote.answersWrong)}
  </div>
  <div class="pg-words3"><div class="ok"><b>${remote.mastered}</b><small>ნასწავლი სიტყვა</small></div><div class="mid"><b>${remote.repeat}</b><small>გასამეორებელი</small></div><div class="bad"><b>${remote.hard}</b><small>რთული</small></div></div>
 </section>
 <section class="pg-panel pg-trend-panel" aria-labelledby="pg-trend-heading"><h2 id="pg-trend-heading">${pgIcon('chart')} პროგრესის დინამიკა</h2><div class="pg-trend-area"><canvas id="pg-trend-canvas" role="img" aria-label="აქტივობის დაგროვება შერჩეულ პერიოდში"></canvas><div class="pg-trend-tooltip" aria-hidden="true">0%</div></div><p class="pg-demolabel" id="pg-trend-description">შერჩეული პერიოდის რეალური სასწავლო აქტივობა, არა CEFR დონის შეფასება.</p></section>
 <div class="pg-dual-grid"><section class="pg-panel pg-levels" aria-labelledby="pg-levels-heading"><h2 id="pg-levels-heading">${pgIcon('practice-target')} დონეების პროგრესი</h2>${levels.map(([level,color])=>levelRow(level,color,levelProgress(level,remote))).join('')}<small class="pg-mini-note">პროგრესი გამოითვლება ყველა რეალური გაკვეთილიდან (სულ ${totalLessonCount}).</small></section>
 <section class="pg-panel pg-activity" aria-labelledby="pg-activity-heading"><h2 id="pg-activity-heading">${pgIcon('gym-badge')} სავარჯიშოების აქტივობა</h2>${activityChart(s)}<small class="pg-mini-note">განაწილება დათვლილია შენს ანგარიშში შენახული დასრულებული ვარჯიშებიდან.</small></section></div>
 <section class="pg-panel v171-progress-xp"><h2>⭐ XP და ყოველდღიური მისია</h2><div class="v171-xp-inline"><strong>დონე ${game.rank.level}</strong><span>${game.rank.xp} XP · შემდეგ დონემდე ${game.rank.to-game.rank.xp} XP</span></div><div class="v171-track"><i style="width:${game.rank.percent}%"></i></div><p>${game.earned}/${game.missions.length} მისია შესრულებულია დღეს · 🔥 ${game.streak} დღე</p><button class="text-button" type="button" data-section="trophy">მისიების ნახვა →</button></section>
 ${mistakeAnalytics()}
 <section class="pg-panel pg-week" aria-labelledby="pg-week-heading"><h2 id="pg-week-heading">${pgIcon('daily-calendar')} კვირის სტატისტიკა <small>(რეალური)</small></h2><div id="pg-week-bars">${weeklyBars()}</div><p class="pg-demolabel">სვეტებზე ნაჩვენებია თითო დღეში დაფიქსირებული მოქმედებების რაოდენობა.</p></section>
 ${!s.ready?'<p class="pg-demolabel" role="status">პროგრესი იტვირთება…</p>':''}
 </section>`;
}
function trendData(range){
 const count=Number(range)||30,days=periodCounts(count),total=days.reduce((a,v)=>a+v.count,0);
 const points=[];const groups=count===7?7:count===30?6:9;
 let cumulative=0;
 for(let i=0;i<groups;i++){
  const from=Math.floor(i*count/groups),to=Math.floor((i+1)*count/groups);
  cumulative+=days.slice(from,to).reduce((n,x)=>n+x.count,0);
  points.push({value:total?Math.round(cumulative/total*100):0,label:days[Math.min(count-1,to-1)].date.slice(5),count:cumulative});
 }
 return {points,total};
}
function drawTrend(canvas,range){
 if(!canvas||!canvas.isConnected)return;
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const dpr=Math.min(2,devicePixelRatio||1),w=rect.width,h=rect.height;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.scale(dpr,dpr);
 const left=w<340?27:36,right=18,top=15,bottom=31,pw=w-left-right,ph=h-top-bottom;
 ctx.font=`${w<340?10:11}px system-ui,sans-serif`;ctx.textAlign='right';ctx.textBaseline='middle';
 for(let v=0;v<=100;v+=20){const y=top+ph*(1-v/100);ctx.strokeStyle='#e7e2e8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.fillStyle='#665365';ctx.fillText(v+'%',left-5,y)}
 const {points,total}=trendData(range);const pts=points.map((p,i)=>({x:left+i/(points.length-1)*pw,y:top+ph*(1-p.value/100)}));
 ctx.beginPath();ctx.moveTo(pts[0].x,top+ph);pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.lineTo(pts.at(-1).x,top+ph);ctx.closePath();const gr=ctx.createLinearGradient(0,top,0,top+ph);gr.addColorStop(0,'rgba(156,49,237,.37)');gr.addColorStop(1,'rgba(192,149,250,.05)');ctx.fillStyle=gr;ctx.fill();
 ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(pt.x,pt.y):ctx.moveTo(pt.x,pt.y));ctx.lineWidth=3.6;ctx.strokeStyle='#8d19e8';ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='top';points.forEach((p,i)=>{const v=pts[i];ctx.beginPath();ctx.arc(v.x,v.y,4.4,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#941ae8';ctx.stroke();ctx.fillStyle='#5d4663';ctx.font='9px system-ui,sans-serif';ctx.fillText(p.label,v.x,top+ph+9)});
 const tip=canvas.parentElement.querySelector('.pg-trend-tooltip');if(tip){tip.textContent=total+' მოქმედება';tip.style.top=Math.max(0,pts.at(-1).y-36)+'px';tip.style.right=Math.max(0,right-10)+'px'}
}
function renderPlots(root){const dashboard=root.querySelector('.progress-dashboard');if(!dashboard)return;drawTrend(dashboard.querySelector('#pg-trend-canvas'),dashboard.querySelector('#pg-period')?.value||lastRange)}
export function initProgressDashboard(root=document){if(root.querySelector('.progress-dashboard'))requestAnimationFrame(()=>renderPlots(root))}
export function changeProgressRange(value,root=document){if(!['7','30','90'].includes(value))return;lastRange=value;initProgressDashboard(root)}
window.addEventListener('resize',()=>initProgressDashboard(document),{passive:true});

// Remote summary arrives asynchronously after initial page mount. Repaint only the active panel.
function updateVisibleProgress(){
 const container=document.querySelector('#dashboard-content');
 if(container?.dataset.section!=='progress')return;
 container.innerHTML=renderProgress();initProgressDashboard(container);
}
document.addEventListener('linguamaster-learning-mistake',updateVisibleProgress);
