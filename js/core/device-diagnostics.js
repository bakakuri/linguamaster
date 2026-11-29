// V15.6 Android/browser self-check. Report intentionally excludes credentials and identifiers.
import {apiHealthcheck,remoteUser,pendingOperations,favoriteConflicts,fetchDeviceDiagnostics,checkWritingService,testSyncRoundtrip} from './supabase.js';

const timeLimit=ms=>new Promise((_,reject)=>setTimeout(()=>reject(Error('შემოწმების დრო ამოიწურა')),ms));
const timed=(job,ms=11000)=>Promise.race([Promise.resolve().then(job),timeLimit(ms)]);
const secureOrigin=()=>location.protocol==='https:'||['127.0.0.1','localhost'].includes(location.hostname);
// Do not let an unexpected API error expose credentials, emails, identifiers,
// API URLs or free-form server diagnostics in a copyable device report.
export function redactDiagnostics(value){
 return String(value??'')
  .replace(/\bBearer\s+[^\s]+/gi,'Bearer [REDACTED]')
  .replace(/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]+\b/g,'[API_KEY]')
  .replace(/\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*\b/g,'[JWT]')
  .replace(/\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/gi,'[EMAIL]')
  .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,'[UUID]')
  .replace(/https?:\/\/[^\s]+/gi,'[URL]');
}
const cleanError=error=>redactDiagnostics(error?.message||'შეცდომა').slice(0,130);
const checks=[];
const make=(key,label,status,description)=>({key,label,status,description});

async function checkIdb(){
 if(!('indexedDB' in window))throw Error('IndexedDB არ არის ხელმისაწვდომი');
 const name='linguaos-device-check-v145';
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(name,1);
  req.onerror=()=>reject(req.error||Error('IndexedDB ვერ გაიხსნა'));
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('test'))req.result.createObjectStore('test')};
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('test','readwrite');
   const value=crypto.randomUUID();
   tx.objectStore('test').put(value,'probe');
   const get=tx.objectStore('test').get('probe');
   get.onsuccess=()=>{if(get.result!==value){db.close();reject(Error('IndexedDB შენახვა/წაკითხვა არ ემთხვევა'))}};
   get.onerror=()=>reject(get.error);
   tx.oncomplete=()=>{db.close();resolve('ჩაწერა და წაკითხვა წარმატებულია')};
   tx.onerror=()=>{db.close();reject(tx.error)};
  };
 });
}

async function checkPwa(){
 if(!('serviceWorker' in navigator))return make('pwa','ოფლაინ სისტემა','warning','ბრაუზერი Service Worker-ს არ უჭერს მხარს');
 const registration=await navigator.serviceWorker.getRegistration();
 if(!registration?.active)return make('pwa','ოფლაინ სისტემა','warning','Service Worker ჯერ არ გააქტიურებულა; ონლაინ გახსენი და განაახლე გვერდი');
 const cacheNames=('caches' in window)?await caches.keys():[];
 const a1=('caches' in window)?await caches.match(new URL('data/german/A1.json',location.href)):null;
 return make('pwa','ოფლაინ სისტემა',a1?'ok':'warning',
  `${registration.active.state}; ${cacheNames.length} ქეში; გერმანული A1 ${a1?'ქეშშია':'ჯერ არ არის ქეშში'}`);
}

