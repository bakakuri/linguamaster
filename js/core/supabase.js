// LinguaMaster V14 — first-party REST integration with Supabase Auth / PostgREST.
// No frameworks, build step or localStorage; the public publishable key is safe
// to ship. RLS policies are the actual server-side authorization boundary.
import {enqueue,pending,flush,conflicts,removeConflict,writeSnapshot,readSnapshot,refreshOutboxStatus} from './offline-outbox.js';
import {scheduleSrs} from './srs.js';
export const SUPABASE_URL='https://ezqyjcfngcpfeikzdqcu.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY='sb_publishable_gzugaeifjx3KWqJbtccWhw_MOyicjhV';
const DB='linguamaster-auth-v14';
let session=null;
let user=null;
let profile=null;
let authInit=false;
let refreshPromise=null;
// The server revision is used for optimistic concurrency, never the phone's wall-clock.
const favoriteRevisions=new Map();
const favoriteKey=(language,wordId)=>`${user?.id||''}:${language}:${wordId}`;
const validLanguages=new Set(['de','en','es','fr','it']);
const connectionFailure=e=>/failed to fetch|network|networkerror|load failed|fetch failed|კავშირი ამოიწურა|offline|timeout|timed out|refused/i.test(String(e?.message||e));
function uuid(){return crypto.randomUUID()}
function post(table,body,conflict,ignore=false){return {method:'POST',table,filter:conflict?'?on_conflict='+conflict:'',body,
 prefer:conflict?`resolution=${ignore?'ignore':'merge'}-duplicates,return=minimal`:'return=minimal'};}
function eventMutation(type,language,score,details){return post('lm_study_events',{id:uuid(),user_id:user.id,language,event_type:type,score,details},'id',true);}
// V14.4: Each user action is a single authenticated, atomic SQL RPC.
function rpc(name,body){return {method:'POST',table:'rpc/'+name,body,prefer:''};}
function reviewMutation(language,wordId,grade,at,operationId=uuid()){
 return rpc('lm_apply_word_review',{p_operation_id:operationId,p_language:language,
  p_word_id:String(wordId),p_grade:Number(grade),p_reviewed_at:at||new Date().toISOString()});
}
function favoriteMutation(language,wordId,value,revision=0,operationId=uuid()){
 return rpc('lm_set_word_favorite_v2',{p_operation_id:operationId,p_language:language,
  p_word_id:String(wordId),p_favorite:!!value,p_expected_revision:Number(revision)||0});
}
// Old clients used timestamps. Unsent V14.3–V14.5 favorite changes must be
// reviewed rather than overwriting a newer update from another device.
function obsoleteFavoriteMutation(language,wordId,value,at,operationId=uuid()){
 return rpc('lm_set_word_favorite',{p_operation_id:operationId,p_language:language,
  p_word_id:String(wordId),p_favorite:!!value,p_client_at:at||new Date().toISOString()});
}
function conflictError(message,remote={}){const e=Error(message);e.code='LM_CONFLICT';e.remote=remote;return e;}
function lessonMutation(language,level,id,operationId=uuid()){
 return rpc('lm_complete_lesson_once',{p_operation_id:operationId,p_language:language,
  p_level:level,p_lesson_id:String(id)});
}
// V14.3 outbox records remain valid after a ZIP upgrade. Convert their legacy
// upserts to atomic RPCs before replaying; never overwrite server SRS state.
async function legacyId(owner,seq){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(owner+':legacy:'+seq)));
 bytes[6]=(bytes[6]&15)|0x50;bytes[8]=(bytes[8]&63)|0x80;
 const hex=Array.from(bytes.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20,32)].join('-');
}
async function safeLegacyMutations(op,owner){
 const row=op.body||{};
 if(op.method!=='POST')return null;
 if(op.table==='lm_study_events'&&['word_reviewed','lesson_completed'].includes(row.event_type))return [];
 if(op.table==='lm_word_reviews')return [reviewMutation(row.language,row.word_id,row.grade,row.reviewed_at||op.created_at,row.id)];
 if(op.table==='lm_lesson_progress')return [lessonMutation(row.language,row.level,row.lesson_id,await legacyId(owner,op.seq))];
 if(op.table!=='lm_word_progress')return null;
 const ops=[];
 if(row.last_grade!==undefined&&row.last_grade!==null){
  const old=await pending(owner);
  const following=old.find(item=>item.seq>op.seq&&item.table==='lm_word_reviews'
   &&item.body?.word_id===row.word_id&&item.body?.language===row.language);
  ops.push(reviewMutation(row.language,row.word_id,row.last_grade,
   row.last_reviewed_at||op.created_at,following?.body?.id||await legacyId(owner,op.seq)));
 }else if(row.learned!==undefined){
  ops.push(reviewMutation(row.language,row.word_id,row.learned?2:0,op.created_at,await legacyId(owner,op.seq)));
 }
 if(row.favorite!==undefined)ops.push(obsoleteFavoriteMutation(row.language,row.word_id,row.favorite,
  row.updated_at||op.created_at,await legacyId(owner,'fav:'+op.seq)));
 return ops;
}

