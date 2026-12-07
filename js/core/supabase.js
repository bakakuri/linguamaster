// LinguaMaster V14 — first-party REST integration with Supabase Auth / PostgREST.
// No frameworks, build step or localStorage; the public publishable key is safe
// to ship. RLS policies are the actual server-side authorization boundary.
import {enqueue,pending,flush,conflicts,commitConflictDecision,writeSnapshot,readSnapshot,refreshOutboxStatus,
 failedOperations as parkedFailures,retryFailed,discardFailed,clearSnapshots} from './offline-outbox.js';
import {scheduleSrs} from './srs.js';
import {learnerTimeZone} from './learner-time.js';
// V19.1: project URL and publishable key live ONLY in js/config.js.
// Keep that file when a new release ZIP is copied over the repository.
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
export {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY};
const DB='linguamaster-auth-v14';
let session=null;
let user=null;
let profile=null;
let authInit=false;
let refreshPromise=null;
let authGeneration=0;
let authTransition=false;
// Cross-tab coordination sends ONLY state notifications, never access or refresh tokens.
const sessionChannel=(typeof window!=='undefined'&&typeof window.BroadcastChannel==='function')
 ?new window.BroadcastChannel('linguamaster-auth-v156'):null;
const signalSession=type=>sessionChannel?.postMessage({type});
const withBrowserLock=(name,job)=>navigator.locks?.request
 ?navigator.locks.request('linguamaster:'+name,job):job();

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
 const count=await withBrowserLock('outbox:'+owner,()=>flush(owner,async op=>{
  // Do not replay a previous user's outbox with the current user's credentials.
  if(user?.id!==owner||op.owner!==owner)throw Error('Wrong account for queued operation');
  const migrated=await safeLegacyMutations(op,owner);
  if(user?.id!==owner)throw Error('Account changed during sync');
  for(const item of migrated??[op]){
   if(user?.id!==owner)throw Error('Account changed during sync');
   if(item.table==='rpc/lm_set_word_favorite'){
    const lang=item.body?.p_language,id=item.body?.p_word_id;
    const rows=await query('lm_word_progress',{filter:
     `?select=favorite,favorite_revision&language=eq.${lang}&word_id=eq.${encodeURIComponent(id)}&limit=1`});
    throw conflictError('ძველი ვერსიის რჩეულის ცვლილებას დადასტურება სჭირდება',
     {favorite:!!rows?.[0]?.favorite,revision:Number(rows?.[0]?.favorite_revision)||0});
   }
   if(user?.id!==owner)throw Error('Account changed before sync request');
   const answer=await query(item.table,
    {method:item.method,filter:item.filter,body:item.body,prefer:item.prefer});
   if(user?.id!==owner)throw Error('Account changed after sync response');
   if(item.table==='rpc/lm_set_word_favorite_v2'){
    const lang=item.body.p_language,id=item.body.p_word_id;
    if(answer?.status==='conflict'){
     favoriteRevisions.set(favoriteKey(lang,id),Number(answer.revision)||0);
     throw conflictError('სიტყვა სხვა მოწყობილობაზე შეიცვალა',answer);
    }
    if(!['applied','already_applied'].includes(answer?.status))throw Error('რჩეულების სინქრონიზაციის გაურკვეველი პასუხი');
    // Never lower the local counter: later taps may already be queued with higher revisions.
    const k=favoriteKey(lang,id);
    favoriteRevisions.set(k,Math.max(favoriteRevisions.get(k)||0,Number(answer.revision)||0));
   }
  }
  if(user?.id!==owner)throw Error('Account changed after sync request');
  const lang=op.body?.p_language||op.body?.language;
  if(lang)touched.add(lang);
 }));
 if(count&&user?.id===owner){
  const {invalidateProgress}=await import('./progress-sync.js');
  for(const language of touched)invalidateProgress(language);
 }
 return count;
}
export function updateOutboxStatus(){refreshOutboxStatus(user?.id)}
export async function pendingOperations(){return user?.id?pending(user.id):[]}
export async function favoriteConflicts(){return user?.id?conflicts(user.id):[]}
// V19.1: writes the server rejected permanently (4xx). They no longer block the queue.
export async function failedOperations(){return user?.id?parkedFailures(user.id):[]}
export async function retryFailedOperation(seq){
 if(!user?.id)throw Error('ანგარიშში შესვლა აუცილებელია');
 await retryFailed(user.id,seq);
 if(navigator.onLine!==false)await flushOutbox().catch(()=>{});
 return {queued:true};
}
export async function discardFailedOperation(seq){
 if(!user?.id)throw Error('ანგარიშში შესვლა აუცილებელია');
 return discardFailed(user.id,seq);
}
export async function resolveFavoriteConflict(seq,useLocal){
 if(!user?.id)throw Error('ანგარიშში შესვლა აუცილებელია');
 const owner=user.id;
 const issue=(await conflicts(owner)).find(x=>x.seq===Number(seq));
 if(!issue)throw Error('კონფლიქტი აღარ არსებობს. განაახლე სია.');
 const body=issue.body||{},language=body.p_language||body.language;
 const wordId=body.p_word_id||body.word_id;
 if(!validLanguages.has(language)||!wordId)throw Error('ძველი ჩანაწერი შემოწმებას საჭიროებს');
 let selectedMutation=null;
 if(useLocal){
  const rows=await query('lm_word_progress',{filter:
   `?select=favorite,favorite_revision&language=eq.${language}&word_id=eq.${encodeURIComponent(wordId)}&limit=1`});
  const revision=Number(rows?.[0]?.favorite_revision)||0;
  const value=body.p_favorite??body.favorite;
  if(typeof value!=='boolean')throw Error('რჩეულის მდგომარეობა უცნობია');
  selectedMutation=favoriteMutation(language,wordId,value,revision);
  favoriteRevisions.set(favoriteKey(language,wordId),revision+1);
 }
 // V15.6: enqueue the chosen replacement AND retire the conflict atomically.
 // Interrupted browser transactions never lose the user's decision.
 await commitConflictDecision(owner,seq,selectedMutation);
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
if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('online',refreshAfterResume);
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshAfterResume()});
if(sessionChannel){
 sessionChannel.onmessage=async event=>{
  if(!['SIGNED_OUT','SIGNED_IN','SESSION_UPDATED'].includes(event.data?.type)||authTransition)return;
  const observedGeneration=authGeneration;
  try{
   const cached=await authCache();
   if(authTransition||authGeneration!==observedGeneration)return;
   if(event.data.type==='SIGNED_OUT' && !cached){
    if(user){session=null;user=null;profile=null;authGeneration++;favoriteRevisions.clear();
     document.dispatchEvent(new CustomEvent('linguamaster-external-session-changed'));
    }
    return;
   }
   if(!cached?.access_token)return;
   if(cached.user?.id!==user?.id){
    document.dispatchEvent(new CustomEvent('linguamaster-external-session-changed'));
    return;
   }
   // Same account, newly rotated tokens: never broadcast their plaintext.
   if(cached.refresh_token!==session?.refresh_token){
    session=normalizeSession(cached);authGeneration++;
   }
  }catch(error){console.warn('Cross-tab session update:',error?.message)}
 };
}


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
   let result;
   req.onsuccess=()=>{result=req.result};
   req.onerror=()=>{ /* tx.onerror rejects after transaction abort */ };
   tx.oncomplete=()=>{db.close();resolve(result)};
   tx.onerror=()=>{db.close();reject(tx.error||Error('Auth cache transaction failed'))};
   tx.onabort=()=>{db.close();reject(tx.error||Error('Auth cache aborted'))};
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
  // V20: route only the two read-only learning summaries through Vercel.
  // Local Termux/static development keeps its original direct Supabase transport.
  const host=typeof location!=='undefined'?location.hostname:'';
  const deployed=typeof location!=='undefined'&&location.protocol==='https:'&&
   (host.endsWith('.vercel.app')||host==='linguamaster.site'||host==='www.linguamaster.site');
  const op=path.match(/^\/rest\/v1\/rpc\/(lm_progress_summary|lm_daily_game_v171)$/)?.[1];
  const serverRoute=deployed&&method==='POST'&&!!auth&&!!op;
  const target=serverRoute?'/api/learning':SUPABASE_URL+path;
  const payload=serverRoute?{operation:op,params:body}:body;
  const response=await fetch(target,{
   method,signal:controller.signal,
   headers:{apikey:SUPABASE_PUBLISHABLE_KEY,...(auth?{Authorization:'Bearer '+auth}:{}),
    ...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},
   ...(payload!==undefined?{body:JSON.stringify(payload)}:{})
  });
  const text=await response.text();
  let data=null;
  try{data=text?JSON.parse(text):null}catch{data=text}
  if(!response.ok){
   const message=data?.msg||data?.message||data?.error_description||data?.error||`Supabase შეცდომა (${response.status})`;
   const error=new Error(typeof message==='string'?message:'Supabase მოთხოვნა ვერ შესრულდა');
   error.httpStatus=response.status;
   error.errorCode=typeof data?.code==='string'?data.code:typeof data?.error==='string'?data.error:'';
   throw error;
  }
  return data;
 }catch(error){if(error?.name==='AbortError')throw Error('სერვერთან კავშირი ამოიწურა. სცადე მოგვიანებით.');throw error}
 finally{clearTimeout(timeout)}
}
async function persistSession(next){
 const normalized=normalizeSession(next);
 session=normalized;
 user=session?.user||null;
 authGeneration++;
 await authCache(session,session===null);
}
async function refreshSession(){
 if(refreshPromise)return refreshPromise;
 if(!session?.refresh_token)throw Error('სესია ამოიწურა. შედი ხელახლა.');
 const oldRefresh=session.refresh_token,startingGeneration=authGeneration;
 refreshPromise=withBrowserLock('auth-refresh',async()=>{
  // A second tab may have rotated the refresh token while this tab waited.
  // Reuse its committed session instead of sending a revoked token again.
  const cached=await authCache();
  if(cached?.refresh_token&&cached.refresh_token!==oldRefresh &&
     cached.user?.id===session?.user?.id){
   await persistSession(cached);
   return session.access_token;
  }
  if(session?.refresh_token!==oldRefresh || authGeneration!==startingGeneration)
   throw Error('სესია შეიცვალა. ხელახლა გადაამოწმე ანგარიში.');
  const data=await request('/auth/v1/token?grant_type=refresh_token',{
   method:'POST',body:{refresh_token:oldRefresh}
  });
  if(session?.refresh_token!==oldRefresh || authGeneration!==startingGeneration)
   throw Error('სესია შეიცვალა; ძველი განახლება არ შეინახება.');
  await persistSession(data);
  signalSession('SESSION_UPDATED');
  return session.access_token;
 });
 try{return await refreshPromise}finally{refreshPromise=null}
}
export async function accessToken(){
 if(!session?.access_token)throw Error('ანგარიშში შესვლა აუცილებელია');
 if((session.expires_at||0)*1000<Date.now()+30000)await refreshSession();
 return session.access_token;
}
async function query(table,{method='GET',filter='',body,prefer}={}){
 const account=user?.id||null;
 const token=await accessToken();
 if(account!==user?.id)throw Error('Account changed before REST request');
 const headers=prefer?{Prefer:prefer}:{};
 try{
  const result=await request('/rest/v1/'+table+filter,{method,body,token,headers});
  if(account!==user?.id)throw Error('Account changed after REST response');
  return result;
 }catch(e){
  // Retry expired JWT at most once, and NEVER with a different account's JWT.
  if(account!==user?.id)throw Error('Account changed during REST request');
  if(/JWT expired|invalid jwt|token is expired/i.test(e.message)){
   await refreshSession();
   if(account!==user?.id)throw Error('Account changed before REST retry');
   const result=await request('/rest/v1/'+table+filter,{method,body,token:session.access_token,headers});
   if(account!==user?.id)throw Error('Account changed after REST retry');
   return result;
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
// V19.1: an e-mail link carries tokens in the URL hash. Anyone can craft such a link
// with THEIR OWN tokens, so the incoming account is verified first and never silently
// replaces a different signed-in account. The e-mail is shown to the user afterwards.
let callbackAccount=null;
export function takeCallbackAccount(){const value=callbackAccount;callbackAccount=null;return value}
async function acceptCallback(callback){
 const route=callback.type==='recovery'?'reset':'dashboard/home';
 // Remove tokens from the address bar before anything else can read or log them.
 history.replaceState(null,'',location.pathname+location.search+'#'+route);
 const incoming=await request('/auth/v1/user',{token:callback.tokens.access_token});
 if(!incoming?.id)throw Error('ბმულის ანგარიში ვერ დადასტურდა');
 const cached=normalizeSession(await authCache());
 if(cached?.user?.id&&cached.user.id!==incoming.id){
  const accepted=typeof confirm==='function'&&confirm(
   `ეს ბმული სხვა ანგარიშში შეგიყვანს: ${incoming.email||'უცნობი ელფოსტა'}.\n`+
   `ახლა შესული ხარ როგორც ${cached.user.email||'სხვა ანგარიში'}. გავაგრძელოთ?`);
  if(!accepted){
   history.replaceState(null,'',location.pathname+location.search+'#dashboard/home');
   session=cached;return false;
  }
 }
 await persistSession({...callback.tokens,user:incoming});
 if(callback.type==='recovery')sessionStorage.setItem('linguamaster-password-recovery','1');
 callbackAccount=incoming.email||'';
 return true;
}
export async function initializeSupabase(){
 if(authInit)return {user,profile};
 authInit=true;
 try{
  const callback=callbackTokens();
  if(callback){
   try{await acceptCallback(callback)}
   catch(error){
    // A broken or foreign link must not sign out the account already on this device.
    console.warn('Auth link rejected:',error?.message);
    if(!session){const cached=await authCache();if(cached)session=normalizeSession(cached)}
   }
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
export function currentAccessToken(){return session?.access_token||null}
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
 if(authTransition)throw Error('ანგარიშის შეცვლა უკვე მიმდინარეობს');
 authTransition=true;
 try{
  const data=await request('/auth/v1/token?grant_type=password',{
   method:'POST',body:{email:email.trim().toLowerCase(),password}
  });
  await persistSession(data);
  await verifyUser();
  await loadProfile();
  updateOutboxStatus();flushOutbox().catch(()=>{});
  signalSession('SIGNED_IN');
  return user;
 }finally{authTransition=false}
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
 const owner=user?.id||session?.user?.id||null;
 if(session?.access_token)try{await request('/auth/v1/logout',{method:'POST',token:await accessToken()})}catch(e){console.warn('Remote sign-out:',e.message)}
 await persistSession(null);user=null;profile=null;favoriteRevisions.clear();
 // V19.1: cached copies of this learner's profile/words/lessons are not left on a shared device.
 // Unsent writes stay queued under the same account so no progress is lost.
 if(owner)await clearSnapshots(owner).catch(e=>console.warn('Local snapshot cleanup:',e?.message));
 signalSession('SIGNED_OUT');
}
export async function loadProfile(){
 if(!user)return null;
 const expectedOwner=user.id;
 const rows=await query('lm_profiles',{filter:'?select=*&user_id=eq.'+encodeURIComponent(user.id)});
 if(user?.id!==expectedOwner)return null;
 if(rows?.length){profile=rows[0];await writeSnapshot(expectedOwner,'profile',profile).catch(()=>{});return profile}
 const initial={user_id:user.id,display_name:String(user.user_metadata?.display_name||user.email?.split('@')[0]||'მოსწავლე').slice(0,120),target_language:'de',current_level:'A1',daily_goal:15};
 const added=await query('lm_profiles',{method:'POST',body:initial,prefer:'return=representation'});
 if(user?.id!==expectedOwner)return null;
 profile=added?.[0]||initial;
 await writeSnapshot(expectedOwner,'profile',profile).catch(()=>{});
 return profile;
}
export async function saveProfile(changes){
 if(!user)return;
 const expectedOwner=user.id;
 const allowed={};
 if(validLanguages.has(changes.target_language))allowed.target_language=changes.target_language;
 if(['A1','A2','B1','B2','C1','C2'].includes(changes.current_level))allowed.current_level=changes.current_level;
 if(Number.isInteger(changes.daily_goal)&&changes.daily_goal>=1&&changes.daily_goal<=100)allowed.daily_goal=changes.daily_goal;
 // V19.2: public profile fields
 if(typeof changes.display_name==='string'){const v=changes.display_name.trim().slice(0,40);if(v)allowed.display_name=v;}
 if(typeof changes.bio==='string')allowed.bio=changes.bio.trim().slice(0,300)||null;
 if(changes.avatar_path===null||(typeof changes.avatar_path==='string'&&changes.avatar_path.startsWith(user.id+'/')))allowed.avatar_path=changes.avatar_path;
 if(typeof changes.show_on_leaderboard==='boolean')allowed.show_on_leaderboard=changes.show_on_leaderboard;
 if(!Object.keys(allowed).length)return;
 const updated={...profile,...allowed,user_id:user.id,updated_at:new Date().toISOString()};
 await writeSnapshot(user.id,'profile',updated);
 if(user?.id!==expectedOwner)throw Error('Account changed before profile save');
 await queueWrites([{table:'lm_profiles',method:'PATCH',filter:'?user_id=eq.'+encodeURIComponent(expectedOwner),body:{...allowed,updated_at:updated.updated_at}}]);
 if(user?.id!==expectedOwner)throw Error('Account changed after profile save');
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
 if(user?.id!==owner)throw Error('Account changed during word progress fetch');
 const map=new Map(all.map(row=>[row.word_id,{...row}]));
 for(const row of all)favoriteRevisions.set(favoriteKey(language,row.word_id),Number(row.favorite_revision)||0);
 for(const item of await pending(owner)){
  const body=item.body||{};
  const lang=body.p_language||body.language;
  if(lang!==language)continue;
  const id=body.p_word_id||body.word_id;
  if(!id)continue;
  const previous={learned:false,favorite:false,review_count:0,...(map.get(id)||{})};
  if(['rpc/lm_set_word_favorite','rpc/lm_set_word_favorite_v2'].includes(item.table)){
   map.set(id,{...previous,favorite:!!body.p_favorite});
   // Queued favorites will raise the server revision; keep the local counter ahead of them.
   if(item.table==='rpc/lm_set_word_favorite_v2'){
    const k=favoriteKey(language,id);
    favoriteRevisions.set(k,Math.max(favoriteRevisions.get(k)||0,(Number(body.p_expected_revision)||0)+1));
   }
  }
  else if(item.table==='rpc/lm_apply_word_review'){
   const at=Date.parse(body.p_reviewed_at);
   map.set(id,{...previous,...scheduleSrs(previous,Number(body.p_grade),Number.isFinite(at)?at:Date.now())});
  }else if(item.table==='lm_word_progress')map.set(id,{...previous,...body});
  else if(item.table==='lm_word_reviews'){
   const at=Date.parse(body.reviewed_at||item.created_at);
   map.set(id,{...previous,...scheduleSrs(previous,Number(body.grade),Number.isFinite(at)?at:Date.now())});
  }
 }
 if(user?.id!==owner)throw Error('Account changed after pending word progress merge');
 return [...map.values()];
}
export async function saveWordProgress(language,wordId,{learned,favorite}={}){
 if(!user||!validLanguages.has(language)||!wordId)throw Error('სიტყვის შენახვას ავტორიზაცია სჭირდება');
 const ops=[];
 if(learned!==undefined)ops.push(reviewMutation(language,wordId,learned?2:0));
 // V19.1: each applied v2 favorite raises the server revision by exactly one. The local
 // counter is raised synchronously, so a second tap before the first reply is queued
 // with the NEXT revision instead of a stale one (which used to create a false conflict).
 const k=favoriteKey(language,wordId),expected=favoriteRevisions.get(k)||0;
 if(favorite!==undefined){ops.push(favoriteMutation(language,wordId,favorite,expected));favoriteRevisions.set(k,expected+1)}
 if(!ops.length)return {queued:false};
 try{return await queueWrites(ops)}
 catch(error){
  // Nothing was stored locally: undo the optimistic revision step.
  if(favorite!==undefined&&favoriteRevisions.get(k)===expected+1)favoriteRevisions.set(k,expected);
  throw error;
 }
}
export async function saveSrsReview(language,wordId,metrics){
 if(!user||!validLanguages.has(language)||!wordId)throw Error('SRS-ს ავტორიზაცია სჭირდება');
 const grade=Number(metrics?.last_grade);
 if(![0,1,2,3].includes(grade))throw Error('გამეორების შეფასება არასწორია');
 const op=reviewMutation(language,wordId,grade,metrics.last_reviewed_at);
 await queueWrites([op]);
 return metrics;
}
// V19.1: send the learner's time zone; fall back to the old signature until migration 010 runs.
async function rpcWithTimeZone(name,body){
 try{return await query('rpc/'+name,{method:'POST',body:{...body,p_tz:learnerTimeZone()}})}
 catch(e){
  if(e.httpStatus===404||e.errorCode==='PGRST202')return query('rpc/'+name,{method:'POST',body});
  throw e;
 }
}
export async function fetchProgressSummary(language='de'){
 if(!user||!validLanguages.has(language))return null;
 try{
  const data=await rpcWithTimeZone('lm_progress_summary',{p_language:language});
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
 if(user?.id!==owner)throw Error('Account changed during lesson progress fetch');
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
 if(user?.id!==owner)throw Error('Account changed after lesson progress merge');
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
 if(user?.id!==owner)throw Error('Account changed during attempt history fetch');
 const map=new Map(all.map(row=>[row.id,row]));
 for(const op of await pending(owner)){
  if(op.table!=='lm_lesson_attempts'||op.body?.language!==language)continue;
  map.set(op.body.id,op.body);
 }
 if(user?.id!==owner)throw Error('Account changed after attempt history merge');
 return [...map.values()].sort((a,b)=>String(b.occurred_at).localeCompare(String(a.occurred_at)));
}
export async function saveLessonAttempt(row){
 if(!user?.id||row.user_id!==user.id)throw Error('სასწავლო მცდელობა სხვა ანგარიშს არ ეკუთვნის');
 if(row.language!=='de'||!['A1','A2','B1','B2','C1','C2'].includes(row.level)||
 !['vocabulary','grammar'].includes(row.item_kind))throw Error('სასწავლო მცდელობა არასწორია');
 return queueWrites([post('lm_lesson_attempts',row,'id',true)]);
}

// V15.5: retry a protected request exactly once after a provably expired JWT.
// Never retry on network failure or 403: that could duplicate a submitted essay.
async function protectedFunctionRequest(method,body){
 const path='/functions/v1/lm-writing-feedback';
 const opts=()=>({method,...(body!==undefined?{body}:{}),token:session?.access_token});
 await accessToken();
 try{return await request(path,opts())}
 catch(error){
  if(error.httpStatus!==401||!(/expired|invalid jwt|token.*expired/i.test(String(error.message||'')+' '+String(error.errorCode||''))))throw error;
  await refreshSession();
  return request(path,opts());
 }
}
export async function testSyncRoundtrip(){
 if(!user?.id)throw Error('ჯერ შედი ანგარიშში.');
 if(navigator.onLine===false)throw Error('სერვერული შემოწმება ინტერნეტს მოითხოვს.');
 const result=await query('rpc/lm_sync_roundtrip_diagnostic',{method:'POST',body:{}});
 if(result?.authenticated!==true||result?.write_read_delete!==true||result?.permanent_progress_changed!==false)
  throw Error('სერვერულმა სატესტო ჩაწერამ მოულოდნელი შედეგი დააბრუნა.');
 return result;
}

// V15.3: Full draft is sent ONLY after explicit per-request consent, without outbox retention.
// The Edge Function uses limited, explicit rule patterns; never full CEFR or pronunciation grading.
export async function submitWritingForReview(envelope){
 if(!user?.id)throw Error('სერვერული შემოწმებისთვის საჭიროა ანგარიშში შესვლა.');
 if(!envelope?.consent||envelope.mode!=='writing'||envelope.protocol!=='linguaos-assessment.v1')
  throw Error('აუცილებელია წერითი ტექსტის გაგზავნაზე მკაფიო თანხმობა.');
 if(String(envelope.response_text||'').length>4000)throw Error('შემოწმებისთვის მაქსიმუმ 4000 სიმბოლოა დაშვებული.');
 if(navigator.onLine===false)throw Error('ეს შემოწმება მოითხოვს ინტერნეტს; ტექსტი არ იგზავნება ოფლაინ რიგში.');
 let answer;
 try{
  answer=await protectedFunctionRequest('POST',envelope);
 }catch(e){
  const m=String(e?.message||'');
  if(/DAILY_LIMIT_REACHED/i.test(m))throw Error('დღიური ლიმიტი ამოიწურა (30 შემოწმება / 24 საათში).');
  if(/INVALID_SESSION|AUTH_REQUIRED/i.test(m))throw Error('სესიის ავტორიზაცია ვერ დადასტურდა. შედი ანგარიშში ხელახლა.');
  if(/RATE_LIMIT_UNAVAILABLE|RATE_LIMIT_SERVICE_UNAVAILABLE/i.test(m))throw Error('შემოწმების სერვისი დროებით მიუწვდომელია. სცადე მოგვიანებით.');
  throw e;
 }
 if(answer?.protocol!=='linguaos-assessment.v1'||answer?.mode!=='writing'||answer?.status!=='structure_checked')
  throw Error('სერვერმა შეფასების გაურკვეველი პასუხი დააბრუნა.');
 return answer;
}

// V15.4: authenticated, read-only Edge Function readiness check.
// Does not transmit a draft, audio, or any other learner content.
export async function checkWritingService(){
 if(!user?.id)throw Error('წერის სერვისის შემოწმებისთვის შედი ანგარიშში.');
 const response=await protectedFunctionRequest('GET');
 if(response?.protocol!=='linguaos-assessment.v1'||response?.status!=='ready'||response?.text_received!==false)
  throw Error('წერის სერვისმა მოულოდნელი პასუხი დააბრუნა.');
 return response;
}

// V17.1: no service-role keys in the browser. Every admin call is RLS-protected.
export async function adminQuery(table,opts={}){return query(table,opts)}
export async function fetchDailyGame(language='de') {
 if(!user||!validLanguages.has(language))return null;
 try{return await rpcWithTimeZone('lm_daily_game_v171',{p_language:language})}
 catch(e){
  // Before the additive migration runs, show only known aggregate counts.
  if(e.httpStatus===404||e.errorCode==='PGRST202'||e.errorCode==='42P01')return null;
  throw e;
 }
}

// V18.8 Storage HTTP; uses the same refreshed JWT as the PostgREST client.
export async function storageRequest(path,{method='GET',file,json,headers={}}={}){
 const account=user?.id;const token=await accessToken();
 if(account!==user?.id)throw Error('სესია შეიცვალა');
 const target=SUPABASE_URL+'/storage/v1'+path;
 const opts={method,headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+token,...headers}};
 if(file)opts.body=file;
 else if(json!==undefined){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(json)}
 const reply=await fetch(target,opts);let data=null;try{data=await reply.json()}catch{}
 if(account!==user?.id)throw Error('სესია შეიცვალა; ფაილის ოპერაცია ვერ დადასტურდა');
 if(!reply.ok){const err=Error(String(data?.message||data?.error||'Media Storage request failed').slice(0,220));err.httpStatus=reply.status;throw err;}
 return data;
}

// ---------- V19.2: profile photo, public cards, leaderboard, chat ----------
export function avatarUrl(path){return path?SUPABASE_URL+'/storage/v1/object/public/avatars/'+String(path).split('/').map(encodeURIComponent).join('/'):'';}
// The photo is shrunk to 256x256 WebP in the browser before upload (under 50 KB).
export async function uploadAvatar(file){
 if(!user)throw Error('ფოტოს ასატვირთად შედი ანგარიშზე');
 if(!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file?.type||''))throw Error('აირჩიე JPG, PNG ან WebP სურათი');
 if(file.size>15*1024*1024)throw Error('სურათი ძალიან დიდია (მაქს. 15 MB)');
 const bitmap=await createImageBitmap(file);
 const side=Math.min(bitmap.width,bitmap.height),size=256;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,size,size);
 bitmap.close?.();
 const blob=await new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(Error('სურათის დამუშავება ვერ მოხერხდა')),'image/webp',0.85));
 const owner=user.id,name=`${owner}/avatar-${Date.now()}.webp`;
 await storageRequest('/object/avatars/'+name,{method:'POST',file:blob,headers:{'Content-Type':'image/webp','x-upsert':'true','cache-control':'31536000'}});
 const previous=profile?.avatar_path;
 await saveProfile({avatar_path:name});
 if(previous&&previous!==name)storageRequest('/object/avatars',{method:'DELETE',json:{prefixes:[previous]}}).catch(()=>{});
 return name;
}
export async function fetchPublicProfiles(ids){
 const list=[...new Set(ids)].filter(Boolean).slice(0,200);
 if(!user||!list.length)return [];
 return await query('rpc/lm_public_profiles_v192',{method:'POST',body:{p_ids:list}})||[];
}
export async function fetchLeaderboard(language='de',limit=10){
 if(!user)return [];
 return await query('rpc/lm_leaderboard_v192',{method:'POST',body:{p_language:language,p_limit:limit}})||[];
}
export async function fetchChatMessages({after=0,before=0,limit=40}={}){
 if(!user)return [];
 let filter='?select=id,user_id,body,created_at&order=id.desc&limit='+Math.min(100,Math.max(1,limit));
 if(after)filter+='&id=gt.'+Number(after);
 if(before)filter+='&id=lt.'+Number(before);
 return (await query('lm_chat_messages',{filter})||[]).reverse();
}
export async function sendChatMessage(body){
 if(!user)throw Error('ჩატში წერისთვის შედი ანგარიშზე');
 const text=String(body||'').trim();
 if(!text)throw Error('შეტყობინება ცარიელია');
 if(text.length>1000)throw Error('შეტყობინება 1000 სიმბოლოზე გრძელია');
 const rows=await query('lm_chat_messages',{method:'POST',body:{body:text},prefer:'return=representation'});
 return rows?.[0]||null;
}
export async function hideChatMessage(id){return query('rpc/lm_chat_hide_v192',{method:'POST',body:{p_id:Number(id)}});}
export async function chatUnreadCount(){if(!user)return 0;return Number(await query('rpc/lm_chat_unread_v192',{method:'POST',body:{}}))||0;}
export async function markChatRead(lastId){if(!user||!lastId)return;await query('rpc/lm_chat_mark_read_v192',{method:'POST',body:{p_last_id:Number(lastId)}});}
export async function isStaff(){
 if(!user)return false;
 try{const rows=await query('lm_admin_roles',{filter:'?select=role&user_id=eq.'+encodeURIComponent(user.id)});return rows?.some(r=>['owner','editor'].includes(r.role))||false;}catch{return false}
}
