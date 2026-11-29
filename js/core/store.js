// V14: Supabase Auth is authoritative. Legacy IndexedDB demo accounts are
// untouched, but no longer grant access to authenticated routes.
import {initializeSupabase,remoteUser,remoteProfile,registerSupabase,loginSupabase,
 logoutSupabase,fetchLessonProgress,completeLessonRemote,saveProfile} from './supabase.js';
import {syncProgress,clearProgressSnapshot} from './progress-sync.js';
let targetLanguage='de';
let lessonProgress=0;
let completedByLevel=new Map();
export async function initStore(){
 await initializeSupabase();
 if(currentUser()){
  targetLanguage=remoteProfile()?.target_language||'de';
  await Promise.all([reloadProgress(),syncProgress(targetLanguage)]).catch(e=>console.warn('Progress sync:',e.message));
 }
 return currentUser();
}
export const registerUser=registerSupabase;
export const loginUser=async(email,password)=>{
 const value=await loginSupabase(email,password);
 targetLanguage=remoteProfile()?.target_language||'de';
 await Promise.all([reloadProgress(),syncProgress(targetLanguage)]).catch(e=>console.warn('Progress sync:',e.message));
 return value;
};
export function currentUser(){
 const u=remoteUser();if(!u)return null;
 return {id:u.id,name:u.user_metadata?.display_name||u.email?.split('@')[0]||'მოსწავლე',email:u.email};
}
export async function logout(){await logoutSupabase();lessonProgress=0;completedByLevel=new Map();targetLanguage='de';clearProgressSnapshot();}
export function selectedLanguage(){return targetLanguage}
export function setLanguage(code){
 if(!['de','en','es','fr','it'].includes(code))return;
 targetLanguage=code;
 lessonProgress=0;completedByLevel=new Map();clearProgressSnapshot();
 saveProfile({target_language:code}).catch(e=>console.warn('Language sync:',e.message));
 Promise.all([reloadProgress(),syncProgress(code,{force:true})]).catch(e=>console.warn('Progress sync:',e.message));
}
export function progress(){return lessonProgress}
export function completedLesson(number,level='A1'){return (completedByLevel.get(level)||new Set()).has(String(number))}
export function levelCompletedCount(level='A1'){return completedByLevel.get(level)?.size||0}
export function levelUnlocked(level){
 const levels=['A1','A2','B1','B2','C1','C2'];const index=levels.indexOf(level);
 return index===0||index>0&&levelCompletedCount(levels[index-1])>=20;
}
export async function reloadProgress(){
 if(!currentUser()){lessonProgress=0;completedByLevel=new Map();return 0}
 const lang=targetLanguage;
 const rows=await fetchLessonProgress(lang,'*');
 if(lang!==targetLanguage)return lessonProgress;
 const levels=new Map();
 for(const row of rows.filter(x=>x.progress_percent===100)){
  if(!levels.has(row.level))levels.set(row.level,new Set());
  levels.get(row.level).add(String(row.lesson_id));
 }
 completedByLevel=levels;
 lessonProgress=Math.min(100,Math.round(levelCompletedCount('A1')/20*100));
 return lessonProgress;
}
export async function markLessonComplete(level,lessonNumber){
 await completeLessonRemote(targetLanguage,level,lessonNumber);
 await reloadProgress();
 return lessonProgress;
}
