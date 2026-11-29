// V19.1 audit regressions: outbox never blocks on a rejected write, favorites never
// create false conflicts, sign-out removes cached learner snapshots, learner-local days.
// Simulated network + IndexedDB. Run: node tests/v19-1-audit-fixes.test.mjs
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
globalThis.IDBKeyRange={bound:(lower,upper)=>({lower,upper})};

const DB=new Map();
const stores={operations:new Map(),snapshots:new Map(),auth:new Map(),conflicts:new Map()};
let nextKey=1;
function requestResult(value){
 const req={result:value,error:null,onsuccess:null,onerror:null};
 queueMicrotask(()=>req.onsuccess?.());return req;
}
const database={
 objectStoreNames:{contains(name){return name in stores}},
 createObjectStore(name){stores[name]=new Map();return {createIndex(){}}},
 transaction(names){
  let tx;
  const storeFor=name=>({
   add(v){const key=name==='operations'?nextKey++:(v.seq||nextKey++);
    stores[name].set(key,{...v,...(name==='operations'?{seq:key}:{})});return requestResult(key)},
   put(v,key){const k=key??v.seq;stores[name].set(k,v);return requestResult(k)},
   delete(key){stores[name].delete(key);return requestResult(undefined)},
   get(key){return requestResult(stores[name].get(key))},
   index(){return {getAll(owner){return requestResult([...stores[name].values()].filter(v=>v.owner===owner))}}},
   openCursor(range){const keys=[...stores[name].keys()].filter(k=>typeof k==='string'&&k>=range.lower&&k<=range.upper);
    const req={result:null,onsuccess:null,onerror:null};let i=0;
    const step=()=>{if(i<keys.length){const key=keys[i++];req.result={key,delete(){stores[name].delete(key)},continue(){queueMicrotask(step)}};}else req.result=null;req.onsuccess?.();};
    queueMicrotask(step);return req;},
   get transaction(){return tx}
  });
  tx={objectStore:storeFor,oncomplete:null,onerror:null,onabort:null};
  setTimeout(()=>tx.oncomplete?.(),2);return tx;
 },close(){}
};
globalThis.indexedDB={open(){
 const req={result:database,error:null,onupgradeneeded:null,onsuccess:null,onerror:null,onblocked:null};
 setTimeout(()=>{req.onupgradeneeded?.();req.onsuccess?.()},0);return req;
}};
const docEvents=[];
globalThis.window={addEventListener(){},isSecureContext:false};
globalThis.document={addEventListener(){},dispatchEvent(e){docEvents.push(e.type);return true},hidden:false};
globalThis.CustomEvent=class CustomEvent{constructor(type,options){this.type=type;this.detail=options?.detail}};
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
globalThis.location={origin:'https://local.invalid',pathname:'/',hash:''};
globalThis.sessionStorage={getItem(){return null},removeItem(){},setItem(){}};

