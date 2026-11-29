import {saveProfile,remoteProfile} from '../core/supabase.js';
import {h,icon,heading,card,read,save,studyLang,motionClass} from './study-shared.js';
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
 ${card(`<h3>გარეგნობა და ანგარიში</h3><div class="settings-row"><span><b>თემა</b><small>ამ გვერდის ფონური ფერი</small></span><button type="button" class="settings-pill" data-action="study-settings-theme">${s.theme==='warm'?'ღია · ყვითელი':'თეთრი'} ›</button></div><div class="settings-row"><span><b>პირადი მონაცემები</b><small>ანგარიშის სესია და სასწავლო დემო</small></span><button type="button" class="settings-pill" data-action="study-settings-details">ნახვა ›</button></div><div class="settings-row"><span><b>სწავლის დემო-მონაცემების გასუფთავება</b><small>შლის ამ ენის საცდელ სტატუსებს</small></span><button type="button" class="settings-pill danger" data-action="study-settings-reset">${s.confirm?'დაადასტურე':'გასუფთავება'}</button></div><div class="settings-info" role="status">${s.confirm?'გასუფთავებისთვის კიდევ ერთხელ დააჭირე. მხოლოდ ახალი სასწავლო გვერდების სესიის მონაცემები წაიშლება.':''}</div><button type="button" class="settings-logout" data-action="logout">ანგარიშიდან გასვლა</button>`,'settings-section')}`;
}
export function renderSettingsCenter(){return `<div class="study-pane study-settings ${motionClass()} ${get().theme==='white'?'settings-white':''}">${workspace()}</div>`}
export function settingsAction(action,d,root){const pane=root.querySelector('.study-settings');if(!pane)return false;const s=get();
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