async function queueWrites(items){
 if(!user?.id)throw Error('ანგარიშში შესვლა აუცილებელია');
 const owner=user.id;
 await enqueue(owner,items);
 // Background flush is deliberately best-effort: a failed network request must not
 // discard a successfully committed local write.
 if(navigator.onLine!==false)flushOutbox().catch(e=>console.warn('Queued sync:',e.message));
 return {queued:true};
}
export async function flushOutbox(){
 if(!user?.id||navigator.onLine===false)return 0;
 const owner=user.id;
 const touched=new Set();
 const count=await flush(owner,async op=>{
  // Do not replay a previous user's outbox with the current user's credentials.
  if(user?.id!==owner||op.owner!==owner)throw Error('Wrong account for queued operation');
  const migrated=await safeLegacyMutations(op,owner);
  for(const item of migrated??[op]){
   if(item.table==='rpc/lm_set_word_favorite'){
    const lang=item.body?.p_language,id=item.body?.p_word_id;
    const rows=await query('lm_word_progress',{filter:
     `?select=favorite,favorite_revision&language=eq.${lang}&word_id=eq.${encodeURIComponent(id)}&limit=1`});
    throw conflictError('ძველი ვერსიის რჩეულის ცვლილებას დადასტურება სჭირდება',
     {favorite:!!rows?.[0]?.favorite,revision:Number(rows?.[0]?.favorite_revision)||0});
   }
   const answer=await query(item.table,
    {method:item.method,filter:item.filter,body:item.body,prefer:item.prefer});
   if(item.table==='rpc/lm_set_word_favorite_v2'){
    const lang=item.body.p_language,id=item.body.p_word_id;
    if(answer?.status==='conflict'){
     favoriteRevisions.set(favoriteKey(lang,id),Number(answer.revision)||0);
     throw conflictError('სიტყვა სხვა მოწყობილობაზე შეიცვალა',answer);
    }
    if(!['applied','already_applied'].includes(answer?.status))throw Error('რჩეულების სინქრონიზაციის გაურკვეველი პასუხი');
    favoriteRevisions.set(favoriteKey(lang,id),Number(answer.revision)||0);
   }
  }
  const lang=op.body?.p_language||op.body?.language;
  if(lang)touched.add(lang);
 });
 if(count&&user?.id===owner){
  const {invalidateProgress}=await import('./progress-sync.js');
  for(const language of touched)invalidateProgress(language);
 }
 return count;
}
export function updateOutboxStatus(){refreshOutboxStatus(user?.id)}
export async function pendingOperations(){return user?.id?pending(user.id):[]}
export async function favoriteConflicts(){return user?.id?conflicts(user.id):[]}
export async function resolveFavoriteConflict(seq,useLocal){
 if(!user?.id)throw Error('ანგარიშში შესვლა აუცილებელია');
 const owner=user.id;
 const issue=(await conflicts(owner)).find(x=>x.seq===Number(seq));
 if(!issue)throw Error('კონფლიქტი აღარ არსებობს. განაახლე სია.');
 const body=issue.body||{},language=body.p_language||body.language;
 const wordId=body.p_word_id||body.word_id;
 if(!validLanguages.has(language)||!wordId)throw Error('ძველი ჩანაწერი შემოწმებას საჭიროებს');
 if(useLocal){
  const rows=await query('lm_word_progress',{filter:
   `?select=favorite,favorite_revision&language=eq.${language}&word_id=eq.${encodeURIComponent(wordId)}&limit=1`});
  const revision=Number(rows?.[0]?.favorite_revision)||0;
  const value=body.p_favorite??body.favorite;
  if(typeof value!=='boolean')throw Error('რჩეულის მდგომარეობა უცნობია');
  // Durable enqueue first; deleting the conflict afterwards is safe to retry.
  await enqueue(owner,[favoriteMutation(language,wordId,value,revision)]);
 }
 await removeConflict(owner,seq);
 updateOutboxStatus();
 if(useLocal&&navigator.onLine!==false)flushOutbox().catch(()=>{});
 document.dispatchEvent(new CustomEvent('linguamaster-resume-refresh'));
 return {resolved:true,usedLocal:!!useLocal};
}
function refreshAfterResume(){
 if(!user?.id)return;
 flushOutbox().then(()=>document.dispatchEvent(new CustomEvent('linguamaster-resume-refresh')))
  .catch(error=>console.warn('Background sync retry:',error.message));
}
window.addEventListener('online',refreshAfterResume);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshAfterResume()});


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
  if(session?.user&&connectionFailure(e)){
   user=session.user;
   profile=await readSnapshot(user.id,'profile').catch(()=>null);
  }else{await persistSession(null);user=null;profile=null}
 }
 if(user){updateOutboxStatus();flushOutbox().catch(()=>{})}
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
 updateOutboxStatus();flushOutbox().catch(()=>{});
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
 if(rows?.length){profile=rows[0];await writeSnapshot(user.id,'profile',profile).catch(()=>{});return profile}
 const initial={user_id:user.id,display_name:String(user.user_metadata?.display_name||user.email?.split('@')[0]||'მოსწავლე').slice(0,120),target_language:'de',current_level:'A1',daily_goal:15};
 const added=await query('lm_profiles',{method:'POST',body:initial,prefer:'return=representation'});
 profile=added?.[0]||initial;
 await writeSnapshot(user.id,'profile',profile).catch(()=>{});
 return profile;
}
export async function saveProfile(changes){
 if(!user)return;
 const allowed={};
 if(validLanguages.has(changes.target_language))allowed.target_language=changes.target_language;
 if(['A1','A2','B1','B2','C1','C2'].includes(changes.current_level))allowed.current_level=changes.current_level;
 if(Number.isInteger(changes.daily_goal)&&changes.daily_goal>=1&&changes.daily_goal<=100)allowed.daily_goal=changes.daily_goal;
 if(!Object.keys(allowed).length)return;
 const updated={...profile,...allowed,user_id:user.id,updated_at:new Date().toISOString()};
 await writeSnapshot(user.id,'profile',updated);
 await queueWrites([{table:'lm_profiles',method:'PATCH',filter:'?user_id=eq.'+encodeURIComponent(user.id),body:{...allowed,updated_at:updated.updated_at}}]);
 profile=updated;return profile;
}
export async function fetchWordProgress(language){
 if(!user||!validLanguages.has(language))return [];
 const owner=user.id;let all=[];
 try{
  for(let page=0;page<12;page++){
   const rows=await query('lm_word_progress',{filter:`?select=word_id,learned,favorite,favorite_revision,review_count,repetitions,ease_factor,interval_days,due_at,last_reviewed_at,lapses,last_grade&user_id=eq.${encodeURIComponent(owner)}&language=eq.${language}&limit=1000&offset=${page*1000}&order=word_id.asc`})||[];
   all.push(...rows);if(rows.length<1000)break;
  }
  await writeSnapshot(owner,'words:'+language,all).catch(()=>{});
 }catch(e){
  if(!connectionFailure(e))throw e;
  all=await readSnapshot(owner,'words:'+language)||[];
 }
 const map=new Map(all.map(row=>[row.word_id,{...row}]));
 for(const row of all)favoriteRevisions.set(favoriteKey(language,row.word_id),Number(row.favorite_revision)||0);
 for(const item of await pending(owner)){
  const body=item.body||{};
  const lang=body.p_language||body.language;
  if(lang!==language)continue;
  const id=body.p_word_id||body.word_id;
  if(!id)continue;
  const previous={learned:false,favorite:false,review_count:0,...(map.get(id)||{})};
  if(['rpc/lm_set_word_favorite','rpc/lm_set_word_favorite_v2'].includes(item.table))map.set(id,{...previous,favorite:!!body.p_favorite});
  else if(item.table==='rpc/lm_apply_word_review'){
   const at=Date.parse(body.p_reviewed_at);
   map.set(id,{...previous,...scheduleSrs(previous,Number(body.p_grade),Number.isFinite(at)?at:Date.now())});
  }else if(item.table==='lm_word_progress')map.set(id,{...previous,...body});
  else if(item.table==='lm_word_reviews'){
   const at=Date.parse(body.reviewed_at||item.created_at);
   map.set(id,{...previous,...scheduleSrs(previous,Number(body.grade),Number.isFinite(at)?at:Date.now())});
  }
 }
 return [...map.values()];
}
export async function saveWordProgress(language,wordId,{learned,favorite}={}){
 if(!user||!validLanguages.has(language)||!wordId)throw Error('სიტყვის შენახვას ავტორიზაცია სჭირდება');
 const ops=[];
 if(learned!==undefined)ops.push(reviewMutation(language,wordId,learned?2:0));
 if(favorite!==undefined)ops.push(favoriteMutation(language,wordId,favorite,favoriteRevisions.get(favoriteKey(language,wordId))||0));
 if(!ops.length)return {queued:false};
 return queueWrites(ops);
}
export async function saveSrsReview(language,wordId,metrics){
 if(!user||!validLanguages.has(language)||!wordId)throw Error('SRS-ს ავტორიზაცია სჭირდება');
 const grade=Number(metrics?.last_grade);
 if(![0,1,2,3].includes(grade))throw Error('გამეორების შეფასება არასწორია');
 const op=reviewMutation(language,wordId,grade,metrics.last_reviewed_at);
 await queueWrites([op]);
 return metrics;
}
export async function fetchProgressSummary(language='de'){
 if(!user||!validLanguages.has(language))return null;
 try{
  const data=await query('rpc/lm_progress_summary',{method:'POST',body:{p_language:language}});
  await writeSnapshot(user.id,'summary:'+language,data).catch(()=>{});
  return data;
 }catch(e){if(connectionFailure(e))return await readSnapshot(user.id,'summary:'+language)||null;throw e}
}
export async function fetchLessonProgress(language='de',level='A1'){
 if(!user)return [];
 const owner=user.id;
 let rows=[];
 try{
  rows=await query('lm_lesson_progress',{filter:`?select=level,lesson_id,progress_percent,completed_at&user_id=eq.${encodeURIComponent(owner)}&language=eq.${language}${level==='*'?'':'&level=eq.'+encodeURIComponent(level)}`})||[];
  await writeSnapshot(owner,'lessons:'+language+':'+level,rows).catch(()=>{});
 }catch(e){if(!connectionFailure(e))throw e;rows=await readSnapshot(owner,'lessons:'+language+':'+level)||[]}
 const map=new Map(rows.map(row=>[row.level+':'+row.lesson_id,{...row}]));
 for(const op of await pending(owner)){
  if(!['lm_lesson_progress','rpc/lm_complete_lesson_once'].includes(op.table))continue;
  const body=op.body||{},lang=body.p_language||body.language;
  if(lang!==language)continue;
  const lv=body.p_level||body.level,id=body.p_lesson_id||body.lesson_id;
  if(level!=='*'&&lv!==level)continue;
  const row={...body,level:lv,lesson_id:id,progress_percent:100,completed_at:body.completed_at||op.created_at};
  map.set(lv+':'+id,{...map.get(lv+':'+id),...row});
 }
 return [...map.values()];
}
export async function completeLessonRemote(language,level,lessonNumber){
 if(!user)throw Error('ანგარიშში შესვლა აუცილებელია');
 const id=String(lessonNumber),when=new Date().toISOString();
 await queueWrites([lessonMutation(language,level,id)]);
 return {user_id:user.id,language,level,lesson_id:id,progress_percent:100,completed_at:when};
}
export async function logStudyEvent(event_type,language,score=null,details={}){
 if(!user||!validLanguages.has(language))return;
 return queueWrites([eventMutation(event_type,language,score,details)]);
}
export async function fetchDeviceDiagnostics(){
 if(!user)throw Error('ანგარიშში შესვლა აუცილებელია');
 return query('rpc/lm_device_diagnostics',{method:'POST',body:{}});
}
export async function apiHealthcheck(){return request('/auth/v1/health')}

