// V14.3: durable per-account IndexedDB outbox. No auth tokens are stored here.
// Writes are committed to IndexedDB before they are considered locally saved.
const NAME='linguamaster-study-outbox-v143';
const VERSION=2;
let openPromise;
const inFlight=new Map();
function db(){
 if(!('indexedDB' in globalThis))return Promise.reject(Error('Offline storage is unavailable'));
 if(openPromise)return openPromise;
 openPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open(NAME,VERSION);
  req.onupgradeneeded=()=>{
   const database=req.result;
   if(!database.objectStoreNames.contains('operations')){
    const store=database.createObjectStore('operations',{keyPath:'seq',autoIncrement:true});
    store.createIndex('by_owner','owner',{unique:false});
   }
   if(!database.objectStoreNames.contains('snapshots'))database.createObjectStore('snapshots');
   if(!database.objectStoreNames.contains('conflicts')){
    const store=database.createObjectStore('conflicts',{keyPath:'seq'});
    store.createIndex('by_owner','owner',{unique:false});
   }
  };
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>{openPromise=null;reject(req.error||Error('IndexedDB could not open'))};
  req.onblocked=()=>{openPromise=null;reject(Error('Close other tabs to upgrade offline storage'))};
 });
 return openPromise;
}
function transact(storeName,mode,executor){
 return db().then(database=>new Promise((resolve,reject)=>{
  const tx=database.transaction(storeName,mode),store=Array.isArray(storeName)?tx.objectStore(storeName[0]):tx.objectStore(storeName);
  let result;
  try{result=executor(store)}catch(error){tx.abort();reject(error);return}
  tx.oncomplete=()=>resolve(result);
  tx.onerror=()=>reject(tx.error||Error('IndexedDB transaction failed'));
  tx.onabort=()=>reject(tx.error||Error('Offline write was aborted'));
 }));
}
export async function enqueue(owner,items){
 if(!owner||!items?.length)throw Error('Offline queue requires account and data');
 await transact('operations','readwrite',store=>{
  for(const item of items){
   if(!item||!['POST','PATCH','DELETE'].includes(item.method))throw Error('Invalid mutation');
   store.add({owner,method:item.method,table:item.table,filter:item.filter||'',body:item.body,prefer:item.prefer||'',created_at:new Date().toISOString()});
  }
 });
 announce(owner);return {queued:items.length};
}
async function ownedRows(storeName,owner){
 if(!owner)return [];
 const database=await db();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction(storeName,'readonly');
  const request=tx.objectStore(storeName).index('by_owner').getAll(owner);
  request.onsuccess=()=>resolve((request.result||[]).sort((a,b)=>a.seq-b.seq));
  request.onerror=()=>reject(request.error);
 });
}
export const pending=owner=>ownedRows('operations',owner);
export const conflicts=owner=>ownedRows('conflicts',owner);
// V15.6: Commit a conflict decision in ONE IndexedDB transaction.
// If the tab closes during commit, both stores roll back together.
export async function commitConflictDecision(owner,seq,mutation=null){
 if(!owner||!Number.isInteger(Number(seq)))throw Error('Invalid conflict decision');
 if(mutation && (mutation.method!=='POST'||mutation.table!=='rpc/lm_set_word_favorite_v2'))
  throw Error('Unsupported conflict replacement');
 const database=await db();
 await new Promise((resolve,reject)=>{
  const tx=database.transaction(['operations','conflicts'],'readwrite');
  const operations=tx.objectStore('operations');
  const issues=tx.objectStore('conflicts');
  const req=issues.get(Number(seq));
  req.onsuccess=()=>{
   if(!req.result||req.result.owner!==owner){tx.abort();return}
   if(mutation)operations.add({owner,method:mutation.method,table:mutation.table,
    filter:mutation.filter||'',body:mutation.body,prefer:mutation.prefer||'',
    created_at:new Date().toISOString()});
   issues.delete(Number(seq));
  };
  req.onerror=()=>tx.abort();
  tx.oncomplete=()=>resolve();
  tx.onerror=()=>reject(tx.error||Error('Conflict transaction failed'));
  tx.onabort=()=>reject(Error('Conflict was not found or transaction aborted'));
 });
 announce(owner);return {resolved:true,queued:!!mutation};
}
export async function removeConflict(owner,seq){
 const item=(await conflicts(owner)).find(x=>x.seq===Number(seq));
 if(!item)throw Error('კონფლიქტი ვერ მოიძებნა ამ ანგარიშისთვის');
 await transact('conflicts','readwrite',store=>store.delete(item.seq));
 announce(owner);return item;
}
async function parkConflict(owner,item,error){
 await transact(['operations','conflicts'],'readwrite',store=>{
  const tx=store.transaction;
  tx.objectStore('conflicts').put({...item,reason:error.message||'Version conflict',
    remote:error.remote||{},conflicted_at:new Date().toISOString()});
  tx.objectStore('operations').delete(item.seq);
 });
 document.dispatchEvent(new CustomEvent('linguamaster-sync-conflict',
  {detail:{owner,wordId:item.body?.p_word_id||'',language:item.body?.p_language||''}}));
}

async function remove(seq){await transact('operations','readwrite',store=>store.delete(seq))}
export async function writeSnapshot(owner,name,value){
 if(!owner||!name)return;
 await transact('snapshots','readwrite',store=>store.put({value,stored_at:Date.now()},owner+':'+name));
}
export async function readSnapshot(owner,name){
 if(!owner||!name)return null;
 const database=await db();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction('snapshots','readonly'),request=tx.objectStore('snapshots').get(owner+':'+name);
  request.onsuccess=()=>resolve(request.result?.value??null);
  request.onerror=()=>reject(request.error);
 });
}
function announce(owner,error=''){
 if(!owner)return;
 Promise.all([pending(owner),conflicts(owner)]).then(([rows,issues])=>document.dispatchEvent(new CustomEvent('linguamaster-outbox-status',
  {detail:{pending:rows.length,conflicts:issues.length,error}}))).catch(()=>{});
}
export async function flush(owner,sender){
 if(!owner||typeof sender!=='function')return 0;
 if(inFlight.has(owner))return inFlight.get(owner);
 const task=(async()=>{
  let completed=0;
  for(;;){
   const batch=await pending(owner);
   if(!batch.length)break;
   for(const item of batch){
    try{await sender(item);await remove(item.seq);completed++;announce(owner)}
    catch(error){
     if(error?.code==='LM_CONFLICT'){
      await parkConflict(owner,item,error);announce(owner,'რჩეულების კონფლიქტი — პარამეტრებში გადაწყვიტე');
      continue;
     }
     announce(owner,error?.message||'Offline sync failed');return completed;
    }
   }
  }
  announce(owner);return completed;
 })();
 inFlight.set(owner,task);
 try{return await task}finally{if(inFlight.get(owner)===task)inFlight.delete(owner)}
}
export function refreshOutboxStatus(owner){announce(owner)}
