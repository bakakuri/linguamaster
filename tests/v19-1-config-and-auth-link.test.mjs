// V19.1: e-mail link tokens never silently replace a different signed-in account (#11),
// plus static guards for the configuration-level fixes (#2 #4 #6 #8 #14 #16 #17).
// Run: node tests/v19-1-config-and-auth-link.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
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


const accounts={'token-owner':{id:'00000000-0000-4000-8000-0000000000aa',email:'me@example.ge'},
 'token-attacker':{id:'00000000-0000-4000-8000-0000000000bb',email:'attacker@example.ge'}};
let replaced=[];
globalThis.history={replaceState(_s,_t,url){replaced.push(url);location.hash=url.slice(url.indexOf('#'))}};
globalThis.fetch=async(url,options={})=>{
 const path=new URL(url).pathname,token=(options.headers?.Authorization||'').replace('Bearer ','');
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
 if(path==='/auth/v1/user')return accounts[token]?json(accounts[token]):json({msg:'invalid JWT'},401);
 if(path==='/rest/v1/lm_profiles')return json([{user_id:accounts[token]?.id,target_language:'de'}]);
 return json([]);
};
// The owner is already signed in on this device.
stores.auth.set('session',{access_token:'token-owner',refresh_token:'rt-owner',expires_at:Math.floor(Date.now()/1000)+3600,user:accounts['token-owner']});

// Case 1: attacker link, user presses "Cancel" in the confirmation dialog.
location.hash='#access_token=token-attacker&refresh_token=rt-attacker&expires_in=3600&type=signup';
let asked='';globalThis.confirm=message=>{asked=message;return false};
const first=await import('../js/core/supabase.js?case=cancel');
await first.initializeSupabase();
assert.ok(asked.includes('attacker@example.ge')&&asked.includes('me@example.ge'),'confirmation must name both accounts');
assert.equal(first.remoteUser()?.id,accounts['token-owner'].id,'foreign link replaced the signed-in account');
assert.ok(!location.hash.includes('access_token'),'tokens must be removed from the address bar');
assert.equal(stores.auth.get('session').refresh_token,'rt-owner');
console.log('PASS #11 foreign e-mail link is refused when the user cancels');

// Case 2: the user confirms (e.g. really switching accounts) and sees which account is active.
location.hash='#access_token=token-attacker&refresh_token=rt-attacker&expires_in=3600&type=signup';
globalThis.confirm=()=>true;
const second=await import('../js/core/supabase.js?case=accept');
await second.initializeSupabase();
assert.equal(second.remoteUser()?.id,accounts['token-attacker'].id);
assert.equal(second.takeCallbackAccount(),'attacker@example.ge','the active account must be announced');
assert.equal(second.takeCallbackAccount(),null,'announcement is shown once');
console.log('PASS #11 confirmed link switches account and announces its e-mail');

// Static configuration guards
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const csp=JSON.parse(read('vercel.json')).headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
for(const directive of ['img-src','media-src'])
 assert.match(csp,new RegExp(directive+"[^;]*https://olxszpilfdyezbxqgjio\\.supabase\\.co"),directive+' must allow Supabase Storage (#2)');
console.log('PASS #2 CSP allows signed Studio media');
assert.match(read('js/app.js'),/if\(d\.level&&!d\.action\)/,'#4 level switcher must not swallow action buttons');
console.log('PASS #4 admin edit buttons reach their handler');
const keyFiles=[];(function walk(dir){for(const e of fs.readdirSync(new URL('../'+dir,import.meta.url),{withFileTypes:true})){
 const p=dir+'/'+e.name;if(e.isDirectory())walk(p);else if(/\.(m?js|html|json)$/.test(e.name)&&read(p).includes('sb_publishable_'))keyFiles.push(p)}})('js');
assert.deepEqual(keyFiles,['js/config.js'],'#6 the publishable key must live only in js/config.js');
assert.ok(!/sb_secret_\w{6,}|service_role["']?\s*[:=]/.test(read('js/config.js')),'never a secret key in the browser');
for(const old of ['2ey5iQiT','gzugaeifjx3K','ezqyjcfngcpfeikzdqcu'])assert.ok(!read('js/config.js').includes(old),'#6 an old project key/URL must not come back');
console.log('PASS #6 one configuration file, no old or secret key');
const sw=read('sw.js');
assert.match(sw,/NAVIGATION_TIMEOUT=\d+/);assert.match(sw,/ASSET_TIMEOUT=\d+/);assert.match(sw,/withTimeout\(network,ASSET_TIMEOUT\)/);
const core=JSON.parse(sw.match(/const CORE=(\[.*?\]);/s)[1]);
for(const p of core)if(p!=='./')assert.ok(fs.existsSync(new URL('../'+p.slice(2),import.meta.url)),'missing precached file '+p);
for(const p of ['./js/config.js','./js/core/learner-time.js'])assert.ok(core.includes(p),p+' must be precached');
console.log('PASS #8 service worker falls back to cache after a timeout; precache list is complete');
const pron=read('supabase/functions/lm-pronunciation-v186/index.ts');
assert.ok(pron.indexOf('validWav(audio)')<pron.indexOf("rpc('lm_pronunciation_quota_v186')"),'#16 validate before spending quota');
assert.ok(pron.includes('https://linguamaster.site')&&pron.includes('https://linguamaster-rx16.vercel.app'),'#16 both production origins');
assert.ok(pron.includes('function decodeReference'),'#16 malformed header must not crash');
const owner=read('supabase/functions/lm-owner-users-v190/index.ts');
assert.match(owner,/from\('lm_admin_roles'\)\.delete\(\)/,'#14 a ban removes the staff role');
console.log('PASS #14 #16 edge function guards');
const ignore=read('.vercelignore');
for(const p of ['ops','tests','supabase','sql','tools'])assert.match(ignore,new RegExp('^/?'+p+'/?$','m'),p+' must not be deployed (#17)');
console.log('PASS #17 operator files are not deployed');
console.log('ALL V19.1 CONFIG AND AUTH-LINK TESTS PASSED');
