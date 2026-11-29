// V17.1: Derived, non-competitive XP. No client-side award writes.
import {progressXP,progressSnapshot,progressStreak} from './progress-sync.js';
import {remoteProfile} from './supabase.js';
export function xpRank(xp){
 const score=Math.max(0,Math.floor(Number(xp)||0));
 const level=Math.floor(Math.sqrt(score/100))+1;
 const from=100*(level-1)**2,to=100*level**2;
 return {level,xp:score,from,to,within:score-from,needed:to-from,percent:Math.max(0,Math.min(100,Math.round((score-from)/(to-from)*100)))};
}
let daily=null,owner='',language='de';
export function setDailyMetrics(account,lang,data){owner=account||'';language=lang;daily=data&&typeof data==='object'?data:null;}
export function clearDailyMetrics(){daily=null;owner='';language='de';}
export function gameSnapshot(userId,lang='de',snapshot=progressSnapshot()){
 const key=new Date().toISOString().slice(0,10);
 const active=daily&&owner===userId&&language===lang&&daily.date===key;
 const count=active?Number(daily.total)||0:Number(snapshot.days.find(x=>x.date===key)?.count)||0;
 const goal=Math.max(1,Math.min(100,Number(remoteProfile()?.daily_goal)||15));
 const missions=[
  {id:'start',name:'პირველი ნაბიჯი',description:'დღეს შეასრულე ერთი სასწავლო მოქმედება',current:count,target:1,known:true},
  {id:'focus',name:'ყოველდღიური რიტმი',description:'დღეს შეასრულე 5 მოქმედება',current:count,target:5,known:true},
  {id:'goal',name:'დღის მიზანი',description:`შეასრულე ${goal} სასწავლო მოქმედება`,current:count,target:goal,known:true},
  {id:'reviews',name:'სიტყვების გამეორება',description:'დღეს გაიმეორე 3 სიტყვა SRS-ით',current:active?Number(daily.reviews)||0:0,target:3,known:!!active},
  {id:'practice',name:'პრაქტიკოსი',description:'დღეს შეასრულე მინიმუმ ერთი სავარჯიშო ან ქვიზი',current:active?Number(daily.practices)||0:0,target:1,known:!!active},
  {id:'lesson',name:'ერთი გაკვეთილი',description:'დღეს დაასრულე ერთი გაკვეთილი',current:active?Number(daily.lessons)||0:0,target:1,known:!!active}
 ];
 for(const m of missions){m.completed=m.known&&m.current>=m.target;m.percent=m.known?Math.min(100,Math.round(m.current/m.target*100)):0;}
 return {rank:xpRank(progressXP(snapshot)),streak:progressStreak(snapshot.days),today:count,goal,missions,earned:missions.filter(x=>x.completed).length,hasDailyBreakdown:!!active};
}
