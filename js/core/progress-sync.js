// V14.1: read-only projection of authenticated Supabase progress.
// All important counts come from the RLS-protected SQL function, not sessionStorage.
import {fetchProgressSummary,remoteUser} from './supabase.js';
import {lessonCount,totalLessonCount} from '../data/curriculum-totals.js';
import {setDailyMetrics,clearDailyMetrics} from './gamification-v171.js';
import {fetchDailyGame} from './supabase.js';
import {learnerTimeZone,localDay,shiftDay} from './learner-time.js';

const empty = () => ({language:'de',learned:0,mastered:0,repeat:0,hard:0,favorites:0,lessons:{},exercises:0,exercisesRight:0,exercisesWrong:0,answersRight:0,answersWrong:0,quizzes:0,modes:{},modesRight:{},days:[],ready:false});
let snapshot=empty();
let ownerKey='';
let pending=null;

export function progressSnapshot(){return snapshot}
export function clearProgressSnapshot(){snapshot=empty();ownerKey='';pending=null;clearDailyMetrics()}
export {learnerTimeZone,localDay,shiftDay};
export function progressStreak(days=snapshot.days,today=localDay()){
 const set=new Set(days.filter(x=>x.count>0).map(x=>x.date));
 let day=today;
 if(!set.has(day))day=shiftDay(day,-1);
 let count=0;
 while(set.has(day)){count++;day=shiftDay(day,-1)}
 return count;
}
export function progressXP(s=snapshot){
 const lessonCount=Object.values(s.lessons).reduce((n,v)=>n+Number(v||0),0);
 // Informational XP formula only; client-reported events are not anti-cheat.
 return lessonCount*80+s.learned*15+s.exercises*10+s.quizzes*20;
}
export function levelProgress(level,s=snapshot){
 return Math.min(100,Math.round((Number(s.lessons[level])||0)/Math.max(1,lessonCount(level))*100));
}
export function overallProgress(s=snapshot){
 return Math.min(100,Math.round(Object.values(s.lessons).reduce((n,v)=>n+Number(v||0),0)/Math.max(1,totalLessonCount)*100));
}
export async function syncProgress(language='de',{force=false}={}){
 const user=remoteUser();
 if(!user){clearProgressSnapshot();return snapshot}
 const key=user.id+':'+language;
 if(!force&&ownerKey===key&&snapshot.ready)return snapshot;
 if(pending?.key===key)return pending.promise;
 const req=(async()=>{
  const [data,daily]=await Promise.all([fetchProgressSummary(language),fetchDailyGame(language).catch(()=>null)]);
  // Do not let a stale response overwrite another user's/language's snapshot.
  if(remoteUser()?.id!==user.id)return snapshot;
  const result={language,learned:Number(data?.learned)||0,favorites:Number(data?.favorites)||0,
   lessons:data?.lessons||{},exercises:Number(data?.exercises)||0,quizzes:Number(data?.quizzes)||0,
   modes:data?.modes||{},days:Array.isArray(data?.days)?data.days:[],ready:true,
   mastered:Number(data?.mastered)||0,repeat:Number(data?.repeat)||0,hard:Number(data?.hard)||0,
   exercisesRight:Number(data?.exercises_right)||0,exercisesWrong:Number(data?.exercises_wrong)||0,
   answersRight:Number(data?.answers_right)||0,answersWrong:Number(data?.answers_wrong)||0,modesRight:data?.modes_right||{}};
  if(ownerKey!==key && pending?.key!==key)return snapshot;
  snapshot=result;ownerKey=key;setDailyMetrics(user.id,language,daily);
  document.dispatchEvent(new CustomEvent('linguamaster-progress-updated',{detail:{language}}));
  return result;
 })();
 pending={key,promise:req};
 try{return await req}finally{if(pending?.promise===req)pending=null}
}
export function invalidateProgress(language){
 if(!remoteUser())return;
 // Refresh only on completed server writes. Network failure is observable.
 syncProgress(language,{force:true}).catch(e=>document.dispatchEvent(new CustomEvent('linguamaster-sync-error',{detail:e.message})));
}