export async function runDeviceChecks(onUpdate=()=>{}){
 const results=[],started=new Date().toISOString();
 async function step(key,label,fn){
  onUpdate({running:key,results:[...results]});
  try{const result=await timed(fn);results.push(result?.status?result:make(key,label,'ok',String(result||'მუშაობს')))}
  catch(error){results.push(make(key,label,'error',cleanError(error)))}
  onUpdate({running:null,results:[...results]});
 }
 results.push(make('origin','უსაფრთხო მისამართი',secureOrigin()?'ok':'warning',
  secureOrigin()?'HTTPS / localhost დაცული კონტექსტია':'გამოიყენე HTTPS ან localhost (ზოგი შესაძლებლობა დაიბლოკება)'));
 onUpdate({running:null,results:[...results]});
 await step('tabs','რამდენიმე ტაბის უსაფრთხოება',async()=>{
  const locks=typeof navigator.locks?.request==='function';
  const channel=typeof window.BroadcastChannel==='function';
  return make('tabs','რამდენიმე ტაბის უსაფრთხოება',locks&&channel?'ok':'warning',
   `Web Locks: ${locks?'მხარდაჭერილია':'არ არის'}; BroadcastChannel: ${channel?'მხარდაჭერილია':'არ არის'}. ${locks&&channel?'სესიასა და ოფლაინ რიგს ტაბებს შორის კოორდინაცია აქვს':'სინქრონიზაციისას გამოიყენე ერთი გახსნილი ტაბი'}`);
 });
 await step('idb','ადგილობრივი შენახვა',checkIdb);
 await step('pwa','ოფლაინ სისტემა',checkPwa);
 await step('api','Supabase ქსელური კავშირი',async()=>{
  const startedAt=performance.now();await apiHealthcheck();
  return `Supabase Auth პასუხობს · ${Math.round(performance.now()-startedAt)} ms`;
 });
 await step('writing-api','წერის შეფასების სერვისი',async()=>{
  if(!remoteUser())return make('writing-api','წერის შეფასების სერვისი','warning',
   'შედი ანგარიშში Edge Function-ის ავტორიზებული კავშირის შესამოწმებლად');
  const startedAt=performance.now();const ready=await checkWritingService();
  return make('writing-api','წერის შეფასების სერვისი','ok',
   `JWT დამოწმებულია; ${Number(ready.patterns)||0} წესობრივი ნიმუში · ${Math.round(performance.now()-startedAt)} ms. მომხმარებლის ტექსტი არ გაგზავნილა.`);
 });
 await step('roundtrip','Supabase ჩაწერა/წაკითხვა/წაშლა',async()=>{
  if(!remoteUser())return make('roundtrip','Supabase ჩაწერა/წაკითხვა/წაშლა','warning',
   'სატესტო ოპერაციისთვის საჭიროა ანგარიშში შესვლა');
  const start=performance.now();const value=await testSyncRoundtrip();
  const date=new Date(value.server_time);
  if(!Number.isFinite(date.getTime()))throw Error('სერვერის დრო არასწორია');
  return make('roundtrip','Supabase ჩაწერა/წაკითხვა/წაშლა','ok',
   `RLS-ით დაცული დროებითი ჩანაწერი შეიქმნა, წაიკითხა და წაიშალა · ${Math.round(performance.now()-start)} ms · სასწავლო პროგრესი არ შეცვლილა`);
 });
 await step('queue','გასაგზავნი რიგი',async()=>{
  if(!remoteUser())return make('queue','გასაგზავნი რიგი','warning','შედი ანგარიშში რიგის შესამოწმებლად');
  const [queue,issues]=await Promise.all([pendingOperations(),favoriteConflicts()]);
  return make('queue','გასაგზავნი რიგი',queue.length||issues.length?'warning':'ok',
   `${queue.length} გასაგზავნი ცვლილება · ${issues.length} გადასაწყვეტი კონფლიქტი${queue.length||issues.length?' — ჯერ არ წაშალო ბრაუზერის მონაცემები':''}`);
 });
 await step('private','ანგარიში, RLS და პროგრესი',async()=>{
  if(!remoteUser())return make('private','ანგარიში, RLS და პროგრესი','warning','სერვერის მომხმარებლის ტესტისთვის შესვლა აუცილებელია');
  const source=await fetchDeviceDiagnostics();
  if(!source?.authenticated)throw Error('Supabase-მა მომხმარებელი ვერ დაადასტურა');
  const clockDelta=Math.abs(new Date(source.server_time).getTime()-Date.now());
  if(!Number.isFinite(clockDelta))throw Error('სერვერის დრო ვერ წავიკითხეთ');
  return make('private','ანგარიში, RLS და პროგრესი',clockDelta>300000?'warning':'ok',
   `ონლაინ ანგარიში დამოწმებულია; ბაზა: ${source.word_progress_count||0} სიტყვა, ${source.review_count||0} გამეორება, ${source.lesson_count||0} გაკვეთილი; საათის სხვაობა ${Math.round(clockDelta/1000)} წმ`);
 });
 const report={app:'LinguaOS V15.6',date:started,online:navigator.onLine!==false,
  browserWidth:window.innerWidth,checks:results};
 return report;
}
export function reportText(report){
 const lines=[`LinguaOS V15.6 დიაგნოსტიკა`, `თარიღი: ${report.date}`,`ქსელი: ${report.online?'ონლაინ':'ოფლაინ'}`,`ეკრანის სიგანე: ${report.browserWidth}px`,
  ...report.checks.map(c=>`${c.status==='ok'?'OK':c.status==='warning'?'ყურადღება':'შეცდომა'} | ${redactDiagnostics(c.label)}: ${redactDiagnostics(c.description)}`)];
 return lines.join('\n');
}
