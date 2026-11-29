import {saveProfile,remoteProfile,favoriteConflicts,resolveFavoriteConflict,flushOutbox,pendingOperations,
 failedOperations,retryFailedOperation,discardFailedOperation} from '../core/supabase.js';
import {runDeviceChecks,reportText} from '../core/device-diagnostics.js';
import {h,icon,heading,card,read,save,studyLang,motionClass} from './study-shared.js';
let latestDiagnostics=null;
const defaults={level:'A1',reminders:false,autoAudio:true,animations:true,sounds:false,theme:'warm',confirm:false};
const get=()=>read('settings',{...defaults,level:remoteProfile()?.current_level||'A1'});
const languages=[['de','გერმანული'],['en','ინგლისური'],['es','ესპანური'],['fr','ფრანგული'],['it','იტალიური']];
function toggle(label,sub,name,checked){return `<button type="button" class="settings-row" role="switch" aria-checked="${checked}" data-action="study-settings-toggle" data-setting="${name}"><span><b>${h(label)}</b><small>${h(sub)}</small></span><span class="settings-switch ${checked?'on':''}" aria-hidden="true"><i></i></span></button>`}
function workspace(){const s=get();return `${heading('პარამეტრები','მოირგე LinguaOS შენს სურვილზე','settings')}
 ${card(`<h3>ენა და სწავლა</h3><label class="settings-select-row"><span>სასწავლო ენა</span><select id="study-settings-language" aria-label="სასწავლო ენა">${languages.map(([code,name])=>`<option value="${code}" ${studyLang()===code?'selected':''}>${name}</option>`).join('')}</select></label>
 <label class="settings-select-row"><span>დღიური მიზანი (მოქმედება)</span><select id="study-settings-daily-goal" aria-label="დღიური აქტივობის მიზანი">${[5,10,15,20,30].map(v=>`<option value="${v}" ${Number(remoteProfile()?.daily_goal||15)===v?'selected':''}>${v}</option>`).join('')}</select></label>
 <div class="settings-select-row"><span>ინტერფეისის ენა</span><span class="settings-static">ქართული <small>ამჟამად ხელმისაწვდომი</small></span></div>
 <label class="settings-select-row"><span>სასწავლო დონე</span><select id="study-settings-level" aria-label="სასწავლო დონე">${['A1','A2','B1','B2','C1','C2'].map(v=>`<option ${s.level===v?'selected':''}>${v}</option>`).join('')}</select></label>`,'settings-section')}
 ${card(`<h3>შეტყობინებები და ხმა</h3>${toggle('ყოველდღიური შეხსენება','დემო პარამეტრი · არა push შეტყობინება','reminders',s.reminders)}${toggle('ავტომატური აუდიო','შემდეგ ფრაზაზე გადასვლისას','autoAudio',s.autoAudio)}${toggle('ანიმაციები','მოძრაობები სასწავლო გვერდებზე','animations',s.animations)}${toggle('ხმოვანი ეფექტები','დემო პარამეტრი','sounds',s.sounds)}<p class="study-note">შეხსენებები და ეფექტები ამ დემოში მხოლოდ პარამეტრებად ინახება; სისტემური push შეტყობინებები და ხმოვანი ეფექტების ბიბლიოთეკა ჯერ არ არის დაკავშირებული.</p>`,'settings-section')}
 ${card(`<h3>გარეგნობა და ანგარიში</h3><div class="settings-row"><span><b>თემა</b><small>ამ გვერდის ფონური ფერი</small></span><button type="button" class="settings-pill" data-action="study-settings-theme">${s.theme==='warm'?'ღია · ყვითელი':'თეთრი'} ›</button></div><div class="settings-row"><span><b>პირადი მონაცემები</b><small>ანგარიშის სესია და სასწავლო დემო</small></span><button type="button" class="settings-pill" data-action="study-settings-details">ნახვა ›</button></div><div class="settings-row"><span><b>სწავლის დემო-მონაცემების გასუფთავება</b><small>შლის ამ ენის საცდელ სტატუსებს</small></span><button type="button" class="settings-pill danger" data-action="study-settings-reset">${s.confirm?'დაადასტურე':'გასუფთავება'}</button></div><div class="settings-info" role="status">${s.confirm?'გასუფთავებისთვის კიდევ ერთხელ დააჭირე. მხოლოდ ახალი სასწავლო გვერდების სესიის მონაცემები წაიშლება.':''}</div><button type="button" class="settings-logout" data-action="logout">ანგარიშიდან გასვლა</button>`,'settings-section')}
 ${card(`<h3>📱 მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა</h3>
 <p class="lm-diag-help">რეალურად ამოწმებს Supabase-ს, ავტორიზებულ სატესტო ჩაწერა/წაკითხვა/წაშლას, ადგილობრივ მონაცემებს, ოფლაინ ფაილებსა და გასაგზავნ რიგს. ანგარიშის პაროლი ან ტოკენები ანგარიშში არ შედის.</p>
 <div class="lm-diag-actions"><button type="button" class="settings-pill lm-diag-start" data-action="study-settings-diagnostics">შემოწმების დაწყება</button>
 <button type="button" class="settings-pill" data-action="study-settings-sync-now">სინქრონიზაცია ახლავე</button>
 <button type="button" class="settings-pill" data-action="study-settings-diagnostics-copy">ანგარიშის კოპირება</button></div>
 <p class="lm-diag-status" role="status" aria-live="polite">ტესტი ჯერ არ ჩატარებულა.</p><div class="lm-diag-results"></div>
 <textarea class="lm-diag-report" readonly hidden aria-label="დიაგნოსტიკის ანგარიში"></textarea>
 <p class="study-note">მეორე მოწყობილობაზე იმავე ანგარიშით შედი. პირველ მოწყობილობაზე მონიშნე სიტყვა, გაუშვი „სინქრონიზაცია ახლავე“ და მეორეზე გახსენი ლექსიკა თავიდან. Android-ის მიკროფონის ნებართვასა და ორი ფიზიკური მოწყობილობის სრულ სცენარს ეს დიაგნოსტიკა ავტომატურად ვერ ადასტურებს.</p>`,'settings-section')}
 ${card(`<h3>🔄 რჩეულების სინქრონიზაციის კონფლიქტები</h3>
 <p class="study-note">თუ მეორე მოწყობილობამ იგივე სიტყვა შეცვალა, ოფლაინ ცვლილება ჩუმად აღარ გადაფარავს მას. თვითონ აირჩიე, რომელი ვერსია შენარჩუნდეს.</p>
 <button type="button" class="settings-pill" data-action="study-settings-conflicts-refresh">კონფლიქტების შემოწმება</button>
 <p class="lm-conflict-status" role="status">ჯერ არ შემოწმებულა.</p>
 <div class="lm-conflict-list"></div>`,'settings-section')}
 ${card(`<h3>⚠ სერვერის მიერ უარყოფილი ჩანაწერები</h3>
 <p class="study-note">თუ სერვერმა ცვლილება ვერ მიიღო (მაგ. ტელეფონის არასწორი საათის ან ბაზის ცვლილების გამო), ის აქ გადადის და დანარჩენი ცვლილებები ჩვეულებრივ იგზავნება. შეგიძლია ხელახლა სცადო ან წაშალო.</p>
 <button type="button" class="settings-pill" data-action="study-settings-failed-refresh">უარყოფილი ჩანაწერების შემოწმება</button>
 <p class="lm-failed-status" role="status">ჯერ არ შემოწმებულა.</p>
 <div class="lm-failed-list"></div>`,'settings-section')}`;
}
function describeOperation(row){
 const b=row.body||{};
 if(row.table==='rpc/lm_apply_word_review')return 'სიტყვის გამეორება · '+(b.p_word_id||'');
 if(row.table==='rpc/lm_complete_lesson_once')return `გაკვეთილი · ${b.p_level||''} · ${b.p_lesson_id||''}`;
 if(row.table==='rpc/lm_set_word_favorite_v2'||row.table==='rpc/lm_set_word_favorite')return 'რჩეული · '+(b.p_word_id||'');
 if(row.table==='lm_study_events')return 'აქტივობა · '+(b.event_type||'');
 if(row.table==='lm_lesson_attempts')return `გაკვეთილის პასუხი · ${b.level||''} · ${b.lesson_id||''}`;
 if(row.table==='lm_profiles')return 'პროფილის პარამეტრები';
 return String(row.table||'ჩანაწერი');
}
async function refreshFailed(pane){
 const list=pane.querySelector('.lm-failed-list'),status=pane.querySelector('.lm-failed-status');
 if(!list)return;
 try{
  const rows=await failedOperations();
  if(status)status.textContent=rows.length?`${rows.length} ჩანაწერი სერვერმა უარყო`:'უარყოფილი ჩანაწერი არ არის ✓';
  list.innerHTML=rows.map(row=>`<article class="lm-conflict-item"><b>${h(describeOperation(row))}</b>
   <small>${h(String(row.created_at||'').slice(0,16).replace('T',' '))} · ${h(String(row.http_status||''))} ${h(row.reason||'')}</small>
   <div class="lm-conflict-actions"><button type="button" class="settings-pill" data-action="study-settings-failed-retry" data-seq="${Number(row.seq)}">ხელახლა ცდა</button>
   <button type="button" class="settings-pill danger" data-action="study-settings-failed-discard" data-seq="${Number(row.seq)}">წაშლა</button></div></article>`).join('');
 }catch(error){if(status)status.textContent='შემოწმება ვერ მოხერხდა: '+String(error?.message||error)}
}
async function applyFailedDecision(action,seq,pane){
 const status=pane.querySelector('.lm-failed-status');
 if(action==='study-settings-failed-discard'&&typeof confirm==='function'&&!confirm('ეს ცვლილება სამუდამოდ წაიშლება და სერვერზე აღარ გაიგზავნება. გავაგრძელოთ?'))return;
 const buttons=[...pane.querySelectorAll('.lm-failed-list button')];
 buttons.forEach(b=>b.disabled=true);
 if(status)status.textContent='მიმდინარეობს…';
 try{
  if(action==='study-settings-failed-retry')await retryFailedOperation(seq);
  else await discardFailedOperation(seq);
  await refreshFailed(pane);
 }catch(error){if(status)status.textContent='ვერ შესრულდა: '+String(error?.message||error)}
 finally{buttons.forEach(b=>{if(b.isConnected)b.disabled=false})}
}
async function performDiagnostics(pane){
 const status=pane.querySelector('.lm-diag-status'),results=pane.querySelector('.lm-diag-results');
 const btn=pane.querySelector('.lm-diag-start');
 if(btn?.disabled)return;
 if(btn)btn.disabled=true;
 if(status)status.textContent='შემოწმება მიმდინარეობს…';
 try{
  const report=await runDeviceChecks(({running,results:items})=>{
   if(!pane.isConnected)return;
   if(status)status.textContent=running?'მიმდინარეობს: '+running:'შედეგები განახლდა';
   if(results)results.innerHTML=items.map(c=>`<div class="lm-diag-row lm-diag-${c.status}"><b>${c.status==='ok'?'✓':c.status==='warning'?'!':'×'} ${h(c.label)}</b><span>${h(c.description)}</span></div>`).join('');
  });
  latestDiagnostics=report;
  if(status)status.textContent=`შემოწმება დასრულდა: ${report.checks.filter(c=>c.status==='ok').length}/${report.checks.length} წარმატებული`;
 }catch(error){if(status)status.textContent='დიაგნოსტიკა ვერ დასრულდა: '+h(String(error.message||error))}
 finally{if(btn)btn.disabled=false}
}
async function copyDiagnostics(pane){
 const output=pane.querySelector('.lm-diag-report'),status=pane.querySelector('.lm-diag-status');
 if(!latestDiagnostics){if(status)status.textContent='ჯერ გაუშვი დიაგნოსტიკა';return}
 const txt=reportText(latestDiagnostics);
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(txt);
 if(status)status.textContent='ანგარიში დაკოპირებულია — შეგიძლია ჩატში ჩასვა';}
 catch{if(output){output.hidden=false;output.value=txt;output.select()}if(status)status.textContent='ანგარიში ქვემოთ გამოჩნდა — მონიშნე და დააკოპირე';}
}
async function syncNow(pane){
 const status=pane.querySelector('.lm-diag-status');
 const button=pane.querySelector('[data-action="study-settings-sync-now"]');
 if(button?.disabled)return;
 if(button)button.disabled=true;
 if(status)status.textContent='გასაგზავნი ცვლილებები მოწმდება…';
 try{
  if(navigator.onLine===false)throw Error('ამჟამად ინტერნეტი არ არის — ცვლილებები ადგილობრივად ინახება.');
  const before=(await pendingOperations()).length;
  const completed=await flushOutbox();
  const after=(await pendingOperations()).length;
  const issues=(await favoriteConflicts()).length,rejected=(await failedOperations()).length;
  if(status)status.textContent=`გაიგზავნა ${completed} ცვლილება (მანამდე ${before}); დარჩა ${after} რიგში, ${issues} კონფლიქტი, ${rejected} უარყოფილი.${after||issues||rejected?' ბრაუზერის მონაცემები არ წაშალო.':' ✓'}`;
 }catch(error){if(status)status.textContent='სინქრონიზაცია ვერ დასრულდა: '+String(error?.message||error)}
 finally{if(button)button.disabled=false}
}
async function refreshConflicts(pane){
 const list=pane.querySelector('.lm-conflict-list'),status=pane.querySelector('.lm-conflict-status');
 if(!list)return;
 try{
  const rows=await favoriteConflicts();
  if(status)status.textContent=rows.length?`${rows.length} კონფლიქტია გადასაწყვეტი`:'კონფლიქტები არ არის ✓';
  list.innerHTML=rows.map(row=>{
   const body=row.body||{},id=String(body.p_word_id||body.word_id||'სიტყვა'),lang=String(body.p_language||body.language||'');
   const wanted=body.p_favorite??body.favorite;
   const remote=row.remote||{};
   return `<article class="lm-conflict-item"><b>${h(lang)} · ${h(id)}</b>
    <small>მოწყობილობაზე: ${wanted?'რჩეული ⭐':'არ არის რჩეული'} · სერვერზე: ${remote.favorite?'რჩეული ⭐':'არ არის რჩეული'}</small>
    <div class="lm-conflict-actions"><button type="button" class="settings-pill" data-action="study-settings-conflicts-use-server" data-seq="${row.seq}">დავტოვოთ სერვერის</button>
    <button type="button" class="settings-pill" data-action="study-settings-conflicts-use-local" data-seq="${row.seq}">ჩემი ცვლილების გამოყენება</button></div></article>`;
  }).join('');
 }catch(error){if(status)status.textContent='კონფლიქტების შემოწმება ვერ მოხერხდა: '+String(error?.message||error)}
}
async function applyConflictDecision(action,seq,pane){
 const status=pane.querySelector('.lm-conflict-status');
 const buttons=[...pane.querySelectorAll('.lm-conflict-actions button')];
 buttons.forEach(b=>b.disabled=true);
 if(status)status.textContent='გადაწყვეტილება ინახება…';
 try{
  await resolveFavoriteConflict(seq,action==='study-settings-conflicts-use-local');
  await refreshConflicts(pane);
 }catch(error){if(status)status.textContent='ვერ შესრულდა: '+String(error?.message||error)}
 finally{buttons.forEach(b=>b.disabled=false)}
}
export function renderSettingsCenter(){return `<div class="study-pane study-settings ${motionClass()} ${get().theme==='white'?'settings-white':''}">${workspace()}</div>`}
export function settingsAction(action,d,root){const pane=root.querySelector('.study-settings');if(!pane)return false;const s=get();
 if(action==='study-settings-conflicts-refresh'){refreshConflicts(pane);return true;}
 if(action==='study-settings-conflicts-use-server'||action==='study-settings-conflicts-use-local'){applyConflictDecision(action,d.seq,pane);return true;}
 if(action==='study-settings-failed-refresh'){refreshFailed(pane);return true;}
 if(action==='study-settings-failed-retry'||action==='study-settings-failed-discard'){applyFailedDecision(action,d.seq,pane);return true;}
 if(action==='study-settings-diagnostics'){performDiagnostics(pane);return true;}
 if(action==='study-settings-sync-now'){syncNow(pane);return true;}
 if(action==='study-settings-diagnostics-copy'){copyDiagnostics(pane);return true;}
 if(action==='study-settings-toggle'){const field=d.setting;if(!Object.hasOwn(defaults,field)||typeof defaults[field]!=='boolean'||field==='confirm')return true;s[field]=!s[field];}
 else if(action==='study-settings-theme'){s.theme=s.theme==='warm'?'white':'warm';}
 else if(action==='study-settings-details'){
  const info=pane.querySelector('.settings-info');if(info)info.textContent='პარამეტრები ამ ბრაუზერის მიმდინარე სესიაში ინახება. ანგარიშის პაროლი აქ არ გამოჩნდება.';return true;
 }else if(action==='study-settings-reset'){
  if(!s.confirm)s.confirm=true;
  else{for(const section of ['listening','speaking','quiz','grammar']){
   // Each new study page exposes one versioned key per user/language.
   const suffix=`:${studyLang()}:${section}`;
   for(let i=sessionStorage.length-1;i>=0;i--){const k=sessionStorage.key(i);if(k?.startsWith('linguaos-study-v13:')&&k.endsWith(suffix))sessionStorage.removeItem(k);}
  }s.confirm=false;}
 }else return false;
 save('settings',s);pane.classList.toggle('settings-white',s.theme==='white');pane.classList.toggle('study-no-motion',s.animations===false);pane.innerHTML=workspace();return true;
}
export function settingsLevelChange(value,root){const pane=root.querySelector('.study-settings');if(!pane)return;const s=get();if(!['A1','A2','B1','B2','C1','C2'].includes(value))return;s.level=value;save('settings',s);saveProfile({current_level:value}).catch(e=>console.warn('Level sync:',e.message));}

export async function settingsDailyGoalChange(value){
 const n=Number(value);if(![5,10,15,20,30].includes(n))return;
 await saveProfile({daily_goal:n});
}