const owner={id:'00000000-0000-4000-8000-000000000001',email:'tester@example.com',user_metadata:{display_name:'Tester'}};
const state={profile:null,words:new Map(),reviews:new Map(),favorites:new Map(),lessons:new Map(),events:new Map(),calls:[],online:true,transientFail:false};
function sortedSrs(log){
 const events=[...log].sort((a,b)=>a.when-b.when||a.id.localeCompare(b.id));
 let count=0,reps=0,days=0,lapses=0,ease=2.5,learned=false,due=Date.now(),grade=0;
 for(const e of events){count++;grade=e.grade;
  if(grade===0){reps=0;days=0;ease=Math.max(1.3,+(ease-.2).toFixed(2));lapses++;due=e.when+600000;learned=false}
  if(grade===1){reps=Math.max(1,reps);ease=Math.max(1.3,+(ease-.15).toFixed(2));days=Math.max(1,Math.round(days*1.2));due=e.when+days*86400000;learned=true}
  if(grade===2){reps++;days=reps===1?1:reps===2?3:Math.max(4,Math.round(days*ease));due=e.when+days*86400000;learned=true}
  if(grade===3){reps++;ease=Math.min(3.2,+(ease+.15).toFixed(2));days=reps===1?4:Math.max(7,Math.round(Math.max(days,3)*ease*1.3));due=e.when+days*86400000;learned=true}
 }
 return {learned,review_count:count,repetitions:reps,ease_factor:ease,interval_days:days,lapses,last_grade:grade,due_at:new Date(due).toISOString()};
}
async function response(body,status=200){return new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}})}
globalThis.fetch=async (url,options={})=>{
 if(!state.online||state.transientFail){state.transientFail=false;throw new TypeError('Failed to fetch')}
 if(state.delay)await new Promise(r=>setTimeout(r,state.delay));
 const u=new URL(url),path=u.pathname,method=options.method||'GET',payload=options.body?JSON.parse(options.body):{};
 state.calls.push({path,method,payload});
 if(path==='/auth/v1/token')return response({access_token:'access',refresh_token:'refresh',expires_in:3600,user:owner});
 if(path==='/auth/v1/user')return response(owner);
 if(path==='/auth/v1/logout')return response({});
 if(path==='/rest/v1/lm_profiles'){
  if(method==='GET')return response(state.profile?[state.profile]:[]);
  if(method==='POST'){state.profile=payload;return response([payload])}
  if(method==='PATCH'){state.profile={...state.profile,...payload};return response([])}
 }
 if(path==='/rest/v1/lm_word_progress'){
  const lang=u.searchParams.get('language')?.replace('eq.',''),wordId=u.searchParams.get('word_id')?.replace('eq.','');
  return response([...state.words.entries()].filter(([k])=>k.startsWith(lang+':')&&(!wordId||k===lang+':'+wordId)).map(([key,value])=>({word_id:key.split(':')[1],...value})));
 }
 if(path==='/rest/v1/lm_lesson_progress'){
  const lang=u.searchParams.get('language')?.replace('eq.','');
  return response([...state.lessons.entries()].filter(([k])=>k.startsWith(lang+':')).map(([k])=>({level:k.split(':')[1],lesson_id:k.split(':')[2],progress_percent:100})));
 }
 if(path==='/rest/v1/rpc/lm_set_word_favorite_v2'){
  const k=payload.p_language+':'+payload.p_word_id,row=state.words.get(k)||{favorite:false,favorite_revision:0};
  const prior=state.favorites.get(payload.p_operation_id);
  if(prior)return response({status:'already_applied',favorite:!!row.favorite,revision:row.favorite_revision,applied_revision:prior.revision});
  if((row.favorite_revision||0)!==payload.p_expected_revision)return response({status:'conflict',favorite:!!row.favorite,revision:row.favorite_revision||0});
  row.favorite=payload.p_favorite;row.favorite_revision=(row.favorite_revision||0)+1;
  state.words.set(k,row);state.favorites.set(payload.p_operation_id,{k,revision:row.favorite_revision});
  return response({status:'applied',favorite:!!row.favorite,revision:row.favorite_revision});
 }
 if(path==='/rest/v1/rpc/lm_set_word_favorite'){
  throw Error('Unsafe legacy favorite RPC should never be called by V14.6');
 }
 if(path==='/rest/v1/rpc/lm_apply_word_review'){
  const k=payload.p_language+':'+payload.p_word_id,row=state.words.get(k)||{};
  if(!state.reviews.has(payload.p_operation_id))state.reviews.set(payload.p_operation_id,{id:payload.p_operation_id,key:k,when:Date.parse(payload.p_reviewed_at),grade:payload.p_grade});
  const log=[...state.reviews.values()].filter(x=>x.key===k);
  Object.assign(row,sortedSrs(log));state.words.set(k,row);
  if(!state.events.has(payload.p_operation_id))state.events.set(payload.p_operation_id,{event_type:'word_reviewed'});
  return response(row);
 }
 if(path==='/rest/v1/rpc/lm_complete_lesson_once'){
  const key=[payload.p_language,payload.p_level,payload.p_lesson_id].join(':'),fresh=!state.lessons.has(key);
  if(fresh){state.lessons.set(key,true);state.events.set(payload.p_operation_id,{event_type:'lesson_completed'})}
  return response({completed:true,new_completion:fresh});
 }
 if(path==='/rest/v1/rpc/lm_progress_summary'){
  const lang=payload.p_language,entries=[...state.words.entries()].filter(([k])=>k.startsWith(lang+':'));
  const lessons={};for(const key of state.lessons.keys()){const [l,level]=key.split(':');if(l===lang)lessons[level]=(lessons[level]||0)+1}
  return response({learned:entries.filter(([,row])=>row.learned).length,favorites:entries.filter(([,row])=>row.favorite).length,lessons,days:[],quizzes:0,exercises:0,modes:{}});
 }
 if(path==='/rest/v1/lm_study_events'){
  if(payload.score!=null&&(payload.score<0||payload.score>100))return response({code:'23514',message:'new row violates check constraint'},400);
  state.events.set(payload.id,payload);return response([]);
 }
 throw Error('Unexpected mocked endpoint '+path+' '+method);
};
const api=await import('../js/core/supabase.js');
const outbox=await import('../js/core/offline-outbox.js');
const time=await import('../js/core/learner-time.js');
const {progressStreak}=await import('../js/core/progress-sync.js');
await api.loginSupabase('tester@example.com','password123');
await api.flushOutbox();

