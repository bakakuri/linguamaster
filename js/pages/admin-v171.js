// V17.1 protected course / lesson / vocabulary / learner profile editor.
import {escapeHTML as esc} from '../core/data.js';
import {isAdmin,isOwner,adminRoleName,readOverrides,writeOverride,deleteOverride,getProfiles,updateProfile} from '../core/admin-api-v171.js';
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
export function renderAdmin(){
 if(!isAdmin())return '<section class="v171-admin"><h2>წვდომა შეზღუდულია</h2><p>ადმინისტრატორის უფლებები საჭიროა.</p></section>';
 return `<section class="v171-admin" aria-label="ადმინისტრატორის პანელი">
 <div class="v171-admin-head"><h2>🛠️ ადმინისტრატორის პანელი</h2><p>როლი: ${esc(adminRoleName())} · უსაფრთხო Supabase RLS</p></div>
 <div class="v171-admin-tabs" role="group" aria-label="მართვის განყოფილებები">
 <button type="button" data-action="admin-show-content" class="gold-button">კურსები / გაკვეთილები / სიტყვები</button>
 <button type="button" data-action="admin-users" class="text-button" ${isOwner()?'':'hidden'}>მომხმარებლები (owner)</button></div>
 <p id="admin-status" role="status" aria-live="polite"></p>
 <div id="admin-content-area"><div class="v171-admin-form">
 <label>მასალის ტიპი<select id="admin-kind"><option value="course">კურსი</option><option value="lesson">გაკვეთილი</option><option value="word">სიტყვა</option></select></label>
 <label>CEFR დონე<select id="admin-level">${levels.map(l=>`<option value="${l}">${l}</option>`).join('')}</select></label>
 <label id="admin-item-label" hidden>გაკვეთილის ნომერი ან სიტყვის ID<input id="admin-item" type="text" placeholder="მაგ. de-greetings-01" value="A1" autocomplete="off"></label>
 <button class="text-button" type="button" data-action="admin-word-find" hidden>სიტყვის მოძებნა</button>
 <div id="admin-search-results" class="v171-admin-search"></div>
 <div class="v171-admin-button-row"><button class="gold-button" type="button" data-action="admin-load">მასალის გახსნა</button></div>
 <div id="admin-editor" class="v171-editor" hidden></div></div></div>
 <div id="admin-users-area" hidden><p>ადმინისტრატორს შეუძლია მომხმარებლების სასწავლო პროფილის დათვალიერება/რედაქტირება. პაროლები და Auth როლები აქ არ იცვლება.</p><div id="admin-user-list"></div><div class="v171-admin-button-row"><button class="text-button" data-action="admin-users-prev" type="button">← წინა</button><button class="text-button" data-action="admin-users-next" type="button">შემდეგი →</button></div></div>
 <p class="v171-note">შინაარსი ინახება ცალკე override-ცხრილში. ორიგინალი JSON, გაკვეთილის ID, სიტყვების ID და მომხმარებლის SRS უცვლელია. გამოქვეყნებული რედაქცია ხელმისაწვდომია ხელახლა ჩატვირთვის შემდეგ.</p></section>`;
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
async function showUsers(root){
 const w=workspace(root);const rows=await getProfiles(usersOffset);if(!w?.isConnected)return;
 const area=w.querySelector('#admin-user-list');
 area.innerHTML=rows.map(row=>`<article class="v171-user-row" data-admin-user="${esc(row.user_id)}">
 <small>UUID: ${esc(row.user_id)}</small>
 <label>სახელი<input name="display_name" maxlength="120" value="${esc(row.display_name)}"></label>
 <label>დღიური მიზანი<input name="daily_goal" type="number" min="1" max="100" value="${Number(row.daily_goal)||15}"></label>
 <label>დონე<select name="current_level">${levels.map(l=>`<option ${l===row.current_level?'selected':''}>${l}</option>`).join('')}</select></label>
 <button type="button" class="gold-button" data-action="admin-user-save" data-user="${esc(row.user_id)}">შენახვა</button></article>`).join('')||'<p>მომხმარებლები ამ გვერდზე არ მოიძებნა.</p>';
 status(root,`${usersOffset+1}–${usersOffset+rows.length} პროფილი · მხოლოდ სასწავლო პროფილის ველები`);
}
export async function adminAction(action,data,root=document){
 const w=workspace(root);if(!w||!isAdmin())return false;
 try{
  switch(action){
   case 'admin-show-content':w.querySelector('#admin-content-area').hidden=false;w.querySelector('#admin-users-area').hidden=true;break;
   case 'admin-users':if(!isOwner())throw Error('მომხმარებლების მართვა მხოლოდ owner როლს შეუძლია');w.querySelector('#admin-content-area').hidden=true;w.querySelector('#admin-users-area').hidden=false;usersOffset=0;await showUsers(root);break;
   case 'admin-load':await showEditor(root);break;
   case 'admin-save':await saveEditor(root);break;
   case 'admin-delete':if(window.confirm('წავშალოთ მხოლოდ ეს რედაქცია?'))await removeEditor(root);break;
   case 'admin-word-find':await searchWords(root);break;
   case 'admin-word-pick':w.querySelector('#admin-item').value=data.word||'';w.querySelector('#admin-search-results').replaceChildren();await showEditor(root);break;
   case 'admin-users-next':usersOffset+=30;await showUsers(root);break;
   case 'admin-users-prev':usersOffset=Math.max(0,usersOffset-30);await showUsers(root);break;
   case 'admin-user-save':{
    const row=[...w.querySelectorAll('[data-admin-user]')].find(x=>x.dataset.adminUser===data.user);
    if(!row)throw Error('მომხმარებელი ვერ მოიძებნა');
    await updateProfile(data.user,{display_name:row.querySelector('[name="display_name"]').value,daily_goal:row.querySelector('[name="daily_goal"]').value,current_level:row.querySelector('[name="current_level"]').value});
    status(root,'მომხმარებლის სასწავლო პროფილი განახლდა ✓');break;
   }
   default:return false;
  }
 }catch(e){status(root,e.message,true)}
 return true;
}
