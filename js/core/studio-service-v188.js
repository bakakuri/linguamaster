// LinguaOS V18.8 · Supabase-backed Studio. No service key/browser administrator bypass.
import {adminQuery,remoteUser,storageRequest,SUPABASE_URL} from './supabase.js';
import {isAdmin,isOwner} from './admin-api-v171.js';
import {normalizeDocument,classifyMedia,normalizeTheme,validateWordImport} from './studio-data-v188.js';
const logged=()=>{const id=remoteUser()?.id;if(!id)throw Error('გთხოვ, შედი ანგარიშში');return id};
const staff=()=>{if(!isAdmin())throw Error('საჭიროა რედაქტორის როლი');return logged()};
const owner=()=>{if(!isOwner())throw Error('ეს მოქმედება მხოლოდ დამაარსებლისთვისაა');return logged()};
const same=(id)=>{if(remoteUser()?.id!==id)throw Error('ანგარიში შეიცვალა. მოქმედება შეწყვეტილია');};
const ID=x=>/^[a-f0-9-]{36}$/i.test(String(x||''));
const url=id=>encodeURIComponent(id);
export async function listDocuments({kind='',level='',published=false,limit=100,offset=0}={}){
 const id=logged();let filter=`?select=id,kind,level,title,body,status,version,updated_at,created_at&language=eq.de&order=updated_at.desc&limit=${Math.min(limit,200)}&offset=${Math.max(0,Math.floor(Number(offset)||0))}`;
 if(kind)filter+=`&kind=eq.${encodeURIComponent(kind)}`;
 if(level)filter+=`&level=eq.${encodeURIComponent(level)}`;
 if(published)filter+='&status=eq.published';
 const rows=await adminQuery('lm_studio_documents',{filter});same(id);return rows||[];
}
export async function getDocument(id){if(!ID(id))throw Error('დოკუმენტის ID არასწორია');const rows=await adminQuery('lm_studio_documents',{filter:`?select=*&id=eq.${url(id)}&limit=1`});return rows?.[0]||null}
export async function saveDocument(doc){
 const userId=staff(),normalized=normalizeDocument(doc);
 if(doc.id&&ID(doc.id)){
  // Optimistic version condition prevents a second editor silently overwriting changes.
  const rows=await adminQuery('lm_studio_documents',{method:'PATCH',filter:`?id=eq.${url(doc.id)}&version=eq.${Number(doc.version)||1}&select=*`,body:{...normalized,updated_by:userId},prefer:'return=representation'});
  same(userId);if(!rows?.length)throw Error('დოკუმენტი შეიცვალა სხვა რედაქტორის მიერ; ხელახლა გახსენი');return rows[0];
 }
 const rows=await adminQuery('lm_studio_documents',{method:'POST',filter:'?select=*',body:{...normalized,created_by:userId,updated_by:userId},prefer:'return=representation'});same(userId);return rows?.[0];
}
export async function mediaList(){const id=logged();const rows=await adminQuery('lm_media_assets',{filter:'?select=id,path,filename,mime_type,bytes,alt_text,is_published,created_at&order=created_at.desc&limit=100'});same(id);return rows||[]}
export async function mediaUpload(file,altText=''){
 const id=staff(),m=classifyMedia(file),path=`${id}/${crypto.randomUUID()}.${m.extension}`;
 await storageRequest(`/object/linguaos-media/${path}`,{method:'POST',file,headers:{'x-upsert':'false','Content-Type':m.mime}});same(id);
 try{
  const rows=await adminQuery('lm_media_assets',{method:'POST',filter:'?select=*',body:{path,filename:String(file.name).slice(0,160).replace(/[<>]/g,''),mime_type:m.mime,bytes:m.bytes,alt_text:String(altText).slice(0,250).replace(/[<>]/g,''),created_by:id},prefer:'return=representation'});
  same(id);return rows?.[0];
 }catch(error){await storageRequest(`/object/linguaos-media/${path}`,{method:'DELETE'}).catch(()=>{});throw error}
}
export async function mediaPublished(id,published){staff();if(!ID(id))throw Error('არასწორი ფაილი');return adminQuery('lm_media_assets',{method:'PATCH',filter:`?id=eq.${url(id)}`,body:{is_published:!!published},prefer:'return=representation'})}
export async function mediaDelete(asset){
 const ownerId=owner();if(!ID(asset?.id)||!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(png|jpg|webp|mp3|wav|ogg|m4a|mp4|webm)$/i.test(asset.path))throw Error('ფაილის ID ან მისამართი არასწორია');
 // Mark private before removing actual bytes; do not delete metadata first.
 await mediaPublished(asset.id,false);same(ownerId);
 try{await storageRequest(`/object/linguaos-media/${asset.path}`,{method:'DELETE'});same(ownerId)}
 catch(error){if(error.httpStatus!==404)throw Error('ფაილის წაშლა ვერ დასრულდა: ფაილი დამალულია, სცადე ხელახლა. '+error.message)}
 const rows=await adminQuery('lm_media_assets',{method:'DELETE',filter:`?id=eq.${url(asset.id)}&select=id`,prefer:'return=representation'});same(ownerId);
 if(!rows?.length)throw Error('ფაილის მეტამონაცემის წაშლა დასაზუსტებელია');
 return {deleted:true};
}
export async function mediaSignedUrl(path){
 if(typeof path!=='string'||!/^[a-f0-9-]{36}\/[a-f0-9-]{36}\.(png|jpg|webp|mp3|wav|ogg|m4a|mp4|webm)$/i.test(path))throw Error('ფაილის მისამართი არასწორია');
 const result=await storageRequest(`/object/sign/linguaos-media/${path}`,{method:'POST',json:{expiresIn:300}});
 const fragment=result?.signedURL||result?.signedUrl;
 if(!fragment||!/^\//.test(fragment))throw Error('ფაილის უსაფრთხო მისამართი ვერ მიიღეს');
 return fragment.startsWith('/storage/v1/')?SUPABASE_URL+fragment:SUPABASE_URL+'/storage/v1'+fragment;
}
export async function loadTheme(){const rows=await adminQuery('lm_studio_theme',{filter:'?select=tokens&id=eq.main&limit=1'});return normalizeTheme(rows?.[0]?.tokens)}
export async function saveTheme(form){const id=owner(),tokens=normalizeTheme(form);const rows=await adminQuery('lm_studio_theme',{method:'PATCH',filter:'?id=eq.main&select=tokens',body:{tokens,updated_by:id},prefer:'return=representation'});same(id);if(!rows?.length)throw Error('თემის შენახვა ვერ მოხერხდა');return tokens}
export function applyTheme(tokens){
 if(typeof document==='undefined')return;
 const t=normalizeTheme(tokens),style=document.documentElement.style;
 style.setProperty('--studio-bg',t.background);style.setProperty('--studio-surface',t.surface);style.setProperty('--studio-text',t.text);
 style.setProperty('--studio-radius',t.radius+'px');style.setProperty('--studio-shadow',`0 8px ${t.shadow}px #72542320`);
 style.setProperty('--studio-speed',t.motion_speed.toFixed(2));
 style.setProperty('--studio-font-scale',t.font_scale.toFixed(2));style.setProperty('--studio-spacing',t.spacing.toFixed(2));
 style.setProperty('--studio-header-bg',t.header_background);style.setProperty('--studio-button-bg',t.button_background);
 style.setProperty('--studio-banner-radius',t.banner_radius+'px');style.setProperty('--studio-button-radius',t.button_radius+'px');
 style.setProperty('--studio-card-padding',t.card_padding+'px');style.setProperty('--studio-hover-lift',t.hover_lift+'px');
 style.setProperty('--studio-nav-scale',t.nav_scale.toFixed(2));
}
export async function bulkImportWords(raw,onProgress=()=>{}){
 const id=staff();if(!Array.isArray(raw)||!raw.length||raw.length>3500)throw Error('ერთ იმპორტში საჭიროა 1–3500 სიტყვა');
 const rows=raw.map(validateWordImport),keys=new Set();for(const r of rows){const k=r.level+':'+r.content_id;if(keys.has(k))throw Error('იმეორებს ID-ს: '+k);keys.add(k);r.updated_by=id}
 let n=0;for(let i=0;i<rows.length;i+=75){same(id);
  await adminQuery('lm_content_overrides',{method:'POST',filter:'?on_conflict=kind,language,level,content_id',body:rows.slice(i,i+75),prefer:'resolution=merge-duplicates,return=minimal'});
  n+=Math.min(75,rows.length-i);onProgress(n,rows.length);
 }return n;
}
export async function exportEditable(){
 const id=owner(),docs=[],assets=await mediaList(),overrides=[];
 for(let offset=0;offset<10000;offset+=200){const rows=await listDocuments({limit:200,offset});docs.push(...rows);if(rows.length<200)break;}
 for(const level of ['A1','A2','B1','B2','C1','C2']){
  for(let offset=0;offset<10000;offset+=1000){const r=await adminQuery('lm_content_overrides',{filter:`?select=kind,level,content_id,payload,is_published&language=eq.de&level=eq.${level}&limit=1000&offset=${offset}`})||[];overrides.push(...r);if(r.length<1000)break;}
 }
 same(id);return {type:'linguaos-content-export',version:1,created_at:new Date().toISOString(),note:'Content metadata export only; not a database or media-binary backup.',documents:docs,media_metadata:assets,overrides};
}
export async function bulkImportDocuments(raw,onProgress=()=>{}){
 const id=staff();if(!Array.isArray(raw)||raw.length>500)throw Error('ერთ იმპორტში მაქსიმუმ 500 გაკვეთილი/სავარჯიშო');
 const rows=raw.map(d=>({ ...normalizeDocument({...d,status:'draft'}), created_by:id,updated_by:id }));
 let done=0;for(let i=0;i<rows.length;i+=30){same(id);await adminQuery('lm_studio_documents',{method:'POST',body:rows.slice(i,i+30),prefer:'return=minimal'});done+=Math.min(30,rows.length-i);onProgress(done,rows.length)}return done;
}
export async function listTickets(){owner();return await adminQuery('lm_support_tickets',{filter:'?select=id,user_id,subject,message,status,admin_note,updated_at&order=updated_at.desc&limit=100'})||[]}
export async function saveTicket(id,status,note){owner();if(!ID(id)||!['open','in_progress','resolved'].includes(status))throw Error('სტატუსი არასწორია');return adminQuery('lm_support_tickets',{method:'PATCH',filter:`?id=eq.${url(id)}`,body:{status,admin_note:String(note).replace(/[<>]/g,'').slice(0,1000),updated_at:new Date().toISOString()},prefer:'return=representation'})}
export async function listErrors(){owner();return adminQuery('lm_client_errors',{filter:'?select=id,code,message,section,created_at&order=created_at.desc&limit=100'})}
export async function sendErrorReport(code,message='',section='admin'){
 const id=logged();return adminQuery('lm_client_errors',{method:'POST',body:{user_id:id,code:String(code).replace(/[^\w-]/g,'').slice(0,60),message:String(message).replace(/[<>]/g,'').slice(0,300),section:String(section).replace(/[^\w-]/g,'').slice(0,60)}});
}
export async function backupChecks(){owner();return adminQuery('lm_backup_checks',{filter:'?select=scope,status,description,occurred_at&order=occurred_at.desc&limit=30'})}
export async function logContentExport(){const id=owner();return adminQuery('lm_backup_checks',{method:'POST',body:{actor_id:id,scope:'content_export',status:'reported',description:'ვებსაიტიდან ექსპორტირებული კონტენტის JSON; არ მოიცავს მთელ მონაცემთა ბაზას'}})}
export async function checkService(){const id=logged();const start=performance.now();await adminQuery('lm_studio_theme',{filter:'?select=id&id=eq.main&limit=1'});same(id);return Math.round(performance.now()-start)}

// Separate Studio completions preserve canonical 467 lesson IDs and learner history.
export async function studioProgress(){
 const id=logged(),out=[];for(let offset=0;offset<10000;offset+=1000){const batch=await adminQuery('lm_studio_completions',{filter:`?select=doc_id,version,score&order=completed_at.desc&limit=1000&offset=${offset}`})||[];same(id);out.push(...batch);if(batch.length<1000)break;}return out;
}
export async function completeStudioItem(doc,score=100){
 const id=logged();if(!ID(doc?.id)||!Number.isInteger(Number(doc.version))||!Number.isFinite(score)||score<0||score>100)throw Error('აქტივობის მონაცემები არასწორია');
 const payload={user_id:id,doc_id:doc.id,version:Number(doc.version),score:Math.round(score)};
 const rows=await adminQuery('lm_studio_completions',{method:'POST',filter:'?on_conflict=user_id,doc_id,version&select=doc_id',body:payload,prefer:'resolution=merge-duplicates,return=representation'});
 same(id);if(!rows?.length)throw Error('აქტივობის შენახვა ვერ დადასტურდა');return rows[0];
}

export async function verifiedBackupManifests(){
 const id=owner();const rows=await adminQuery('lm_backup_manifests',{filter:'?select=run_id,scope,state,archive_bytes,sha256,verified_at,note,created_at&order=created_at.desc&limit=40'});same(id);return rows||[];
}
export async function serviceHistory(limit=70){
 const id=owner();const rows=await adminQuery('lm_service_checks',{filter:`?select=service,status,latency_ms,error_code,checked_at&order=checked_at.desc&limit=${Math.min(100,limit)}`});same(id);return rows||[];
}
export async function recordServiceCheck(service,status,latency,errorCode=''){
 const id=owner();if(!['supabase_rest','supabase_auth','storage_metadata','studio','client'].includes(service)||!['ok','degraded','down'].includes(status))throw Error('სერვისის სტატუსი არასწორია');
 await adminQuery('lm_service_checks',{method:'POST',body:{reported_by:id,service,status,latency_ms:Number.isFinite(latency)?Math.round(Math.max(0,Math.min(300000,latency))):null,error_code:String(errorCode).replace(/[^A-Z0-9_]/g,'').slice(0,50)}});same(id);
}
export async function measureServices(){
 owner();const tasks=[['supabase_rest','lm_site_settings'],['studio','lm_studio_documents'],['storage_metadata','lm_media_assets']];
 return Promise.all(tasks.map(async([service,table])=>{const start=performance.now();let status='ok',error_code='';
  try{await adminQuery(table,{filter:'?select=id&limit=1'})}catch(e){status='down';error_code='FETCH_FAILURE'}
  const latency=Math.round(performance.now()-start);if(status==='ok'&&latency>1300)status='degraded';
  await recordServiceCheck(service,status,latency,error_code).catch(()=>{});
  return {service,status,latency,error_code};
 }));
}
export async function updateAccountBan(id,blocked,reason=''){
 const ownerId=owner();if(!ID(id)||id===ownerId)throw Error('დამაარსებლის საკუთარი ანგარიში ვერ დაიბლოკება');
 const {ownerBanRequest}=await import('./owner-operations-v190.js');
 const response=await ownerBanRequest({user_id:id,blocked:!!blocked,reason});same(ownerId);return response;
}
