// LinguaOS V18.8 · mobile-first no-code owner workspace.
import {escapeHTML as esc} from '../core/data.js';
import {isAdmin,isOwner} from '../core/admin-api-v171.js';
import {newBlock,newQuestion,normalizeDocument,csvParse,normalizeTheme,themeContrastRatio} from '../core/studio-data-v188.js';
import {listDocuments,getDocument,saveDocument,mediaList,mediaUpload,mediaPublished,mediaDelete,mediaSignedUrl,loadTheme,saveTheme,applyTheme,bulkImportWords,bulkImportDocuments,exportEditable,listTickets,saveTicket,listErrors,backupChecks,logContentExport,sendErrorReport,checkService,verifiedBackupManifests,serviceHistory,measureServices} from '../core/studio-service-v188.js';
import {ownerMetrics} from '../core/owner-console-v175.js';
let current=null,studioTab='lesson',lastImport=null,mediaRows=[],watchErrors=false,monitorTimer=null,monitorAlerts=false;
const tabs=[['lesson','📚 გაკვეთილების კონსტრუქტორი'],['exercise','🧩 სავარჯიშოების კონსტრუქტორი'],['media','🖼️ მედიათეკა'],['theme','🎨 სრული დიზაინი'],['import','📦 იმპორტი / ექსპორტი'],['users','👥 მხარდაჭერა'],['backup','💾 Backup'],['monitor','🩺 მონიტორინგი']];
const byRoot=root=>root.querySelector('.v188-studio');
const inner=root=>byRoot(root)?.querySelector('#v188-studio-body');
const note=(root,msg,error=false)=>{const node=byRoot(root)?.querySelector('#v188-studio-notice');if(node){node.textContent=msg;node.classList.toggle('bad',error)}};
const opt=(a,chosen)=>a.map(x=>`<option value="${esc(x)}" ${x===chosen?'selected':''}>${esc(x)}</option>`).join('');
const input=(name,value='',extra='')=>`<input name="${name}" value="${esc(value)}" ${extra}>`;
const select=(name,values,chosen)=>`<select name="${name}">${opt(values,chosen)}</select>`;
const field=(title,content)=>`<label class="v188-field"><span>${title}</span>${content}</label>`;
const btn=(action,title,extra='')=>`<button type="button" data-action="${action}" ${extra}>${title}</button>`;
export function renderStudioPane(){
 if(!isAdmin())return '<section class="v188-studio">ადმინისტრატორის ანგარიში აუცილებელია</section>';
 const visible=tabs.filter(([key])=>isOwner()||!['theme','users','backup','monitor'].includes(key));
 return `<section class="v188-studio" aria-label="LinguaOS No-Code Studio">
 <div class="v188-intro"><span>NO-CODE STUDIO · V19.0</span><h3>✨ შექმენი და მართე ყველაფერი ერთ სივრცეში</h3><p>გაკვეთილები, ინტერაქტიული დავალებები, მედია, დიზაინი და გამოქვეყნება. საწყისი ლექსიკის JSON უცვლელია.</p></div>
 <div class="v188-tabs" role="tablist" aria-label="Studio განყოფილებები">${visible.map(([key,title])=>`<button type="button" role="tab" data-action="studio-tab" data-studio-tab="${key}" aria-selected="${key===studioTab}">${title}</button>`).join('')}</div>
 <p id="v188-studio-notice" role="status" aria-live="polite">მზადაა</p><div id="v188-studio-body" class="v188-body"></div>
 </section>`;
}
function commonBuilder(kind){return `<div class="v188-line"><h3>${kind==='lesson'?'📖 გაკვეთილების Builder':'🧩 სავარჯიშოების Builder'}</h3>${btn('studio-new','＋ ახალი')}</div>
 <p class="v188-info">მონახაზი → პრევიუ → გამოქვეყნება. მითითებული გაკვეთილის ნომრის შემდეგ მასალა ძირითად კურსში გაჩნდება; დამატებითი პროგრესი ცალკე შეინახება.</p>
 <div id="v188-doc-list" class="v188-doc-list" aria-label="შენახული დოკუმენტები"></div><div id="v188-doc-editor"></div>`}
