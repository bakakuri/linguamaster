// V17.1 protected course / lesson / vocabulary / learner profile editor.
import {escapeHTML as esc} from '../core/data.js';
import {isAdmin,isOwner,adminRoleName,readOverrides,writeOverride,deleteOverride,getProfiles,updateProfile} from '../core/admin-api-v171.js';
import {ownerMetrics,ownerUsers,ownerSetRole,ownerAudit,ownerEdits,ownerSystemHealth} from '../core/owner-console-v175.js';
import {siteConfig,saveSiteConfig,featureKeys} from '../core/site-control-v175.js';
import {remoteUser} from '../core/supabase.js';
import {updateAccountBan} from '../core/studio-service-v188.js';
import {renderStudioPane,studioInit,studioAction} from './admin-studio-v188.js';
import {ensureGermanLevel,germanCurriculum,germanLesson,germanVocabulary,refreshGermanOverrides} from '../data/german-course.js';
const levels=['A1','A2','B1','B2','C1','C2'];
const fields={
 course:[['label','დონის დასახელება'],['summary','დონის აღწერა']],
 lesson:[['title','გაკვეთილის სათაური'],['focus','სასწავლო აქცენტი'],['description','აღწერა']],
 word:[['term','გერმანული სიტყვა'],['translation','ქართული მნიშვნელობა'],['example','გერმანული მაგალითი'],['exampleKa','მაგალითის თარგმანი'],['phoneticKa','ქართული ფონეტიკა'],['grammarTip','გრამატიკული შენიშვნა']]
};
let usersOffset=0;
const workspace=root=>root.querySelector('.v171-admin');
const status=(root,message,failed=false)=>{
 const node=workspace(root)?.querySelector('#admin-status');
 if(node){node.textContent=message;node.classList.toggle('is-error',failed)}
};
const tabLabels=[['overview','📊 მიმოხილვა'],['content','📚 სასწავლო მასალა'],['edits','📝 რედაქციები'],['users','👥 მომხმარებლები'],['settings','🎨 საიტი'],['audit','🕒 ისტორია'],['system','🛡️ სისტემა'],['studio','🧰 Studio Pro']];
const featuresGe={lessons:'გაკვეთილები',words:'ლექსიკა',games:'სავარჯიშოები',listen:'მოსმენა',speak:'საუბარი',grammar:'გრამატიკა',quiz:'ქვიზი',trophy:'მიღწევები'};
export function renderAdmin(){
 if(!isAdmin())return '<section class="v171-admin"><h2>წვდომა შეზღუდულია</h2><p>ადმინისტრატორის უფლებები საჭიროა.</p></section>';
 const owner=isOwner();
 return `<section class="v171-admin v175-console" aria-label="ადმინისტრატორის მართვის ცენტრი">
 <header class="v175-admin-hero"><span class="v175-eyebrow">LINGUAOS CONTROL CENTER · ${owner?'OWNER':'EDITOR'}</span>
 <h2>🛠️ მართვის ცენტრი</h2><p>კურსები, გაკვეთილები, სიტყვები, მომხმარებლები, ვიზუალური პარამეტრები, სტატისტიკა და ცვლილებების ისტორია — ერთ ადგილას.</p></header>
 <div class="v175-admin-tabs" role="tablist" aria-label="ადმინისტრაციის განყოფილებები">
 ${tabLabels.filter(([id])=>owner||['content','edits','studio'].includes(id)).map(([id,title])=>`<button type="button" role="tab" data-action="admin-tab" data-tab="${id}" aria-selected="${id===(owner?'overview':'content')}">${title}</button>`).join('')}</div>
 <p id="admin-status" role="status" aria-live="polite">${owner?'მიმოხილვის ჩატვირთვა შეგიძლიათ ↻ ღილაკით.':'სასწავლო მასალის მართვა ხელმისაწვდომია.'}</p>
 <div class="v175-panel" data-admin-pane="overview" ${owner?'':'hidden'}>
  <div class="v175-panel-head"><h3>📊 მიმდინარე მდგომარეობა</h3><button type="button" class="text-button" data-action="admin-refresh">↻ განახლება</button></div>
  <div id="admin-overview-stats" class="v175-metric-grid"><p>სერვერიდან სტატისტიკის ჩატვირთვა…</p></div>
  <div class="v175-panel"><h3>ბოლო 7 დღის აქტივობა</h3><div id="admin-activity-chart" class="v175-mini-bars"></div></div>
  <div class="v175-actions"><button type="button" class="gold-button" data-action="admin-tab" data-tab="content">✎ კონტენტის მართვა</button><button type="button" class="text-button" data-action="admin-tab" data-tab="settings">🎨 ვიზუალური პარამეტრები</button><button type="button" class="text-button" data-action="admin-tab" data-tab="users">👥 მომხმარებლები</button></div>
 </div>
 <div id="admin-content-area" class="v175-panel" data-admin-pane="content" ${owner?'hidden':''}><div class="v175-panel-head"><h3>📚 კურსები, გაკვეთილები და სიტყვები</h3><small>ცვლილება არ წაშლის საწყის JSON მონაცემებს</small></div>
 <div class="v171-admin-form">
 <label>მასალის ტიპი<select id="admin-kind"><option value="course">კურსი</option><option value="lesson">გაკვეთილი</option><option value="word">სიტყვა</option></select></label>
 <label>CEFR დონე<select id="admin-level">${levels.map(l=>`<option value="${l}">${l}</option>`).join('')}</select></label>
 <label id="admin-item-label" hidden>გაკვეთილის ნომერი ან სიტყვის ID<input id="admin-item" type="text" placeholder="მაგ. de-greetings-01" value="A1" autocomplete="off"></label>
 <button class="text-button" type="button" data-action="admin-word-find" hidden>სიტყვის მოძებნა</button>
 <div id="admin-search-results" class="v171-admin-search"></div>
 <div class="v171-admin-button-row"><button class="gold-button" type="button" data-action="admin-load">მასალის გახსნა</button></div>
 <div id="admin-editor" class="v171-editor" hidden></div></div></div>
 <div class="v175-panel" data-admin-pane="edits" hidden><div class="v175-panel-head"><h3>📝 გამოქვეყნება და რედაქციები</h3><button class="text-button" type="button" data-action="admin-edits-refresh">↻ განახლება</button></div><p class="v175-subtitle">გამოქვეყნებული და მონახაზი რედაქციების სია. გაუქმება არ ეხება საწყის მასალას.</p><div id="admin-edits-list" class="v175-edit-list"></div></div>
 <div id="admin-users-area" class="v175-panel" data-admin-pane="users" hidden><div class="v175-panel-head"><h3>👥 მოსწავლეები და როლები</h3><small>მხოლოდ დამაარსებელი</small></div>
 <p class="v175-subtitle">მომხმარებლის სასწავლო მიზანი, დონე და გუნდის როლი. პაროლები, JWT და ანგარიშების წაშლა აქ არ იმართება.</p><div id="admin-user-list"></div>
 <div class="v171-admin-button-row"><button class="text-button" data-action="admin-users-prev" type="button">← წინა</button><button class="text-button" data-action="admin-users-next" type="button">შემდეგი →</button></div></div>
 <div class="v175-panel" data-admin-pane="settings" hidden><div class="v175-panel-head"><h3>🎨 საიტის პარამეტრები</h3><small>ცვლილებები შენახვისთანავე ამოქმედდება მიმდინარე მოწყობილობაზე</small></div>
 <div id="admin-settings-form"></div></div>
 <div class="v175-panel" data-admin-pane="audit" hidden><div class="v175-panel-head"><h3>🕒 ადმინისტრაციული ცვლილებების ისტორია</h3><button class="text-button" type="button" data-action="admin-audit-refresh">↻ განახლება</button></div><div id="admin-audit-list" class="v175-audit-list"></div></div>
 <div class="v175-panel" data-admin-pane="system" hidden><div class="v175-panel-head"><h3>🛡️ სისტემის მდგომარეობა</h3><button class="text-button" type="button" data-action="admin-system-refresh">↻ შემოწმება</button></div><div id="admin-health-list"></div><p class="v175-admin-fineprint">ეს პანელი არ ცვლის სერვერის გარემოს ცვლადებს, DNS-ს, Vercel-ის განთავსებას ან მომხმარებლის პაროლს. მათი შეცვლა შესაბამისი სერვისის უსაფრთხო ადმინისტრაციულ გარემოში ხდება.</p></div>
 <div class="v175-panel" data-admin-pane="studio" hidden>${renderStudioPane()}</div>
 <p class="v175-admin-fineprint">🔒 ავტორიზაცია და წვდომა კონტროლდება Supabase-ის RLS-ით. ადმინისტრატორის ბრძანებებს სჭირდება მოქმედი სესია და შესაბამისი როლი.</p></section>`;
}
function selected(root){
 const w=workspace(root),kind=w.querySelector('#admin-kind').value,level=w.querySelector('#admin-level').value;
 return {kind,level,id:kind==='course'?level:w.querySelector('#admin-item').value.trim()};
}
function baseFor(kind,level,id){
 if(kind==='course')return germanCurriculum(level);
 if(kind==='lesson')return germanLesson(level,Number(id));
 return germanVocabulary(level).find(w=>w.id===id);
}
export function adminControlChange(target,root=document){
 const w=workspace(root);if(!w||!['admin-kind','admin-level'].includes(target?.id))return false;
 const {kind,level}=selected(root);
 const entry=w.querySelector('#admin-item');
 entry.value=kind==='course'?level:kind==='lesson'?'1':'';
 entry.disabled=kind==='course';
 w.querySelector('#admin-item-label').hidden=kind==='course';
 w.querySelector('[data-action="admin-word-find"]').hidden=kind!=='word';
 w.querySelector('#admin-search-results').replaceChildren();
 w.querySelector('#admin-editor').hidden=true;
 return true;
}
async function showEditor(root){
 const w=workspace(root),{kind,level,id}=selected(root);
 await ensureGermanLevel(level);
 if(!w.isConnected)return;
 const base=baseFor(kind,level,id);
 if(!base)throw Error('ასეთი მასალა ამ დონეზე არ მოიძებნა');
 const existing=(await readOverrides(level,true)).find(x=>x.kind===kind&&x.content_id===id);
 if(!w.isConnected)return;
 const values={};for(const [key] of fields[kind])values[key]=existing?.payload?.[key]??(key==='focus'?base.curriculum?.focus:base[key])??'';
 const editor=w.querySelector('#admin-editor');
 editor.dataset.kind=kind;editor.dataset.level=level;editor.dataset.id=id;
 editor.innerHTML=`<h3>${esc(kind)} · ${esc(level)} · ${esc(id)}</h3>
 ${fields[kind].map(([key,title])=>`<label>${esc(title)}<textarea data-admin-field="${key}" rows="${key==='summary'||key==='example'?3:2}" maxlength="2500">${esc(values[key])}</textarea></label>`).join('')}
 <label class="v171-check"><input type="checkbox" id="admin-published" ${existing?.is_published?'checked':''}> გამოქვეყნებულია (ყველა მოსწავლისთვის)</label>
 <div class="v171-admin-button-row"><button class="gold-button" data-action="admin-save" type="button">შენახვა</button>
 <button class="text-button" data-action="admin-delete" type="button">რედაქციის წაშლა</button></div>
 <p class="v171-note">წაშლა მხოლოდ override-რედაქციას შლის, საწყის მასალას არ ეხება.</p>`;
 editor.hidden=false;status(root,existing?'არსებული რედაქცია ჩაიტვირთა':'საწყისი მასალა ჩაიტვირთა');
}
async function saveEditor(root){
 const e=workspace(root)?.querySelector('#admin-editor');if(!e||e.hidden)throw Error('ჯერ მასალა გახსენი');
 const payload={};for(const field of e.querySelectorAll('[data-admin-field]'))payload[field.dataset.adminField]=field.value;
 const {kind,level,id}=e.dataset;
 await writeOverride(kind,level,id,payload,e.querySelector('#admin-published').checked);
 await refreshGermanOverrides(level);
 status(root,'შენახულია. გამოქვეყნებული რედაქციის სანახავად მოსწავლემ გვერდი უნდა განაახლოს. ✓');
}
async function removeEditor(root){
 const e=workspace(root)?.querySelector('#admin-editor');if(!e||e.hidden)throw Error('ჯერ მასალა გახსენი');
 await deleteOverride(e.dataset.kind,e.dataset.level,e.dataset.id);
 await refreshGermanOverrides(e.dataset.level);
 e.hidden=true;status(root,'რედაქცია წაიშალა; საწყისი JSON ხელუხლებელია.');
}
async function searchWords(root){
 const w=workspace(root),{kind,level}=selected(root);if(kind!=='word'){status(root,'აირჩიე სიტყვა');return}
 await ensureGermanLevel(level);if(!w.isConnected)return;
 const q=w.querySelector('#admin-item').value.toLocaleLowerCase().trim();
 if(q.length<2){status(root,'შეიყვანე მინიმუმ 2 სიმბოლო ან სიტყვების ID');return}
 const found=germanVocabulary(level).filter(x=>x.id.toLowerCase().includes(q)||x.term.toLocaleLowerCase().includes(q)).slice(0,30);
 w.querySelector('#admin-search-results').innerHTML=found.map(x=>`<button type="button" class="text-button" data-action="admin-word-pick" data-word="${esc(x.id)}">${esc(x.term)} · ${esc(x.translation)} <small>${esc(x.id)}</small></button>`).join('')||'<p>შედეგი არ მოიძებნა</p>';
}
function displayPane(root,key){
 const w=workspace(root);if(!w)return;
 if(!isOwner()&&!['content','edits','studio'].includes(key))throw Error('ეს განყოფილება მხოლოდ owner როლს აქვს');
 for(const pane of w.querySelectorAll('[data-admin-pane]'))pane.hidden=pane.dataset.adminPane!==key;
 for(const btn of w.querySelectorAll('.v175-admin-tabs [data-tab]'))btn.setAttribute('aria-selected',String(btn.dataset.tab===key));
}
async function loadOverview(root){
 const w=workspace(root),data=await ownerMetrics();if(!w?.isConnected)return;
 const metric=[['👥 მომხმარებლები','users'],['🧑‍🎓 პროფილები','profiles'],['✅ დასრულებული გაკვეთილები','lessons_completed'],['🔁 სიტყვების გამეორებები','reviews'],['📈 აქტივობები','events'],['📄 რედაქციები','overrides'],['🌐 გამოქვეყნებული','published'],['🛡️ ადმინისტრაცია','staff']];
 w.querySelector('#admin-overview-stats').innerHTML=metric.map(([label,key])=>`<div class="v175-stat"><span>${label}</span><strong>${Number(data?.[key]||0).toLocaleString('en-US')}</strong></div>`).join('');
 const recent=Array.isArray(data?.last7days)?data.last7days:[],byDay=new Map(recent.map(x=>[x.day,Number(x.events)||0]));
 const days=Array.from({length:7},(_,i)=>{const day=new Date();day.setUTCDate(day.getUTCDate()-(6-i));return day.toISOString().slice(0,10)});
 const max=Math.max(1,...days.map(d=>byDay.get(d)||0));
 w.querySelector('#admin-activity-chart').innerHTML=days.map(day=>`<div title="${day}: ${byDay.get(day)||0}"><b>${byDay.get(day)||0}</b><i style="--bar-height:${Math.max(5,Math.round((byDay.get(day)||0)/max*85))}px"></i><span>${day.slice(5)}</span></div>`).join('');
 status(root,'სტატისტიკა სერვერიდან განახლდა');
}
async function loadUsers(root){
 const w=workspace(root),rows=await ownerUsers(usersOffset);if(!w?.isConnected)return;
 w.querySelector('#admin-user-list').innerHTML=(Array.isArray(rows)?rows:[]).map(user=>{
  const own=user.user_id===w.dataset.loggedUid;
  return `<article class="v175-user" data-admin-user="${esc(user.user_id)}"><div><strong>${esc(user.email||user.display_name||'მომხმარებელი')}</strong><small> · ${user.verified?'✅ დადასტურებული':'⚠️ დაუდასტურებელი'}</small><small style="display:block">UUID: ${esc(user.user_id)}</small></div>
   <div class="v175-profile-fields"><label>სახელი<input name="display_name" value="${esc(user.display_name||'')}" maxlength="120" ${user.display_name===null?'disabled':''}></label>
   <label>დღიური მიზანი<input name="daily_goal" type="number" min="1" max="100" value="${Number(user.daily_goal)||15}" ${user.display_name===null?'disabled':''}></label>
   <label>დონე<select name="current_level" ${user.display_name===null?'disabled':''}>${levels.map(l=>`<option ${l===user.current_level?'selected':''}>${l}</option>`).join('')}</select></label></div>
   <p class="v190-user-status">Auth ანგარიში: ${user.banned_until&&new Date(user.banned_until)>new Date()?`⛔ დაბლოკილია ${esc(user.banned_until)}`:'✅ აქტიური'}</p>
   <div class="v190-user-actions">${!own&&user.role!=='owner'?`<button type="button" class="text-button" data-action="${user.banned_until&&new Date(user.banned_until)>new Date()?'admin-user-unban':'admin-user-ban'}" data-user="${esc(user.user_id)}">${user.banned_until&&new Date(user.banned_until)>new Date()?'🔓 განბლოკვა':'⛔ ანგარიშის დაბლოკვა'}</button>`:''}</div>
   <div class="v175-actions"><button type="button" class="gold-button" data-action="admin-user-save" data-user="${esc(user.user_id)}" ${user.display_name===null?'disabled':''}>💾 პროფილის შენახვა</button></div>
   <div class="v175-role-box"><label for="role-${esc(user.user_id)}">გუნდის როლი</label><select id="role-${esc(user.user_id)}" name="admin_role" ${own?'disabled':''}><option value="none" ${user.role==='none'?'selected':''}>მოსწავლე</option><option value="editor" ${user.role==='editor'?'selected':''}>რედაქტორი</option><option value="owner" ${user.role==='owner'?'selected':''}>დამაარსებელი</option></select><button type="button" class="text-button" data-action="admin-role-save" data-user="${esc(user.user_id)}" ${own?'disabled':''}>როლის შეცვლა</button></div>
  </article>`;
 }).join('')||'<p>მომხმარებელი ვერ მოიძებნა.</p>';
 status(root,`${usersOffset+1}–${usersOffset+rows.length} ანგარიში`);
}
async function loadEdits(root){
 const rows=await ownerEdits();const w=workspace(root);if(!w?.isConnected)return;
 w.querySelector('#admin-edits-list').innerHTML=rows.map(e=>`<div class="v175-edit-row"><div><strong>${esc(e.level)} · ${esc(e.kind)} · ${esc(e.content_id)}</strong><small>${e.is_published?'🟢 გამოქვეყნებული':'🟠 მონახაზი'} · ${esc(e.updated_at?.slice(0,16)||'')}</small></div><button class="text-button" type="button" data-action="admin-edit-open" data-level="${esc(e.level)}" data-kind="${esc(e.kind)}" data-item="${esc(e.content_id)}">რედაქტირება</button></div>`).join('')||'<p>დამატებითი რედაქციები ჯერ არ არის.</p>';
 status(root,`${rows.length} რედაქცია ჩაიტვირთა`);
}
function showSettings(root){
 const w=workspace(root),v=siteConfig();if(!w)return;
 w.querySelector('#admin-settings-form').innerHTML=`<div class="v175-config-grid">
  <label>საიტის სახელი<input id="v175-brand" maxlength="60" value="${esc(v.brand_name)}"></label>
  <label>ძირითადი ფერი<input type="color" id="v175-accent" value="${esc(v.accent)}"></label>
  <label class="wide">მთავარი გვერდის ქვესათაური<input id="v175-tagline" maxlength="160" value="${esc(v.tagline)}"></label>
  <label class="wide">შეტყობინების ზოლი (ცარიელი = გამორთული)<textarea id="v175-announcement" maxlength="320" rows="3">${esc(v.announcement)}</textarea></label>
  <label>ანიმაციის ინტენსივობა<select id="v175-motion"><option value="full" ${v.motion==='full'?'selected':''}>ბევრი ანიმაცია</option><option value="calm" ${v.motion==='calm'?'selected':''}>მშვიდი</option><option value="off" ${v.motion==='off'?'selected':''}>გამორთული</option></select></label>
 </div><h4>🧩 განყოფილებების ხელმისაწვდომობა</h4><div class="v175-switch-grid">${featureKeys.map(k=>`<label class="v175-switch"><input type="checkbox" data-site-feature="${k}" ${v.features[k]?'checked':''}> ${esc(featuresGe[k])}</label>`).join('')}</div>
 <div class="v175-actions"><button type="button" class="gold-button" data-action="admin-settings-save">💾 პარამეტრების შენახვა</button></div><p class="v175-admin-fineprint">მონიშნული განყოფილებები გამოჩნდება მოსწავლეებთან. დამაარსებელს შეუძლია მათი ხელახლა ჩართვა. უსაფრთხოების გამო ადმინისტრაციისა და პროფილის გვერდი აქ არ ითიშება.</p>`;
}
async function saveSettings(root){
 const w=workspace(root),features={};
 for(const k of featureKeys)features[k]=!!w.querySelector(`[data-site-feature="${k}"]`)?.checked;
 await saveSiteConfig({brand_name:w.querySelector('#v175-brand').value,tagline:w.querySelector('#v175-tagline').value,announcement:w.querySelector('#v175-announcement').value,accent:w.querySelector('#v175-accent').value,motion:w.querySelector('#v175-motion').value,features});
 status(root,'საიტის პარამეტრები შენახულია და მოქმედებს ✓');
}
async function loadAudit(root){
 const list=await ownerAudit(),w=workspace(root);if(!w?.isConnected)return;
 const actions={insert:'დაემატა',update:'შეიცვალა',delete:'წაიშალა'};
 w.querySelector('#admin-audit-list').innerHTML=list.map(r=>`<article class="v175-audit-row"><strong>${esc(actions[r.action]||r.action)} · ${esc(r.entity_type)}</strong><div>${esc(r.entity_key)}</div><span>🕒 ${esc(r.occurred_at?.replace('T',' ').slice(0,19)||'')} · ${esc(r.actor_id||'system')}</span></article>`).join('')||'<p>ისტორიაში ჯერ ჩანაწერი არ არის.</p>';
 status(root,`ბოლო ${list.length} ადმინისტრაციული მოვლენა`);
}
async function loadHealth(root){
 const s=await ownerSystemHealth(),w=workspace(root);if(!w?.isConnected)return;
 const rows=[['ინტერნეტ კავშირი',s.online],['Supabase კავშირი',s.server],['V17.5 მიგრაცია',s.migration],['უსაფრთხო როლი',s.role==='owner']];
 w.querySelector('#admin-health-list').innerHTML=rows.map(([text,good])=>`<div class="v175-health"><strong>${text}</strong><b class="${good?'':'bad'}">${good?'✓ მუშაა':'! შესამოწმებელია'}</b></div>`).join('');
 status(root,'სისტემა შემოწმებულია · '+new Date().toLocaleString('ka-GE'));
}
async function goTab(root,key){
 displayPane(root,key);
 if(key==='overview')await loadOverview(root);
 else if(key==='edits')await loadEdits(root);
 else if(key==='users'){usersOffset=0;await loadUsers(root)}
 else if(key==='settings')showSettings(root);
 else if(key==='audit')await loadAudit(root);
 else if(key==='system')await loadHealth(root);
 else if(key==='studio')await studioInit(root);
}
export async function adminAction(action,data={},root=document){
 const w=workspace(root);if(!w||!isAdmin())return false;
 w.dataset.loggedUid=remoteUser()?.id||'';
 try{
  switch(action){
   case 'admin-dashboard':await goTab(root,isOwner()?'overview':'content');break;
   case 'admin-tab':await goTab(root,data.tab);break;
   case 'admin-refresh':await loadOverview(root);break;
   case 'admin-edits-refresh':await loadEdits(root);break;
   case 'admin-audit-refresh':await loadAudit(root);break;
   case 'admin-system-refresh':await loadHealth(root);break;
   case 'admin-settings-save':await saveSettings(root);break;
   case 'admin-load':await showEditor(root);break;
   case 'admin-save':await saveEditor(root);break;
   case 'admin-delete':if(window.confirm('წავშალოთ მხოლოდ ეს რედაქცია?'))await removeEditor(root);break;
   case 'admin-word-find':await searchWords(root);break;
   case 'admin-word-pick':w.querySelector('#admin-item').value=data.word||'';w.querySelector('#admin-search-results').replaceChildren();await showEditor(root);break;
   case 'admin-edit-open':{
    displayPane(root,'content');const k=w.querySelector('#admin-kind'),l=w.querySelector('#admin-level');
    k.value=data.kind;l.value=data.level;adminControlChange(k,root);
    w.querySelector('#admin-item').value=data.item;await showEditor(root);break;
   }
   case 'admin-users-prev':usersOffset=Math.max(0,usersOffset-30);await loadUsers(root);break;
   case 'admin-users-next':usersOffset+=30;await loadUsers(root);break;
   case 'admin-users':await goTab(root,'users');break;
   case 'admin-role-save':{
    const row=[...w.querySelectorAll('[data-admin-user]')].find(x=>x.dataset.adminUser===data.user);
    if(!row)throw Error('მომხმარებელი ვერ მოიძებნა');
    const role=row.querySelector('[name="admin_role"]').value;
    if(!window.confirm('ნამდვილად შევცვალოთ ამ ანგარიშის როლი?'))break;
    await ownerSetRole(data.user,role);status(root,'როლი სერვერზე განახლდა ✓');await loadUsers(root);break;
   }
   case 'admin-user-ban':
   case 'admin-user-unban':{
    const row=[...w.querySelectorAll('[data-admin-user]')].find(x=>x.dataset.adminUser===data.user);if(!row)throw Error('მომხმარებელი ვერ მოიძებნა');
    const email=row.querySelector('strong')?.textContent?.trim()||'';const blocked=action==='admin-user-ban';
    const input=window.prompt(`საკონტროლოდ ჩაწერე ზუსტად ელფოსტა: ${email}`);
    if(input!==email){status(root,'მოქმედება გაუქმდა: ელფოსტა არ დაემთხვა');break;}
    await updateAccountBan(data.user,blocked,blocked?'owner confirmed account suspension':'owner confirmed account activation');
    status(root,blocked?'Auth ანგარიში დაიბლოკა':'Auth ანგარიში განიბლოკა');await loadUsers(root);break;
   }
   case 'admin-user-save':{
    const row=[...w.querySelectorAll('[data-admin-user]')].find(x=>x.dataset.adminUser===data.user);
    if(!row)throw Error('მომხმარებელი ვერ მოიძებნა');
    const profile={display_name:row.querySelector('[name="display_name"]').value,daily_goal:row.querySelector('[name="daily_goal"]').value,current_level:row.querySelector('[name="current_level"]').value};
    if(!window.confirm('შევინახოთ მოსწავლის სასწავლო პროფილის ცვლილებები?'))break;
    await updateProfile(data.user,profile);status(root,'მომხმარებლის სასწავლო პროფილი განახლდა ✓');break;
   }
   default:return false;
  }
 }catch(e){status(root,e.message,true)}
 return true;
}
