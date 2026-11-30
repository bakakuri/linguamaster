import {progressSnapshot,progressXP,progressStreak,levelProgress} from '../core/progress-sync.js';
import {lessonCount} from '../data/curriculum-totals.js';
import {remoteProfile} from '../core/supabase.js';
import {escapeHTML} from '../core/data.js';
import {gameSnapshot} from '../core/gamification-v171.js';
import {remoteUser} from '../core/supabase.js';

const awardIcon=name=>`<img src="assets/achievements/${name}.png" alt="" loading="lazy">`;
const awardFormatNumber=n=>Number(n||0).toLocaleString('en-US');
export function achievementSnapshot(){
 const remote=progressSnapshot();
 const learned=remote.learned,streak=progressStreak(remote.days),done=remote.exercises;
 const p=levelProgress(remoteProfile()?.current_level||'A1',remote);
 const lessonUnits=Object.values(remote.lessons).reduce((sum,n)=>sum+Number(n||0),0);
 const xp=progressXP(remote);
 const modes=remote.modes;
 const items=[
  {id:'first-lesson',awardIcon:'first-lesson',title:'პირველი გაკვეთილი',desc:'დაასრულე პირველი გაკვეთილი',current:lessonUnits,target:1},
  {id:'target',awardIcon:'practice-target',title:'10 ვარჯიში',desc:'შეასრულე ათი სავარჯიშო',current:done,target:10},
  {id:'streak',awardIcon:'daily-calendar',title:'7 დღის სერია',desc:'ისწავლე შვიდი დღე ზედიზედ',current:streak,target:7},
  {id:'reader',awardIcon:'lesson-master',title:'ლექსიკის ოსტატი',desc:'შეისწავლე 20 სიტყვა',current:learned,target:20},
  {id:'fitness',awardIcon:'gym-badge',title:'ვარჯიშების განძი',desc:'დაასრულე 5 ვარჯიში',current:done,target:5},
  {id:'listen',awardIcon:'listening-badge',title:'მოსმენის ჩემპიონი',desc:'შეასრულე 5 მოსმენის ვარჯიში',current:Number(modes.listening)||0,target:5},
  {id:'speak',awardIcon:'speaking-badge',title:'საუბრის ოსტატი',desc:'შეასრულე 5 საუბრის ვარჯიში',current:Number(modes.speaking)||0,target:5},
  {id:'grammar',awardIcon:'grammar-badge',title:'გრამატიკის ექსპერტი',desc:'შეასრულე 5 გრამატიკის ვარჯიში',current:Number(modes.grammar)||0,target:5},
  {id:'quiz',awardIcon:'practice-target',title:'ტესტის გამარჯვებული',desc:'დაასრულე 5 ქვიზი',current:remote.quizzes,target:5},
  {id:'words',awardIcon:'books',title:'50 ახალი სიტყვა',desc:'დაიმახსოვრე 50 სიტყვა',current:learned,target:50},
  {id:'a1',awardIcon:'level-a1',title:'A1 დონის დასრულება',desc:`დაასრულე A1 დონის ${lessonCount('A1')} გაკვეთილი`,current:Number(remote.lessons.A1)||0,target:lessonCount('A1')},
  {id:'pro',awardIcon:'medal',title:'პირველი მედალი',desc:'დაიმახსოვრე 5 სიტყვა',current:learned,target:5},
  {id:'accurate',awardIcon:'check',title:'50 სწორი პასუხი',desc:'უპასუხე სწორად 50 კითხვას სავარჯიშოებსა და გაკვეთილებში',current:(remote.exercisesRight||0)+(remote.answersRight||0),target:50},
  {id:'ten-lessons',awardIcon:'lesson-master',title:'10 გაკვეთილი',desc:'დაასრულე ათი გაკვეთილი',current:lessonUnits,target:10},
  {id:'mastered',awardIcon:'star',title:'100 ნასწავლი სიტყვა',desc:'მონიშნე 100 სიტყვა ნასწავლად',current:remote.mastered||0,target:100},
  {id:'month',awardIcon:'fire',title:'30 დღის სერია',desc:'ისწავლე 30 დღე ზედიზედ',current:streak,target:30}
 ];
 items.forEach(x=>{x.percent=Math.min(100,Math.round(x.current/x.target*100));x.unlocked=x.current>=x.target});
 return {p,lessonUnits,learned,streak,done,xp,items,earned:items.filter(x=>x.unlocked).length,ready:remote.ready};
}
function rewardCard(item){return `<button class="award-card ${item.unlocked?'is-earned':'is-pending'}" data-action="achievement-detail" data-award="${item.id}" type="button" aria-label="${escapeHTML(item.title)} — ${item.current}/${item.target}">
 ${awardIcon(item.awardIcon)}<strong>${escapeHTML(item.title)}</strong><small>${item.unlocked?'მიღებულია':`${Math.min(item.current,item.target)}/${item.target}`}</small>
 ${item.unlocked?'<span class="award-success" aria-hidden="true">✓</span>':''}
 </button>`;}
