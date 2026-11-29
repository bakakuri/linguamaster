// Simulated network + IndexedDB integration. This does NOT authenticate a live account.
// Run: node tests/sync-v14-4.mjs
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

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
  state.events.set(payload.id,payload);return response([]);
 }
 throw Error('Unexpected mocked endpoint '+path+' '+method);
};

const api=await import('../js/core/supabase.js');
const {scheduleSrs}=await import('../js/core/srs.js');
const outbox=await import('../js/core/offline-outbox.js');
await api.loginSupabase('tester@example.com','password123');
assert.equal(api.remoteUser()?.id,owner.id);
assert.equal(api.remoteProfile()?.target_language,'de');
console.log('PASS sign-in and profile, IndexedDB session');

await api.saveWordProgress('de','test-A',{favorite:true});
await api.saveSrsReview('de','test-A',scheduleSrs({},2));
await api.flushOutbox();
assert.equal(state.words.get('de:test-A').favorite,true);
assert.equal(state.words.get('de:test-A').review_count,1);
assert.equal(state.words.get('de:test-A').learned,true);
console.log('PASS independent favorite/SRS, atomic review');

navigator.onLine=false;
const a=scheduleSrs({},3,Date.now());
await api.saveSrsReview('de','offline-word',a);
await api.completeLessonRemote('de','A1',4);
assert.equal((await api.pendingOperations()).length,2);
assert.equal(state.words.has('de:offline-word'),false);
// Outbox is persistent until flush; new auth module instances use the same IDB records.
const saved=(await outbox.pending(owner.id)).map(x=>x.seq);
assert.equal(saved.length,2);
navigator.onLine=true;
state.transientFail=true;
await api.flushOutbox();
assert.equal((await api.pendingOperations()).length,2,'failed network must retain outbox');
await api.flushOutbox();
assert.equal((await api.pendingOperations()).length,0);
assert.equal(state.words.get('de:offline-word').last_grade,3);
assert.equal(state.lessons.get('de:A1:4'),true);
console.log('PASS offline persistence, transient failure, retry and atomic lesson');

const old='2026-09-01T08:00:00Z',newer='2026-09-02T08:00:00Z';
const rnew={p_operation_id:randomUUID(),p_language:'de',p_word_id:'devices',p_grade:0,p_reviewed_at:newer};
const rold={p_operation_id:randomUUID(),p_language:'de',p_word_id:'devices',p_grade:2,p_reviewed_at:old};
const rpc=async(name,body)=>{const r=await fetch('https://olxszpilfdyezbxqgjio.supabase.co/rest/v1/rpc/'+name,{method:'POST',body:JSON.stringify(body)});return r.json()};
await rpc('lm_apply_word_review',rnew);await rpc('lm_apply_word_review',rold);
assert.equal(state.words.get('de:devices').review_count,2);
assert.equal(state.words.get('de:devices').learned,false);
const beforeReplay=state.events.size;
await rpc('lm_apply_word_review',rold);
assert.equal(state.words.get('de:devices').review_count,2);
assert.equal(state.events.size,beforeReplay);
console.log('PASS out-of-order device reviews, duplicate replay');
const f1={p_operation_id:randomUUID(),p_language:'de',p_word_id:'devices',p_favorite:true,p_expected_revision:0};
const a1=await rpc('lm_set_word_favorite_v2',f1);
assert.equal(a1.status,'applied');
assert.equal((await rpc('lm_set_word_favorite_v2',f1)).status,'already_applied');
const fOld={p_operation_id:randomUUID(),p_language:'de',p_word_id:'devices',p_favorite:false,p_expected_revision:0};
assert.equal((await rpc('lm_set_word_favorite_v2',fOld)).status,'conflict');
assert.equal(state.words.get('de:devices').favorite,true);
assert.equal(state.words.get('de:devices').review_count,2);
console.log('PASS server-version favorite CAS, idempotency, no SRS overwrite');

const before=state.events.size;
const l1={p_operation_id:randomUUID(),p_language:'de',p_level:'A1',p_lesson_id:'10'};
const l2={...l1,p_operation_id:randomUUID()};
assert.equal((await rpc('lm_complete_lesson_once',l1)).new_completion,true);
assert.equal((await rpc('lm_complete_lesson_once',l2)).new_completion,false);
assert.equal(state.events.size,before+1);
console.log('PASS concurrent lesson retries do not duplicate XP');

// Conflicting offline favorite should be parked, not silently override a remote update.
await api.fetchWordProgress('de');
navigator.onLine=false;
await api.saveWordProgress('de','devices',{favorite:false}); // expected revision 1
assert.equal((await api.pendingOperations()).length,1);
navigator.onLine=true;
await rpc('lm_set_word_favorite_v2',{p_operation_id:randomUUID(),p_language:'de',p_word_id:'devices',p_favorite:true,p_expected_revision:1});
await api.flushOutbox();
assert.equal((await api.pendingOperations()).length,0);
assert.equal((await api.favoriteConflicts()).length,1);
assert.equal(state.words.get('de:devices').favorite,true);
console.log('PASS 2-device conflict quarantined, other outbox records can continue');
const [issue]=await api.favoriteConflicts();
await api.resolveFavoriteConflict(issue.seq,true); // explicit local overwrite after re-reading remote revision
await api.flushOutbox();
assert.equal((await api.favoriteConflicts()).length,0);
assert.equal(state.words.get('de:devices').favorite,false);
console.log('PASS explicit human conflict resolution on server revision');

// V14.3 legacy favorites may not override the present server state; review required.
await outbox.enqueue(owner.id,[
 {method:'POST',table:'lm_word_progress',body:{user_id:owner.id,language:'de',word_id:'legacy-word',favorite:true,learned:true,last_grade:2,last_reviewed_at:new Date().toISOString()},prefer:'resolution=merge-duplicates,return=minimal'},
 {method:'POST',table:'lm_word_reviews',body:{id:randomUUID(),user_id:owner.id,language:'de',word_id:'legacy-word',grade:2,reviewed_at:new Date().toISOString()},prefer:'resolution=ignore-duplicates,return=minimal'},
 {method:'POST',table:'lm_study_events',body:{id:randomUUID(),user_id:owner.id,language:'de',event_type:'word_reviewed'},prefer:'resolution=ignore-duplicates,return=minimal'}
]);
await api.flushOutbox();
assert.equal((await api.pendingOperations()).length,0);
assert.equal((await api.favoriteConflicts()).length,1);
assert.equal(state.words.get('de:legacy-word').review_count,1);
const [oldIssue]=await api.favoriteConflicts();
await api.resolveFavoriteConflict(oldIssue.seq,false); // keep server
assert.equal((await api.favoriteConflicts()).length,0);
console.log('PASS legacy favorite is quarantined, review event preserved');

const rows=await api.fetchWordProgress('de');
assert.ok(rows.some(r=>r.word_id==='test-A'&&r.learned&&r.favorite));
const lessons=await api.fetchLessonProgress('de','A1');
assert.ok(lessons.some(r=>r.lesson_id==='4'&&r.progress_percent===100));
await api.logoutSupabase();
assert.equal(api.remoteUser(),null);
console.log('PASS progress fetch and sign-out');
console.log('ALL V14.6 INTEGRATION TESTS PASSED. RPC calls:',state.calls.filter(x=>x.path.includes('/rpc/')).length);
