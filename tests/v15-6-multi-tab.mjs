// V15.6: two tab-like module instances, shared IndexedDB, Web Locks, and mocked RLS network.
// No real account is accessed and no remote records are changed.
import assert from 'node:assert/strict';
const DB={auth:new Map(),operations:new Map(),snapshots:new Map(),conflicts:new Map()};
let sequence=1,authWrites=0,lockCount=0;
const requestResult=(value)=>{const r={result:value};queueMicrotask(()=>r.onsuccess?.());return r};
const database={objectStoreNames:{contains:k=>k in DB},createObjectStore(name){DB[name]=new Map();return {createIndex(){}}},transaction(names,mode){
 const tx={oncomplete:null,onerror:null,onabort:null};
 tx.objectStore=name=>({
  get(key){return requestResult(DB[name].get(key))},
  put(value,key){const k=key??value.seq;DB[name].set(k,value);return requestResult(k)},
  add(value){const k=name==='operations'?sequence++:(value.seq??sequence++);DB[name].set(k,{...value,...(name==='operations'?{seq:k}:{})});return requestResult(k)},
  delete(key){DB[name].delete(key);return requestResult(undefined)},
  index(){return {getAll(owner){return requestResult([...DB[name].values()].filter(v=>v.owner===owner))}}},
  get transaction(){return tx}
 });
 const base=tx.objectStore;tx.objectStore=name=>{const store=base(name);if(name==='auth'){
  const p=store.put.bind(store);store.put=(...args)=>{authWrites++;return p(...args)};
 }return store};
 setTimeout(()=>tx.oncomplete?.(),2);return tx;
 },close(){}};
