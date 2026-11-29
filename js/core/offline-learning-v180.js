/* Offline-only learner snapshots. Shared v14 outbox is the authority for remote writes.
   Never put auth tokens, service keys or full user profiles in this database. */
const NAME='linguaos-v180-learning';const VERSION=1;
let promise;
const validOwner=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id);
const safeKey=(owner,language,kind)=>{if(!validOwner(owner)||!['de','en','fr','es','it'].includes(language)||!(/^(?:plan-[ABC][12]|exam-[ABC][12]|attempts|placement|speech)$/.test(kind)))throw Error('Invalid offline key');return `${owner}:${language}:${kind}`};
function openDb(){if(!('indexedDB'in globalThis))return Promise.reject(Error('IndexedDB unavailable'));
 if(promise)return promise;
 promise=new Promise((resolve,reject)=>{const request=indexedDB.open(NAME,VERSION);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('learning'))request.result.createObjectStore('learning')};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>{promise=null;reject(request.error||Error('IndexedDB failed'))};
  request.onblocked=()=>{promise=null;reject(Error('Close other tabs to upgrade offline storage'))};
 });return promise;
}
async function transaction(mode,operation){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction('learning',mode);const store=tx.objectStore('learning');let result;
  try{result=operation(store)}catch(e){tx.abort();reject(e);return}
  tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Offline operation aborted'));
 });}
export async function saveLearning(owner,language,kind,value){const key=safeKey(owner,language,kind);const text=JSON.stringify(value);
 if(text.length>500_000)throw Error('Offline record too large');
 await transaction('readwrite',store=>store.put({value,updatedAt:new Date().toISOString()},key));return true;
}
export async function readLearning(owner,language,kind){const key=safeKey(owner,language,kind);const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction('learning','readonly'),r=tx.objectStore('learning').get(key);r.onsuccess=()=>resolve(r.result?.value??null);r.onerror=()=>reject(r.error)});}
export async function offlineReport(){const cacheAvailable=typeof caches!=='undefined';const storage=await navigator.storage?.estimate?.().catch(()=>null);
 return {online:navigator.onLine!==false,hasIndexedDB:'indexedDB'in globalThis,hasWorker:'serviceWorker'in navigator,cacheAvailable,
  usage:storage?.usage||0,quota:storage?.quota||0};
}
export async function offlineLevel(level,onProgress=()=>{}){
 if(!['A1','A2','B1','B2','C1','C2'].includes(level))throw Error('Invalid level');
 if(!('caches' in globalThis))throw Error('Offline cache unavailable');
 if(navigator.onLine===false)throw Error('Internet connection is required for initial download');
 const cache=await caches.open('linguaos-offline-levels-v182');
 const paths=[`data/german/${level}.json`,`data/german/lessons-${level}.json`,'data/german/curriculum-v16.json','data/german/placement-v18.json'];
 let done=0;
 for(const path of paths){const request=new Request(new URL(path,location.href),{credentials:'same-origin'});
  const response=await fetch(request,{cache:'reload'});if(!response.ok)throw Error('Download failed: '+path);
  await cache.put(request,response.clone());onProgress(++done,paths.length);
 }
 return {level,files:paths.length};
}