// V14.9: attempt history is private RLS data. Mutations are queued by the
// existing durable IndexedDB outbox and replayed idempotently by their UUID.
export async function fetchLessonAttempts(language='de'){
 if(!user||!validLanguages.has(language))return [];
 const owner=user.id;let all=[];
 try{
  for(let page=0;page<4;page++){
   const result=await query('lm_lesson_attempts',{filter:`?select=id,user_id,language,level,lesson_id,item_kind,item_key,is_correct,occurred_at&user_id=eq.${encodeURIComponent(owner)}&language=eq.${language}&order=occurred_at.desc&limit=1000&offset=${page*1000}`})||[];
   all.push(...result);if(result.length<1000)break;
  }
  await writeSnapshot(owner,'attempts:'+language,all).catch(()=>{});
 }catch(error){
  if(!connectionFailure(error))throw error;
  all=await readSnapshot(owner,'attempts:'+language)||[];
 }
 const map=new Map(all.map(row=>[row.id,row]));
 for(const op of await pending(owner)){
  if(op.table!=='lm_lesson_attempts'||op.body?.language!==language)continue;
  map.set(op.body.id,op.body);
 }
 return [...map.values()].sort((a,b)=>String(b.occurred_at).localeCompare(String(a.occurred_at)));
}
export async function saveLessonAttempt(row){
 if(!user?.id||row.user_id!==user.id)throw Error('სასწავლო მცდელობა სხვა ანგარიშს არ ეკუთვნის');
 if(row.language!=='de'||!['A1','A2','B1','B2','C1','C2'].includes(row.level)||
 !['vocabulary','grammar'].includes(row.item_kind))throw Error('სასწავლო მცდელობა არასწორია');
 return queueWrites([post('lm_lesson_attempts',row,'id',true)]);
}