globalThis.indexedDB={open(){const r={result:database};setTimeout(()=>{r.onupgradeneeded?.();r.onsuccess?.()},0);return r}};
const bcByName=new Map();
class FakeChannel{
 constructor(name){this.name=name;const arr=bcByName.get(name)||[];arr.push(this);bcByName.set(name,arr)}
 postMessage(data){for(const other of bcByName.get(this.name)||[])if(other!==this)queueMicrotask(()=>other.onmessage?.({data}))}
 close(){};
}
const lockQueue=new Map();
const lockApi={request(name,callback){lockCount++;const before=lockQueue.get(name)||Promise.resolve();const next=before.catch(()=>{}).then(()=>callback());lockQueue.set(name,next.catch(()=>{}));return next}};
globalThis.window={BroadcastChannel:FakeChannel,addEventListener(){}};
const observed=[];globalThis.document={addEventListener(){},dispatchEvent(event){observed.push(event.type);return true},hidden:false};
globalThis.CustomEvent=class{constructor(type,args){this.type=type;this.detail=args?.detail}};
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true,locks:lockApi}});
globalThis.location={origin:'https://linguamaster.test',pathname:'/',hash:''};
globalThis.sessionStorage={getItem(){return null},setItem(){},removeItem(){}};
const owner={id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',email:'example@invalid.test',user_metadata:{display_name:'Testing'}};
const srv={passwordLogins:0,refreshes:0,profile:null,words:new Map(),favorites:new Map(),requests:[],online:true};
const response=(data,code=200)=>new Response(JSON.stringify(data),{status:code,headers:{'content-type':'application/json'}});
globalThis.fetch=async(url,opts={})=>{
 if(!srv.online)throw new TypeError('Failed to fetch');
 const u=new URL(url),path=u.pathname,method=opts.method||'GET',payload=opts.body?JSON.parse(opts.body):{};
 const bearer=opts.headers?.Authorization||'';
 srv.requests.push({path,method,bearer,payload});
 if(path==='/auth/v1/token'&&u.searchParams.get('grant_type')==='password'){
  srv.passwordLogins++;return response({access_token:'access-'+srv.passwordLogins,refresh_token:'refresh-'+srv.passwordLogins,expires_in:3600,user:owner});
 }
 if(path==='/auth/v1/token'&&u.searchParams.get('grant_type')==='refresh_token'){
  srv.refreshes++;return response({access_token:'access-refresh-'+srv.refreshes,refresh_token:'rotated-'+srv.refreshes,expires_in:3600,user:owner});
 }
 if(path==='/auth/v1/user')return response(owner);
 if(path==='/auth/v1/logout')return response({});
 if(path==='/rest/v1/lm_profiles'){
  if(method==='GET')return response(srv.profile?[srv.profile]:[]);
  if(method==='POST'){srv.profile=payload;return response([payload])}
  if(method==='PATCH'){srv.profile={...srv.profile,...payload};return response([])}
 }
 if(path==='/rest/v1/lm_word_progress'){
  const lang=u.searchParams.get('language')?.replace('eq.','');
  const word=u.searchParams.get('word_id')?.replace('eq.','');
  return response([...srv.words.entries()].filter(([key])=>key.startsWith(lang+':')&&(!word||key===lang+':'+word)).map(([key,value])=>({word_id:key.split(':')[1],...value})));
 }
 if(path==='/rest/v1/rpc/lm_set_word_favorite_v2'){
  const k=payload.p_language+':'+payload.p_word_id,row=srv.words.get(k)||{favorite:false,favorite_revision:0};
  if(srv.favorites.has(payload.p_operation_id))return response({status:'already_applied',revision:row.favorite_revision,favorite:row.favorite});
  if((row.favorite_revision||0)!==payload.p_expected_revision)return response({status:'conflict',favorite:row.favorite,revision:row.favorite_revision});
  row.favorite=payload.p_favorite;row.favorite_revision=(row.favorite_revision||0)+1;srv.words.set(k,row);srv.favorites.set(payload.p_operation_id,true);
  return response({status:'applied',revision:row.favorite_revision,favorite:row.favorite});
 }
 if(path==='/functions/v1/lm-writing-feedback'){
  if(bearer==='Bearer access-1'||(bearer==='Bearer access-2'&&srv.forceExpiry))return response({message:'JWT expired'},401);
  return response({protocol:'linguaos-assessment.v1',status:'ready',text_received:false,patterns:47});
 }
 throw Error('Unexpected endpoint '+path+' method='+method);
};
const apiA=await import('../js/core/supabase.js?tab=A');
const apiB=await import('../js/core/supabase.js?tab=B');
await apiA.loginSupabase(owner.email,'secret'); 
await apiB.loginSupabase(owner.email,'secret');
// Deliver cross-tab notifications, then keep A's stale access until check, a race Web Locks must resolve.
await new Promise(r=>setTimeout(r,15));

await apiA.checkWritingService();

assert.equal(srv.refreshes,0,'A should adopt shared IndexedDB refresh token from B rather than rotate it');
assert.equal(srv.requests.filter(x=>x.path.includes('lm-writing-feedback')).at(-1)?.bearer,'Bearer access-2');
assert.ok(lockCount>=1,'auth-refresh must use a Web Lock');
console.log('PASS two tab clients reuse shared rotated session without concurrent refresh');
// Both tabs simultaneously see access-2 expired; only ONE should rotate the token.
srv.forceExpiry=true;
const [readyA,readyB]=await Promise.all([apiA.checkWritingService(),apiB.checkWritingService()]);
assert.equal(readyA.status,'ready');assert.equal(readyB.status,'ready');
assert.equal(srv.refreshes,1,'refresh-token rotation must be serialized across two tabs');
assert.equal(DB.auth.get('session')?.refresh_token,'rotated-1');
console.log('PASS concurrent JWT expiry triggers one token refresh under a Web Lock');

// Two logical tabs share the outbox. The browser-wide lock serializes sends.
navigator.onLine=false;
await apiA.saveWordProgress('de','shared',{favorite:true});
assert.equal((await apiA.pendingOperations()).length,1);
navigator.onLine=true;
await Promise.all([apiA.flushOutbox(),apiB.flushOutbox()]);
assert.equal((await apiA.pendingOperations()).length,0);
assert.equal(srv.favorites.size,1);
assert.ok(lockCount>=3,'outbox lock should be used across both tabs');
console.log('PASS simultaneous tabs send one queued mutation, using browser-wide queue lock');
// Remote change while offline must park conflict, not overwrite remote state.
await apiA.fetchWordProgress('de');
navigator.onLine=false;
await apiA.saveWordProgress('de','shared',{favorite:false});
const k='de:shared';srv.words.set(k,{favorite:true,favorite_revision:2});
navigator.onLine=true;await apiA.flushOutbox();
assert.equal((await apiA.favoriteConflicts()).length,1);
assert.equal(srv.words.get(k).favorite,true);
const conflict=(await apiA.favoriteConflicts())[0];
await apiA.resolveFavoriteConflict(conflict.seq,true);
assert.equal((await apiA.favoriteConflicts()).length,0);
await apiA.flushOutbox();
assert.equal(srv.words.get(k).favorite,false);
assert.equal((await apiA.pendingOperations()).length,0);
console.log('PASS server conflict quarantined; replacement committed and cleared atomically');
// Sign-out on tab B invalidates auth on A via a token-free BroadcastChannel event.
await apiB.logoutSupabase();
await new Promise(r=>setTimeout(r,25));
assert.equal(apiA.remoteUser(),null);
assert.ok(observed.includes('linguamaster-external-session-changed'));
assert.ok(authWrites>=4,'session writes must have been committed');
console.log('PASS cross-tab logout clears UI authentication without sharing JWT in messages');
console.log('ALL V15.6 MULTI-TAB MOCK TESTS PASSED');