function renderBlock(b,i){const types=['heading','text','vocabulary','dialogue','media'];const labels=['სათაური','ტექსტი','ლექსიკა','დიალოგი','მედია'];
 return `<article class="v188-item" data-studio-item="${esc(b.id)}"><div class="v188-line"><strong>ბლოკი ${i+1}</strong><div class="v188-actions">${btn('studio-up','↑',`data-index="${i}"`)}${btn('studio-down','↓',`data-index="${i}"`)}${btn('studio-remove','×',`data-index="${i}"`)}</div></div>
 ${field('ტიპი',`<select name="type">${types.map((x,j)=>`<option value="${x}" ${x===b.type?'selected':''}>${labels[j]}</option>`).join('')}</select>`)}
 ${field('სათაური',input('title',b.title,'maxlength="180"'))}${field('შინაარსი',`<textarea name="text" maxlength="2500" rows="4">${esc(b.text)}</textarea>`)}
 ${field('მედიის ID (არჩევითი)',input('media_id',b.media_id,'maxlength="36" placeholder="მედიათეკიდან UUID"'))}</article>`;
}
function renderQuestion(q,i){return `<article class="v188-item" data-studio-item="${esc(q.id)}"><div class="v188-line"><strong>კითხვა ${i+1}</strong><div class="v188-actions">${btn('studio-up','↑',`data-index="${i}"`)}${btn('studio-down','↓',`data-index="${i}"`)}${btn('studio-remove','×',`data-index="${i}"`)}</div></div>
 ${field('ტიპი',`<select name="type"><option value="choice" ${q.type==='choice'?'selected':''}>არჩევითი</option><option value="fill" ${q.type==='fill'?'selected':''}>გამოტოვებული სიტყვა</option><option value="order" ${q.type==='order'?'selected':''}>წინადადების აწყობა</option><option value="correct" ${q.type==='correct'?'selected':''}>შეცდომის გასწორება</option><option value="multi" ${q.type==='multi'?'selected':''}>რამდენიმე სწორი პასუხი</option><option value="boolean" ${q.type==='boolean'?'selected':''}>სწორია / არასწორია</option><option value="match" ${q.type==='match'?'selected':''}>შესაბამისობა</option><option value="dictation" ${q.type==='dictation'?'selected':''}>კარნახი</option></select>`)}
 ${field('დავალება',`<textarea name="prompt" maxlength="500" rows="2">${esc(q.prompt)}</textarea>`)}
 ${field('სწორი პასუხი (რამდენიმე: Haus|Buch)',input('answer',q.answer,'maxlength="300"'))}
 ${field('ვარიანტები · თითო ხაზზე (შესაბამისობა: Haus::სახლი)',`<textarea name="options" rows="4">${esc((q.options||[]).join('\n'))}</textarea>`)}
 ${field('სწორი პასუხის ალტერნატივები (| ნიშნით)',input('alternatives',q.alternatives||'','maxlength="500"'))}
 ${field('განმარტება',`<textarea name="explanation" rows="2" maxlength="500">${esc(q.explanation)}</textarea>`)}
 </article>`}
