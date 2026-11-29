// LinguaMaster V14 — first-party REST integration with Supabase Auth / PostgREST.
// No frameworks, build step or localStorage; the public publishable key is safe
// to ship. RLS policies are the actual server-side authorization boundary.
export const SUPABASE_URL='https://ezqyjcfngcpfeikzdqcu.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY='sb_publishable_2ey5iQiT-bSGJyyvVt6n4w_-qzUblBb';
const DB='linguamaster-auth-v14';
let session=null;
let user=null;
let profile=null;
let authInit=false;
let refreshPromise=null;
const validLanguages=new Set(['de','en','es','fr','it']);

const idb=()=>new Promise((resolve,reject)=>{
 const req=indexedDB.open(DB,1);
 req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('auth'))req.result.createObjectStore('auth')};
 req.onsuccess=()=>resolve(req.result);
 req.onerror=()=>reject(req.error);
});
async function authCache(value,remove=false){
 try{
  const db=await idb();
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('auth',remove||value!==undefined?'readwrite':'readonly');
   const req=remove?tx.objectStore('auth').delete('session'):
    value!==undefined?tx.objectStore('auth').put(value,'session'):tx.objectStore('auth').get('session');
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   tx.oncomplete=()=>db.close();tx.onerror=()=>{db.close();reject(tx.error)};
  });
 }catch{return null}
}
function normalizeSession(payload){
 const value=payload?.session||payload;
 if(!value?.access_token||!value?.refresh_token)return null;
 return {access_token:value.access_token,refresh_token:value.refresh_token,
  expires_at:value.expires_at||Math.floor(Date.now()/1000)+Number(value.expires_in||3600),
  user:value.user||session?.user||null};
}
async function request(path,{method='GET',body,token,headers={}}={}){
 const auth=token||null;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(SUPABASE_URL+path,{
   method,signal:controller.signal,
   headers:{apikey:SUPABASE_PUBLISHABLE_KEY,...(auth?{Authorization:'Bearer '+auth}:{}),
    ...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},
   ...(body!==undefined?{body:JSON.stringify(body)}:{})
  });
  const text=await response.text();
  let data=null;
  try{data=text?JSON.parse(text):null}catch{data=text}
  if(!response.ok){
   const message=data?.msg||data?.message||data?.error_description||data?.error||`Supabase შეცდომა (${response.status})`;
   throw new Error(typeof message==='string'?message:'Supabase მოთხოვნა ვერ შესრულდა');
  }
  return data;
 }catch(error){if(error?.name==='AbortError')throw Error('სერვერთან კავშირი ამოიწურა. სცადე მოგვიანებით.');throw error}
 finally{clearTimeout(timeout)}
}
async function persistSession(next){session=normalizeSession(next);await authCache(session,session===null);user=session?.user||null;}
async function refreshSession(){
 if(refreshPromise)return refreshPromise;
 if(!session?.refresh_token)throw Error('სესია ამოიწურა. შედი ხელახლა.');
 refreshPromise=(async()=>{
  const data=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}});
  await persistSession(data);
  return session.access_token;
 })();
 try{return await refreshPromise}finally{refreshPromise=null}
}
async function accessToken(){
 if(!session?.access_token)throw Error('ანგარიშში შესვლა აუცილებელია');
 if((session.expires_at||0)*1000<Date.now()+30000)await refreshSession();
 return session.access_token;
}
async function query(table,{method='GET',filter='',body,prefer}={}){
 const token=await accessToken();
 const headers=prefer?{Prefer:prefer}:{};
 try{return await request('/rest/v1/'+table+filter,{method,body,token,headers})}
 catch(e){
  // JWT has expired unexpectedly. Refresh and retry once.
  if(/JWT expired|invalid jwt|token is expired/i.test(e.message)){
   await refreshSession();return request('/rest/v1/'+table+filter,{method,body,token:session.access_token,headers});
  }
  throw e;
 }
}
async function verifyUser(){
 const result=await request('/auth/v1/user',{token:await accessToken()});
 user=result;
 if(session)session.user=result;
 await authCache(session);
 return result;
}
function callbackTokens(){
 const hash=location.hash.slice(1);
 if(!hash.startsWith('access_token='))return null;
 const p=new URLSearchParams(hash);
 if(!p.get('access_token')||!p.get('refresh_token'))return null;
 return {tokens:{access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_in:Number(p.get('expires_in')||3600)},type:p.get('type')};
}
export async function initializeSupabase(){
 if(authInit)return {user,profile};
 authInit=true;
 try{
  const callback=callbackTokens();
  if(callback){
   await persistSession(callback.tokens);
   const route=callback.type==='recovery'?'reset':'dashboard/home';
   history.replaceState(null,'',location.pathname+location.search+'#'+route);
   if(callback.type==='recovery')sessionStorage.setItem('linguamaster-password-recovery','1');
  }else{
   const cached=await authCache();if(cached)session=normalizeSession(cached);
  }
  if(session){await verifyUser();await loadProfile();}
 }catch(e){
  console.warn('Supabase session restore:',e?.message);
  await persistSession(null);user=null;profile=null;
 }
 return {user,profile};
}
export function remoteUser(){return user}
export function remoteProfile(){return profile}
export function isRecoveryMode(){return sessionStorage.getItem('linguamaster-password-recovery')==='1'&&!!user}
export async function registerSupabase(name,email,password){
 const target=location.origin+location.pathname;
 const redirect=encodeURIComponent(target);
 const data=await request('/auth/v1/signup?redirect_to='+redirect,{method:'POST',body:{email:email.trim().toLowerCase(),password,data:{display_name:name.trim()}}});
 // Supabase returns no session when email confirmation is required.
 return {needsConfirmation:!data?.access_token&&!data?.session?.access_token};
}
export async function loginSupabase(email,password){
 const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:email.trim().toLowerCase(),password}});
 await persistSession(data);
 await verifyUser();
 await loadProfile();
 return user;
}
export async function sendRecoveryEmail(email){
 const redirect=encodeURIComponent(location.origin+location.pathname);
 await request('/auth/v1/recover?redirect_to='+redirect,{method:'POST',body:{email:email.trim().toLowerCase()}});
}
export async function finishPasswordRecovery(password){
 if(!isRecoveryMode())throw Error('პაროლის აღდგენის დადასტურებული ბმული აუცილებელია');
 await request('/auth/v1/user',{method:'PUT',body:{password},token:await accessToken()});
 sessionStorage.removeItem('linguamaster-password-recovery');
 await logoutSupabase();
}
export async function logoutSupabase(){
 if(session?.access_token)try{await request('/auth/v1/logout',{method:'POST',token:await accessToken()})}catch(e){console.warn('Remote sign-out:',e.message)}
 await persistSession(null);user=null;profile=null;
}
export async function loadProfile(){
 if(!user)return null;
 const rows=await query('lm_profiles',{filter:'?select=*&user_id=eq.'+encodeURIComponent(user.id)});
 if(rows?.length){profile=rows[0];return profile}
 const initial={user_id:user.id,display_name:String(user.user_metadata?.display_name||user.email?.split('@')[0]||'მოსწავლე').slice(0,120),target_language:'de',current_level:'A1',daily_goal:15};
 const added=await query('lm_profiles',{method:'POST',body:initial,prefer:'return=representation'});
 profile=added?.[0]||initial;
 return profile;
}
export async function saveProfile(changes){
 if(!user)return;
 const allowed={};
 if(validLanguages.has(changes.target_language))allowed.target_language=changes.target_language;
 if(['A1','A2','B1','B2','C1','C2'].includes(changes.current_level))allowed.current_level=changes.current_level;
 if(Number.isInteger(changes.daily_goal)&&changes.daily_goal>=1&&changes.daily_goal<=100)allowed.daily_goal=changes.daily_goal;
 if(!Object.keys(allowed).length)return;
 const result=await query('lm_profiles',{method:'PATCH',filter:'?user_id=eq.'+encodeURIComponent(user.id),body:{...allowed,updated_at:new Date().toISOString()},prefer:'return=representation'});
 profile=result?.[0]||{...profile,...allowed};return profile;
}
export async function fetchWordProgress(language){
 if(!user||!validLanguages.has(language))return [];
 return await query('lm_word_progress',{filter:`?select=word_id,learned,favorite,review_count&user_id=eq.${encodeURIComponent(user.id)}&language=eq.${language}`})||[];
}
export async function saveWordProgress(language,wordId,{learned,favorite,review_count}={}){
 if(!user||!validLanguages.has(language)||!wordId)return;
 const old=await query('lm_word_progress',{filter:`?select=learned,favorite,review_count&user_id=eq.${encodeURIComponent(user.id)}&language=eq.${language}&word_id=eq.${encodeURIComponent(wordId)}`});
 const prior=old?.[0]||{learned:false,favorite:false,review_count:0};
 const row={user_id:user.id,language,word_id:String(wordId),learned:learned===undefined?prior.learned:!!learned,
  favorite:favorite===undefined?prior.favorite:!!favorite,
  review_count:review_count===undefined?prior.review_count:review_count,
  updated_at:new Date().toISOString()};
 await query('lm_word_progress',{method:'POST',filter:'?on_conflict=user_id,language,word_id',body:row,prefer:'resolution=merge-duplicates,return=minimal'});
 const {invalidateProgress}=await import('./progress-sync.js');invalidateProgress(language)
}
export async function fetchProgressSummary(language='de'){
 if(!user||!validLanguages.has(language))return null;
 return query('rpc/lm_progress_summary',{method:'POST',body:{p_language:language}});
}
export async function fetchLessonProgress(language='de',level='A1'){
 if(!user)return [];
 return await query('lm_lesson_progress',{filter:`?select=level,lesson_id,progress_percent,completed_at&user_id=eq.${encodeURIComponent(user.id)}&language=eq.${language}${level==='*'?'':'&level=eq.'+encodeURIComponent(level)}`})||[];
}
export async function completeLessonRemote(language,level,lessonNumber){
 if(!user)return;
 const id=String(lessonNumber);
 const before=await query('lm_lesson_progress',{filter:`?select=progress_percent&user_id=eq.${encodeURIComponent(user.id)}&language=eq.${language}&level=eq.${level}&lesson_id=eq.${encodeURIComponent(id)}`});
 await query('lm_lesson_progress',{method:'POST',filter:'?on_conflict=user_id,language,level,lesson_id',body:{user_id:user.id,language,level,lesson_id:id,progress_percent:100,completed_at:new Date().toISOString(),updated_at:new Date().toISOString()},prefer:'resolution=merge-duplicates,return=minimal'});
 if(before?.[0]?.progress_percent!==100)await logStudyEvent('lesson_completed',language,100,{level,lesson_id:id}).catch(console.warn);
 return fetchLessonProgress(language,level);
}
export async function logStudyEvent(event_type,language,score=null,details={}){
 if(!user||!validLanguages.has(language))return;
 const result=await query('lm_study_events',{method:'POST',body:{user_id:user.id,language,event_type,score,details},prefer:'return=minimal'});
 const {invalidateProgress}=await import('./progress-sync.js');invalidateProgress(language);
 return result;
}
export async function apiHealthcheck(){return request('/auth/v1/health')}