// #3 offline double tap (add -> remove) must not create a conflict
navigator.onLine=false;
await api.saveWordProgress('de','fav-1',{favorite:true});
await api.saveWordProgress('de','fav-1',{favorite:false});
navigator.onLine=true;
await api.flushOutbox();
assert.equal((await api.favoriteConflicts()).length,0,'offline double tap produced a false conflict');
assert.equal(state.words.get('de:fav-1').favorite,false,'final favorite state must be the last tap');
assert.equal(state.words.get('de:fav-1').favorite_revision,2);
console.log('PASS #3 offline double tap: no conflict, last tap wins');

// #3 online double tap while the first request is still in flight
state.delay=40;
await api.saveWordProgress('de','fav-2',{favorite:true});
await api.saveWordProgress('de','fav-2',{favorite:false});
await api.saveWordProgress('de','fav-2',{favorite:true});
await new Promise(r=>setTimeout(r,400));
await api.flushOutbox();
state.delay=0;
assert.equal((await api.favoriteConflicts()).length,0,'fast taps produced a false conflict');
assert.equal(state.words.get('de:fav-2').favorite,true);
console.log('PASS #3 three fast taps online: no conflict');

// A genuine change on another device is still detected
state.words.set('de:fav-3',{favorite:true,favorite_revision:5});
await api.saveWordProgress('de','fav-3',{favorite:false});
await api.flushOutbox();
assert.equal((await api.favoriteConflicts()).length,1,'real remote change must still be a conflict');
const real=(await api.favoriteConflicts())[0];
await api.resolveFavoriteConflict(real.seq,false);
assert.equal((await api.favoriteConflicts()).length,0);
console.log('PASS #3 real cross-device conflict still detected and resolvable');

// #1 a permanently rejected write is parked; later writes still reach the server
const ownerId=api.remoteUser().id;
await outbox.enqueue(ownerId,[{method:'POST',table:'lm_study_events',filter:'?on_conflict=id',
 body:{id:randomUUID(),user_id:ownerId,language:'de',event_type:'quiz_completed',score:150,details:{}},
 prefer:'resolution=ignore-duplicates,return=minimal'}]);
await api.completeLessonRemote('de','A1','7');
await api.flushOutbox();
assert.equal(state.lessons.has('de:A1:7'),true,'lesson after a rejected write was not synced');
assert.equal((await api.pendingOperations()).length,0);
const failed=await api.failedOperations();
assert.equal(failed.length,1);
assert.equal(failed[0].http_status,400);
assert.equal((await api.favoriteConflicts()).length,0,'failed writes must not appear as favorite conflicts');
await api.retryFailedOperation(failed[0].seq);
assert.equal((await api.failedOperations()).length,1,'retry of a still-invalid write parks it again');
await api.discardFailedOperation((await api.failedOperations())[0].seq);
assert.equal((await api.failedOperations()).length,0);
console.log('PASS #1 rejected write parked, queue continues, retry/discard work');

// #1 network errors are NOT parked: they stay queued for the next attempt
navigator.onLine=true;state.online=false;
await api.completeLessonRemote('de','A1','8').catch(()=>{});
await api.flushOutbox().catch(()=>{});
assert.equal((await api.pendingOperations()).length,1,'offline write must stay in the queue');
assert.equal((await api.failedOperations()).length,0,'network failure must not be treated as permanent');
state.online=true;await api.flushOutbox();
assert.equal(state.lessons.has('de:A1:8'),true);
console.log('PASS #1 network failures stay queued and sync later');

// #13 sign-out removes this account's cached snapshots
await api.fetchWordProgress('de');
assert.ok([...stores.snapshots.keys()].some(k=>String(k).startsWith(ownerId+':')),'expected a cached snapshot before sign-out');
await api.logoutSupabase();
assert.equal([...stores.snapshots.keys()].filter(k=>String(k).startsWith(ownerId+':')).length,0,'snapshots left after sign-out');
console.log('PASS #13 sign-out clears cached learner snapshots');

// #18 learner-local day and streak
assert.equal(time.localDay(Date.parse('2026-11-29T21:30:00Z'),'Asia/Tbilisi'),'2026-11-30');
assert.equal(time.localDay(Date.parse('2026-11-29T21:30:00Z'),'Europe/Berlin'),'2026-11-29');
assert.equal(time.localDay(Date.parse('2026-11-29T21:30:00Z'),'Bad/Zone'),'2026-11-29');
assert.equal(time.shiftDay('2026-03-01',-1),'2026-02-28');
assert.equal(progressStreak([{date:'2026-11-28',count:2},{date:'2026-11-29',count:1},{date:'2026-11-30',count:3}],'2026-11-30'),3);
assert.equal(progressStreak([{date:'2026-11-28',count:2},{date:'2026-11-29',count:1}],'2026-11-30'),2,'streak continues until the day ends');
console.log('PASS #18 learner-local day boundaries and streak');
console.log('ALL V19.1 AUDIT REGRESSION TESTS PASSED');