function renderEditor(root){const node=inner(root)?.querySelector('#v188-doc-editor');if(!node||!current)return;
 node.innerHTML=`<div class="v188-editor"><div class="v188-line"><h3>${current.id?'რედაქტირება':'ახალი მასალა'}</h3><span class="v188-status">${current.id?`ვერსია ${Number(current.version)||1}`:'ახალი'}</span></div>
 <div class="v188-fields">${field('სათაური',input('studio_title',current.title,'maxlength="160" placeholder="მაგ. შეკვეთა რესტორანში"'))}
 ${field('CEFR დონე',select('studio_level',['A1','A2','B1','B2','C1','C2'],current.level))}
 ${field('ძირითად გაკვეთილთან მიბმა · ნომრის შემდეგ (0=კურსის დასაწყისი)',`<input name="studio_slot" type="number" min="0" max="1000" value="${current.body.slot_after??''}" placeholder="მაგ. 3">`)}
 ${field('აღწერა',`<textarea name="studio_description" rows="3" maxlength="900">${esc(current.body.description||'')}</textarea>`)}</div>
 <div id="v188-items">${(current.kind==='lesson'?current.body.blocks:current.body.questions).map((x,i)=>current.kind==='lesson'?renderBlock(x,i):renderQuestion(x,i)).join('')}</div>
 <div class="v188-actions">${btn('studio-add','＋ ელემენტის დამატება')}${btn('studio-preview','👁 პრევიუ')}${btn('studio-save','💾 მონახაზის შენახვა')}${btn('studio-publish',current.status==='published'?'🔒 მონახაზად დაბრუნება':'🌐 გამოქვეყნება')}</div>
 <p class="v188-info">გამოქვეყნებისას მასალა მოსწავლეებისთვის ხელმისაწვდომი გახდება. მეორე რედაქტორის ცვლილება ვერსიით კონტროლდება.</p>
 <div id="v188-preview"></div></div>`;
}
function takeInputs(root){const editor=inner(root)?.querySelector('#v188-doc-editor');if(!current||!editor)return;
 current.title=editor.querySelector('[name="studio_title"]')?.value||'';
 current.level=editor.querySelector('[name="studio_level"]')?.value||'A1';
 current.body.description=editor.querySelector('[name="studio_description"]')?.value||'';
 current.body.slot_after=editor.querySelector('[name="studio_slot"]')?.value||null;
 const previous=current.kind==='lesson'?current.body.blocks:current.body.questions;
 const items=[...editor.querySelectorAll('[data-studio-item]')].map((node,i)=>{
  const value={id:node.dataset.studioItem||previous[i]?.id||crypto.randomUUID(),type:node.querySelector('[name="type"]').value};
  if(current.kind==='lesson')return {...value,title:node.querySelector('[name="title"]').value,text:node.querySelector('[name="text"]').value,media_id:node.querySelector('[name="media_id"]').value};
  return {...value,prompt:node.querySelector('[name="prompt"]').value,answer:node.querySelector('[name="answer"]').value,options:node.querySelector('[name="options"]').value.split('\n').map(s=>s.trim()).filter(Boolean),explanation:node.querySelector('[name="explanation"]').value,alternatives:node.querySelector('[name="alternatives"]').value};
 });
 if(current.kind==='lesson')current.body.blocks=items;else current.body.questions=items;
}
async function loadDocList(root,kind){const rows=await listDocuments({kind});const list=inner(root)?.querySelector('#v188-doc-list');if(!list)return;
 list.innerHTML=rows.map(x=>`<button class="v188-doc" type="button" data-action="studio-open" data-id="${esc(x.id)}"><strong>${esc(x.title)}</strong><span>${esc(x.level)} · ${x.status==='published'?'🟢 გამოქვეყნებულია':'✎ მონახაზი'} · v${Number(x.version)||1}</span></button>`).join('')||'<p class="v188-info">ჯერ დოკუმენტი არ შექმნილა.</p>';
}
function previewDoc(root){takeInputs(root);const area=inner(root)?.querySelector('#v188-preview');if(!area)return;
 try{const v=normalizeDocument(current);area.innerHTML=`<section class="v188-preview"><h3>${esc(v.title)}</h3><p>${esc(v.body.description)}</p>${v.kind==='lesson'?v.body.blocks.map(b=>`<div class="v188-pblock"><strong>${esc(b.title)}</strong><p>${esc(b.text)}</p>${b.media_id?`<small>მედია ID: ${esc(b.media_id)}</small>`:''}</div>`).join(''):v.body.questions.map((q,i)=>`<div class="v188-pblock"><strong>${i+1}. ${esc(q.prompt)}</strong><p>${esc(q.type==='choice'?q.options.join(' / '):'თავისუფალი პასუხი')}</p><small>სწორი პასუხი: ${esc(q.answer)}</small></div>`).join('')}</section>`;}
 catch(e){area.textContent=e.message;}
}
async function renderMedia(root){const area=inner(root);area.innerHTML=`<div class="v188-line"><h3>🖼️ Media Manager</h3>${btn('studio-media-refresh','↻ განახლება')}</div>
 <p class="v188-info">კერძო Supabase Storage. მხოლოდ გამოქვეყნებული ფაილების წვდომა ეძლევა მოსწავლეს.</p>
 ${field('ფაილი (PNG/JPG/WebP · აუდიო · MP4/WebM)',`<input id="v188-media-file" type="file" accept="image/png,image/jpeg,image/webp,audio/mpeg,audio/wav,audio/ogg,audio/mp4,video/mp4,video/webm">`)}
 ${field('ალტერნატიული აღწერა',input('media_alt','','maxlength="250"'))}<div class="v188-actions">${btn('studio-media-upload','☁️ ატვირთვა')}</div>
 <div id="v188-media-list" class="v188-media-list"></div>`;
 await refreshMedia(root);
}
async function refreshMedia(root){mediaRows=await mediaList();const node=inner(root)?.querySelector('#v188-media-list');if(!node)return;
 node.innerHTML=mediaRows.map(m=>`<article class="v188-media" data-asset="${esc(m.id)}"><span class="v188-media-icon">${m.mime_type.startsWith('image/')?'🖼️':m.mime_type.startsWith('audio/')?'🎵':'🎬'}</span><div><strong>${esc(m.filename)}</strong><small>${(m.bytes/1048576).toFixed(1)} MB · ${m.is_published?'🟢 გამოქვეყნებული':'🔒 კერძო'}</small><code>${esc(m.id)}</code></div>
 <div class="v188-actions">${btn('studio-media-preview','ნახვა',`data-id="${esc(m.id)}"`)}${btn('studio-media-toggle',m.is_published?'დამალვა':'გამოქვეყნება',`data-id="${esc(m.id)}"`)}${isOwner()?btn('studio-media-delete','წაშლა',`data-id="${esc(m.id)}"`):''}</div></article>`).join('')||'<p class="v188-info">ფაილები ჯერ არ ატვირთულა.</p>';
}
async function renderTheme(root){const t=await loadTheme();const area=inner(root);if(!area)return;
 area.innerHTML=`<h3>🎨 Full Theme Editor</h3><p class="v188-info">თემის ფერები, კუთხეები, ჩრდილები და ანიმაციის სიჩქარე ყველა გვერდზე გამოიყენება.</p>
 <div class="v188-fields">${['background','surface','text','header_background','button_background'].map((x,i)=>field(['ფონი','ბარათების ფერი','ტექსტის ფერი','ჰედერის ფერი','ღილაკების ფერი'][i],`<input type="color" name="${x}" value="${esc(t[x])}">`)).join('')}
 ${field('კუთხეების მომრგვალება (6–36)',`<input type="range" name="radius" min="6" max="36" value="${t.radius}">`)}
 ${field('ჩრდილის ინტენსივობა (0–40)',`<input type="range" name="shadow" min="0" max="40" value="${t.shadow}">`)}
 ${field('ანიმაციის სიჩქარე',`<input type="range" name="motion_speed" min="0.4" max="2.2" step="0.1" value="${t.motion_speed}">`)}
 ${field('ტექსტის მასშტაბი',`<input type="range" name="font_scale" min="0.85" max="1.25" step="0.05" value="${t.font_scale}">`)}
 ${field('კომპონენტების დაშორება',`<input type="range" name="spacing" min="0.75" max="1.4" step="0.05" value="${t.spacing}">`)}
 ${[['banner_radius','ბანერის კუთხეები',8,45,1],['button_radius','ღილაკების კუთხეები',6,34,1],['card_padding','ბარათის შიდა დაშორება',8,30,1],['hover_lift','ანიმაციური აწევა',0,12,1],['nav_scale','ნავიგაციის მასშტაბი',0.85,1.18,0.01]].map(([name,label,min,max,step])=>field(label,`<input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${t[name]}">`)).join('')}</div>
 <div class="v188-actions">${btn('studio-theme-preview','✨ პრევიუ')}${btn('studio-theme-reset','↩ შენახულ დიზაინზე დაბრუნება')}${btn('studio-theme-save','💾 დიზაინის შენახვა')}</div>
 <p class="v188-info">მხოლოდ Owner-ს აქვს შენახვის უფლება. სისტემის Reduced Motion ყოველთვის პრიორიტეტულია.</p>`;
}
function readTheme(root){const a=inner(root),v={};for(const key of ['background','surface','text','header_background','button_background','radius','shadow','motion_speed','font_scale','spacing','banner_radius','button_radius','card_padding','hover_lift','nav_scale'])v[key]=a.querySelector(`[name="${key}"]`)?.value;return normalizeTheme(v)}
function renderImport(root){inner(root).innerHTML=`<h3>📦 Content Import / Export</h3><p class="v188-info">JSON ფორმატი: {"words":[{"id":"...","level":"A1","term":"...","translation":"..."}],"documents":[...]}. CSV: level,id,term,translation,example,exampleKa. იმპორტი ინახება მხოლოდ მონახაზებად.</p>
 ${field('JSON ან CSV ფაილი',`<input type="file" id="v188-import-file" accept=".json,.csv,application/json,text/csv">`)}
 <div class="v188-actions">${btn('studio-import-validate','🔍 წინასწარი შემოწმება')}${btn('studio-import-run','📥 იმპორტი (მონახაზი)')}${btn('studio-export','📤 კონტენტის ექსპორტი')}</div>
 <div id="v188-import-results" class="v188-info">დუბლირებული ID, ლიმიტები და აუცილებელი ველები შემოწმდება ჩაწერამდე.</div>`;
}
async function parseImport(root){
 const node=inner(root)?.querySelector('#v188-import-file'),file=node?.files?.[0];if(!file)throw Error('აირჩიე JSON ან CSV ფაილი');if(file.size>3_000_000)throw Error('ფაილი 3MB-ზე მეტია');
 const text=await file.text();let words=[],documents=[];
 if(file.name.toLowerCase().endsWith('.csv')){
  const rows=csvParse(text),head=rows.shift()?.map(x=>x.replace(/^\uFEFF/,'').trim());
  if(!head?.includes('id')||!head.includes('term')||!head.includes('translation')||!head.includes('level'))throw Error('CSV-ს უნდა ჰქონდეს level,id,term,translation სვეტები');
  words=rows.map(v=>Object.fromEntries(head.map((k,i)=>[k,v[i]||''])));
 }else{
  const payload=JSON.parse(text);words=payload?.words||[];documents=payload?.documents||[];
 }
 if(!Array.isArray(words)||!Array.isArray(documents)||words.length>3500||documents.length>500||(!words.length&&!documents.length))throw Error('მაქსიმუმ 3500 სიტყვა და 500 დოკუმენტი');
 // Validate entire payload before making any backend request.
 const {validateWordImport}=await import('../core/studio-data-v188.js');words.forEach(validateWordImport);
 documents.forEach(d=>normalizeDocument({...d,status:'draft'}));
 lastImport={words,documents};
 inner(root).querySelector('#v188-import-results').textContent=`გადამოწმდა ${words.length} სიტყვა და ${documents.length} გაკვეთილი/სავარჯიშო. ყველა მასალა მონახაზად ჩაიტვირთება.`;
 return lastImport;
}

async function renderUsers(root){const a=inner(root);a.innerHTML=`<h3>👥 მომხმარებელთა მხარდაჭერა</h3><p class="v188-info">როლების, ანგარიშების რეალური დაბლოკვა/განბლოკვისა და პროფილების მართვა იხილე ადმინისტრაციის „მომხმარებლები“ განყოფილებაში. Auth ოპერაციას ამოწმებს დაცული Edge Function.</p>${btn('admin-tab','👥 ანგარიშებისა და როლების მართვა','data-tab="users"')}${btn('studio-support-refresh','↻ მოთხოვნების განახლება')}<div id="v188-tickets"></div>`;await refreshTickets(root)}
async function refreshTickets(root){const rows=await listTickets();const target=inner(root)?.querySelector('#v188-tickets');if(!target)return;target.innerHTML=rows.map(x=>`<article class="v188-ticket" data-ticket="${esc(x.id)}"><strong>${esc(x.subject)}</strong><p>${esc(x.message)}</p><small>მომხმარებელი: ${esc(x.user_id)} · ${esc(x.updated_at?.slice(0,16)||'')}</small>
 ${field('სტატუსი',select('ticket_status',['open','in_progress','resolved'],x.status))}${field('პასუხის შიდა შენიშვნა',`<textarea name="ticket_note" rows="2" maxlength="1000">${esc(x.admin_note)}</textarea>`)}${btn('studio-ticket-save','💾 სტატუსის შენახვა',`data-id="${esc(x.id)}"`)}</article>`).join('')||'<p>მოთხოვნა არ არის.</p>'}
async function renderBackups(root){inner(root).innerHTML=`<h3>💾 Backup Dashboard</h3><p class="v188-warning">გადამოწმებული Backup მხოლოდ სანდო ოპერატორის ჩანაწერით დასტურდება. კონტენტის JSON ექსპორტი არ არის PostgreSQL+Storage სარეზერვო ასლი. Production ბაზაზე აღდგენის ღილაკი შეგნებულად არ არსებობს.</p>
 <div class="v188-actions">${btn('studio-export','📥 კონტენტის JSON')}${btn('studio-backup-refresh','↻ რეალური Backup სტატუსი')}</div>
 <div id="v190-backup-trust" role="status"></div><div id="v188-backups"></div>
 <details class="v188-item"><summary>📋 სრული აღდგენის უსაფრთხო პროცედურა</summary><p>1. დაცულ ტერმინალში შეამოწმე PostgreSQL dump და Storage ობიექტების manifest/ჰეშები.<br>2. აღადგინე მხოლოდ ცალკე სატესტო Supabase პროექტში.<br>3. გაუშვი Auth, RLS და ფაილების წაკითხვის ტესტები.<br>4. მხოლოდ დადასტურებული შედეგის შემდეგ ثبت operator manifest.<br>5. Production Restore — ცალკე დადასტურებული ადმინისტრაციული მოქმედება.</p></details>`;
 await refreshBackups(root)}
async function refreshBackups(root){
 const [runs,content]=await Promise.all([verifiedBackupManifests(),backupChecks()]);
 const box=inner(root)?.querySelector('#v190-backup-trust'),node=inner(root)?.querySelector('#v188-backups');if(!box||!node)return;
 const lastVerified=runs.find(x=>x.state==='restore_verified'&&x.verified_at);
 box.innerHTML=lastVerified?`<p class="v188-info">✅ ბოლო დადასტურებული საცდელი აღდგენა: ${esc(lastVerified.verified_at?.slice(0,19))} · ${esc(lastVerified.scope)}</p>`:'<p class="v188-warning">⚠️ ვერ მოიძებნა დამოუკიდებლად დადასტურებული PostgreSQL+Storage აღდგენის ჩანაწერი. სრული Disaster Recovery ჯერ დაუდასტურებელია.</p>';
 node.innerHTML=`<h4>სერვერული Backup manifest</h4>`+(runs.map(x=>`<article class="v188-item"><strong>${esc(x.run_id)} · ${esc(x.scope)} · ${esc(x.state)}</strong><p>ზომა: ${Number(x.archive_bytes||0).toLocaleString('ka-GE')} B · SHA-256: ${esc(x.sha256?.slice(0,18)||'არ არის')}</p><small>აღდგენის დრო: ${esc(x.verified_at?.slice(0,19)||'დაუდასტურებელი')}</small></article>`).join('')||'<p>სანდო ოპერატორის Backup-ჩანაწერები არ არსებობს.</p>')+
 `<h4>კონტენტის ექსპორტის ჟურნალი</h4>`+(content.map(x=>`<article class="v188-item"><strong>${esc(x.scope)} · ${esc(x.status)}</strong><p>${esc(x.description)}</p><small>${esc(x.occurred_at?.slice(0,16)||'')}</small></article>`).join('')||'<p>კონტენტის ექსპორტი ჯერ არ შესრულებულა.</p>');
}
async function renderMonitor(root){inner(root).innerHTML=`<h3>🩺 რეალური მონიტორინგი</h3><p class="v188-info">ბრაუზერიდან Supabase REST, Studio და Storage-მეტამონაცემების მუშაობის დრო; მონიტორინგი მხოლოდ ამ ღია გვერდზე მიმდინარეობს. სერვერული ინფრასტრუქტურის Logs და CPU/Memory აქ პირდაპირ ხელმისაწვდომი არ არის.</p>
 <div class="v188-actions">${btn('studio-health','📡 სერვისების დიაგნოსტიკა')}${btn('studio-monitor-alerts','🔔 გაფრთხილებების ნებართვა')}${btn('studio-error-opt','შეცდომის გაზიარება')}${btn('studio-error-refresh','↻ შეცდომების სია')}</div>
 <div id="v188-health" aria-live="polite"></div><h4>🕒 ბოლო შემოწმებები</h4><div id="v190-monitor-history"></div><h4>⚠️ ბრაუზერის შეცდომები</h4><div id="v188-errors"></div>`;
 await refreshErrors(root);await performHealth(root);
 // Foreground 60-second sampling; stop polling on tab change or DOM removal.
 monitorTimer=setInterval(()=>{if(!byRoot(root)?.isConnected||studioTab!=='monitor'){clearInterval(monitorTimer);monitorTimer=null;return;}performHealth(root).catch(()=>{})},60000);
}
async function performHealth(root){
 const node=inner(root)?.querySelector('#v188-health');if(!node)return;
 const checks=await measureServices();if(!node.isConnected)return;
 node.innerHTML=`<div class="v190-health-table">${checks.map(x=>`<div class="v190-health-row"><strong>${esc(x.service)}</strong><span class="${x.status==='ok'?'ok':'bad'}">${esc(x.status)}</span><small>${Number(x.latency)} ms</small></div>`).join('')}</div>`;
 const bad=checks.some(x=>x.status!=='ok');
 if(bad&&monitorAlerts&&typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('LinguaOS — სერვისი შესამოწმებელია',{body:'ერთ-ერთი სერვისის პასუხი შენელებულია ან მიუწვდომელია'});
 await refreshHealthHistory(root);
}
async function refreshHealthHistory(root){const rows=await serviceHistory(30),node=inner(root)?.querySelector('#v190-monitor-history');if(!node)return;
 node.innerHTML=rows.map(x=>`<div class="v190-health-row"><span>${esc(x.service)} · ${esc(x.checked_at?.slice(0,19)||'')}</span><b class="${x.status==='ok'?'ok':'bad'}">${esc(x.status)}</b><small>${Number(x.latency_ms)||0}ms</small></div>`).join('')||'<p>შემოწმების ისტორია ჯერ არ არის.</p>';
}
async function refreshErrors(root){const rows=await listErrors(),node=inner(root)?.querySelector('#v188-errors');if(node)node.innerHTML=(rows||[]).map(e=>`<article class="v188-item"><strong>${esc(e.code)} · ${esc(e.section)}</strong><p>${esc(e.message)}</p><small>${esc(e.created_at?.slice(0,19)||'')}</small></article>`).join('')||'<p>ჯერჯერობით შეცდომა არ დაფიქსირებულა.</p>'}
export async function studioInit(root=document){await studioNavigate(root,studioTab)}
async function studioNavigate(root,key){const available=isOwner()?tabs.map(([id])=>id):tabs.filter(([id])=>!['theme','users','backup','monitor'].includes(id)).map(([id])=>id);if(!available.includes(key))key='lesson';
 if(monitorTimer){clearInterval(monitorTimer);monitorTimer=null;}
 studioTab=key;const wrapper=byRoot(root);if(!wrapper)return;
 for(const b of wrapper.querySelectorAll('[data-studio-tab]'))b.setAttribute('aria-selected',String(b.dataset.studioTab===key));
 const area=inner(root);area.textContent='იტვირთება…';
 if(key==='lesson'||key==='exercise'){current=null;area.innerHTML=commonBuilder(key);await loadDocList(root,key)}
 else if(key==='media')await renderMedia(root);
 else if(key==='theme')await renderTheme(root);
 else if(key==='import')renderImport(root);
 else if(key==='users')await renderUsers(root);
 else if(key==='backup')await renderBackups(root);
 else if(key==='monitor')await renderMonitor(root);
 note(root,'მზადაა ✓');
}
const selectedAsset=id=>mediaRows.find(x=>x.id===id);
function download(name,data,type='application/json'){
 const blob=new Blob([data],{type}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
export async function studioAction(action,data={},root=document){const a=inner(root);if(!a||!isAdmin())return false;
 try{
  if(action==='studio-tab'){await studioNavigate(root,data.studioTab);return true;}
  if(action==='studio-new'){current={kind:studioTab,level:'A1',title:'',status:'draft',body:studioTab==='lesson'?{description:'',blocks:[newBlock()]}:{description:'',questions:[newQuestion()]}};renderEditor(root);return true;}
  if(action==='studio-open'){current=await getDoc(data.id);if(!current)throw Error('დოკუმენტი ვერ მოიძებნა');renderEditor(root);return true;}
  if(['studio-add','studio-remove','studio-up','studio-down'].includes(action)){
   if(!current)throw Error('ჯერ აირჩიე დოკუმენტი');takeInputs(root);
   const items=current.kind==='lesson'?current.body.blocks:current.body.questions;
   if(action==='studio-add'){if(items.length>=40)throw Error('ერთ დოკუმენტში მაქსიმუმ 40 ელემენტი');items.push(current.kind==='lesson'?newBlock():newQuestion())}
   else{const i=Number(data.index);if(!Number.isInteger(i)||i<0||i>=items.length)throw Error('არასწორი ელემენტი');if(action==='studio-remove'){if(items.length===1)throw Error('ერთი ელემენტი მაინც უნდა დარჩეს');items.splice(i,1)}else{const j=action==='studio-up'?i-1:i+1;if(j>=0&&j<items.length)[items[i],items[j]]=[items[j],items[i]]}}
   renderEditor(root);return true;
  }
  if(action==='studio-preview'){previewDoc(root);return true;}
  if(action==='studio-save'||action==='studio-publish'){
   if(!current)throw Error('ჯერ შექმენი დოკუმენტი');takeInputs(root);
   const proposed=normalizeDocument({...current,status:action==='studio-publish'?(current.status==='published'?'draft':'published'):current.status});
   if(proposed.status==='published'&&!window.confirm('გამოვაქვეყნოთ ეს მასალა მოსწავლეებისთვის?'))return true;
   current=await saveDocument({...current,...proposed});renderEditor(root);await loadDocList(root,current.kind);
   note(root,`შენახულია · ვერსია ${current.version} · ${current.status==='published'?'გამოქვეყნებულია':'მონახაზი'}`);return true;
  }
  if(action==='studio-media-refresh'){await refreshMedia(root);return true;}
  if(action==='studio-media-upload'){
   const file=a.querySelector('#v188-media-file')?.files?.[0],alt=a.querySelector('[name="media_alt"]')?.value||'';
   await mediaUpload(file,alt);await refreshMedia(root);note(root,'ფაილი აიტვირთა კერძო საცავში ✓');return true;
  }
  if(action.startsWith('studio-media-')){
   const asset=selectedAsset(data.id);if(!asset)throw Error('ფაილი ვერ მოიძებნა');
   if(action==='studio-media-toggle'){await mediaPublished(asset.id,!asset.is_published);await refreshMedia(root)}
   if(action==='studio-media-preview'){const link=await mediaSignedUrl(asset.path);window.open(link,'_blank','noopener,noreferrer')}
   if(action==='studio-media-delete'&&isOwner()&&window.confirm('ფაილი წავშალოთ? მოქმედება შეუქცევადია.')){await mediaDelete(asset);await refreshMedia(root)}
   return true;
  }
  if(action==='studio-theme-preview'){const theme=readTheme(root);if(themeContrastRatio(theme.surface,theme.text)<4.5)throw Error('ტექსტისა და ფონის კონტრასტი მინიმუმ 4.5:1 უნდა იყოს');applyTheme(theme);note(root,'დიზაინი ამ მოწყობილობაზე დროებით ჩანს');return true;}
  if(action==='studio-theme-reset'){const theme=await loadTheme();applyTheme(theme);await renderTheme(root);note(root,'შენახული დიზაინი აღდგენილია');return true;}
  if(action==='studio-theme-save'){const proposed=readTheme(root);if(themeContrastRatio(proposed.surface,proposed.text)<4.5)throw Error('ტექსტისა და ფონის კონტრასტი არასაკმარისია (4.5:1)');const theme=await saveTheme(proposed);applyTheme(theme);note(root,'დიზაინი შენახულია ✓');return true;}
  if(action==='studio-import-validate'){await parseImport(root);return true;}
  if(action==='studio-import-run'){
   if(!lastImport)await parseImport(root);
   if(!window.confirm(`იმპორტი: ${lastImport.words.length} სიტყვა და ${lastImport.documents.length} დოკუმენტი მონახაზებად. გაგრძელდეს?`))return true;
   const words=lastImport.words.length?await bulkImportWords(lastImport.words,(done,all)=>note(root,`სიტყვები ${done}/${all}`)):0;
   const documents=lastImport.documents.length?await bulkImportDocuments(lastImport.documents,(done,all)=>note(root,`გაკვეთილები ${done}/${all}`)):0;
   note(root,`${words} სიტყვა და ${documents} სასწავლო დოკუმენტი შეინახა ✓`);lastImport=null;return true;
  }
  if(action==='studio-export'){
   const doc=await exportEditable();download(`linguaos-content-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(doc,null,2));
   await logContentExport();note(root,'კონტენტის JSON ექსპორტი დაიწყო (არა სრული DB Backup)');return true;
  }
  if(action==='studio-support-refresh'){await refreshTickets(root);return true;}
  if(action==='studio-ticket-save'){
   const row=[...a.querySelectorAll('[data-ticket]')].find(x=>x.dataset.ticket===data.id);if(!row)throw Error('მოთხოვნა ვერ მოიძებნა');
   await saveTicket(data.id,row.querySelector('[name="ticket_status"]').value,row.querySelector('[name="ticket_note"]').value);
   await refreshTickets(root);note(root,'მოთხოვნა განახლდა');return true;
  }
  if(action==='studio-backup-refresh'){await refreshBackups(root);return true;}
  if(action==='studio-health'){await performHealth(root);return true;}
  if(action==='studio-monitor-alerts'){if(typeof Notification==='undefined'||!window.isSecureContext)throw Error('შეტყობინებას სჭირდება უსაფრთხო HTTPS ბრაუზერი');const choice=await Notification.requestPermission();monitorAlerts=choice==='granted';note(root,monitorAlerts?'გაფრთხილება ჩართულია ამ სესიაში':'შეტყობინების ნებართვა არ არის');return true;}
  if(action==='studio-error-refresh'){await refreshErrors(root);return true;}
  if(action==='studio-error-test'){await sendErrorReport('V188_MANUAL_TEST','ადმინისტრატორის მიერ გაგზავნილი სატესტო შეტყობინება','admin');await refreshErrors(root);return true;}
  if(action==='studio-error-opt'){watchErrors=!watchErrors;note(root,watchErrors?'ამ სესიაში შეცდომების ანგარიშები ჩართულია':'ამ სესიაში შეცდომების ანგარიშები გამორთულია');return true;}
 }catch(error){note(root,error?.message||'მოქმედება ვერ შესრულდა',true);return true;}
 return false;
}
if(typeof window!=='undefined')window.addEventListener('error',event=>{
 if(!watchErrors||!isOwner())return;
 // Privacy: do not transmit stack, URL, filenames, typed input or arbitrary exception messages.
 sendErrorReport('CLIENT_RUNTIME_ERROR','JavaScript შეცდომა (დეტალები არ იგზავნება)','admin').catch(()=>{});
});

// Instant local preview on input; no backend write until Save is pressed.
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('input',event=>{
 const target=event.target;if(!target?.closest?.('.v188-studio')||studioTab!=='theme')return;
 if(!['background','surface','text','header_background','button_background','radius','shadow','motion_speed','font_scale','spacing','banner_radius','button_radius','card_padding','hover_lift','nav_scale'].includes(target.name))return;
 try{applyTheme(readTheme(document))}catch{}
});