function collectionCard(item){return `<button class="award-collection-item" data-action="achievement-detail" data-award="${item.id}" type="button" aria-label="${escapeHTML(item.title)} — ${item.current}/${item.target}">
  ${awardIcon(item.awardIcon)}<strong>${escapeHTML(item.title)}</strong>
  <span class="award-progress-track" role="progressbar" aria-label="${escapeHTML(item.title)} პროგრესი" aria-valuemin="0" aria-valuemax="${item.target}" aria-valuenow="${Math.min(item.current,item.target)}"><i style="width:${item.percent}%"></i></span>
  <small>${Math.min(item.current,item.target)}/${item.target}</small>
 </button>`;}
export function renderAchievements(){
 const s=achievementSnapshot(),game=gameSnapshot(remoteUser()?.id),recent=[s.items[0],s.items[1],s.items[2]],level=remoteProfile()?.current_level||'A1',nextLevel={A1:'A2',A2:'B1',B1:'B2',B2:'C1',C1:'C2',C2:'C2'}[level];
 return `<section class="achievements-workspace" aria-label="მიღწევების პანელი">
 <div class="awards-section-heading">${awardIcon('medal')}<h2>მიღწევები</h2></div>
 <div class="award-summary-grid">
  <div class="award-summary"><div class="award-summary-awardIcon">${awardIcon('trophy')}</div><strong>${awardFormatNumber(s.earned)}</strong><span>მიღწევა</span></div>
  <div class="award-summary purple"><div class="award-summary-awardIcon">${awardIcon('star')}</div><strong>${awardFormatNumber(s.xp)}</strong><span>XP ქულა</span></div>
  <div class="award-summary warm"><div class="award-summary-awardIcon">${awardIcon('fire')}</div><strong>${awardFormatNumber(s.streak)} <small>დღე</small></strong><span>სწავლის სერია</span></div>
 </div>
 <section class="v171-level-panel" aria-label="XP დონე"><div><strong>⭐ მოთამაშის დონე ${game.rank.level}</strong><span>${game.rank.xp.toLocaleString('en-US')} XP · შემდეგ დონემდე ${game.rank.to-game.rank.xp} XP</span></div>
 <div class="v171-track" role="progressbar" aria-valuenow="${game.rank.percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${game.rank.percent}%"></i></div></section>
 <section class="v171-mission-panel" aria-label="დღიური მისიები"><div class="v171-section-title"><h3>🎯 დღიური მისიები</h3><span>${game.earned} / ${game.missions.length} შესრულებულია</span></div>
 <div class="v171-mission-grid">${game.missions.map(m=>`<article class="v171-mission ${m.completed?'done':''}"><b>${escapeHTML(m.name)} ${m.completed?'✓':''}</b><small>${escapeHTML(m.description)}</small><div class="v171-track"><i style="width:${m.percent}%"></i></div><span>${m.known?`${Math.min(m.current,m.target)} / ${m.target}`:'სერვერის მონაცემი ჯერ არ არის ხელმისაწვდომი'}</span></article>`).join('')}</div>
 <p class="v171-note">მისიები და XP ითვლება შენახული მოქმედებებიდან. მისიის შესრულება დამატებით XP-ს ავტომატურად არ გასცემს; ქულები არ არის ანტი-ჩით რეიტინგი.</p></section>
 <div class="award-level-strip">
  <div class="award-level-emblem">${awardIcon('level-a1')}</div>
  <div class="award-level-content"><strong>მიმდინარე დონე: ${level}</strong><div class="award-level-row"><span class="award-level-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.p}"><i style="width:${s.p}%"></i></span><b>${s.p}%</b></div><small>შემდეგი დონე: ${nextLevel}</small></div>
 </div>
 <div class="awards-section-heading awards-latest-heading">${awardIcon('medal')}<h2>გამორჩეული მიღწევები</h2><button type="button" class="awards-show-all" data-action="achievement-all">ყველას ნახვა <span aria-hidden="true">→</span></button></div>
 <div class="awards-recent-grid">${recent.map(rewardCard).join('')}</div>
 <div class="awards-section-heading">${awardIcon('trophy')}<h2>მიღწევების კოლექცია</h2></div>
 <div class="awards-collection-grid">${s.items.slice(3,9).map(collectionCard).join('')}</div>
 <div class="awards-more" hidden><h3>ყველა მიღწევა</h3><div class="awards-collection-grid">${s.items.slice(9).map(collectionCard).join('')}</div></div>
 <p class="awards-footnote">მიღწევები გამოთვლილია Supabase-ში შენახული პროგრესიდან. XP არის საჩვენებელი ქულა და არა კონკურენტული რეიტინგის დადასტურებული შედეგი. სერია ითვლება UTC დღეებით.</p>
 <div class="awards-modal" hidden role="dialog" aria-modal="true" aria-labelledby="award-detail-title">
  <button type="button" class="awards-modal-shade" data-action="achievement-close" aria-label="ფანჯრის დახურვა"></button>
  <div class="awards-modal-content"><button class="awards-modal-close" type="button" data-action="achievement-close" aria-label="დახურვა">×</button><div class="awards-modal-awardIcon"></div><h3 id="award-detail-title"></h3><p class="awards-modal-description"></p><div class="awards-modal-progress"></div></div>
 </div>
 </section>`;
}
export function achievementAction(action,id,root=document){
 const workspace=root.querySelector('.achievements-workspace');
 if(!workspace)return false;
 if(action==='achievement-all'){
  const more=workspace.querySelector('.awards-more'); const open=more.hidden;
  more.hidden=!open;
  const button=workspace.querySelector('.awards-show-all');
  button.innerHTML=open?'ნაკლების ნახვა <span aria-hidden="true">↑</span>':'ყველას ნახვა <span aria-hidden="true">→</span>';
  button.setAttribute('aria-expanded',String(open));
  return true;
 }
 if(action==='achievement-close'){
  workspace.querySelector('.awards-modal').hidden=true;
  workspace.querySelector('.awards-show-all')?.focus({preventScroll:true});
  return true;
 }
 if(action==='achievement-detail'){
  const item=achievementSnapshot().items.find(x=>x.id===id);if(!item)return false;
  const modal=workspace.querySelector('.awards-modal');
  modal.querySelector('.awards-modal-awardIcon').innerHTML=awardIcon(item.awardIcon);
  modal.querySelector('#award-detail-title').textContent=item.title;
  modal.querySelector('.awards-modal-description').textContent=item.desc;
  modal.querySelector('.awards-modal-progress').textContent=`${Math.min(item.current,item.target)} / ${item.target} ${item.unlocked?'· მიღებულია':'· ჯერ მისაღებია'}`;
  modal.hidden=false;
  modal.querySelector('.awards-modal-close').focus({preventScroll:true});
  return true;
 }
 return false;
}
