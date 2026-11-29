// Learner-side support requests, role-authorized through lm_support_tickets RLS.
import {escapeHTML as esc} from '../core/data.js';
import {adminQuery,remoteUser} from '../core/supabase.js';
export const renderSupport=()=>`<section class="v188-learner"><h2>💬 მხარდაჭერა</h2><p>გაქვს პრობლემა გაკვეთილთან, ანგარიშთან ან მოსმენასთან? მოგვწერე და ნახე მოთხოვნის სტატუსი.</p>
 <div class="v188-panel"><label class="v188-field"><span>თემა</span><input id="support-subject" maxlength="160" placeholder="მაგ. ხმა არ მუშაობს"></label>
 <label class="v188-field"><span>შეტყობინება</span><textarea id="support-message" rows="5" maxlength="2000" placeholder="აღწერე პრობლემა პირადი მონაცემების გარეშე"></textarea></label>
 <button type="button" class="gold-button" data-action="support-send">📨 მოთხოვნის გაგზავნა</button><p id="support-status" role="status"></p></div>
 <div class="v188-panel"><h3>ჩემი მოთხოვნები</h3><div id="support-list">იტვირთება…</div></div></section>`;
export async function refreshSupport(root=document){const el=root.querySelector('#support-list');if(!el)return;
 const owner=remoteUser()?.id;if(!owner){el.textContent='ავტორიზაცია აუცილებელია';return}
 try{const data=await adminQuery('lm_support_tickets',{filter:`?select=subject,message,status,admin_note,created_at&user_id=eq.${encodeURIComponent(owner)}&order=created_at.desc&limit=20`});
  if(remoteUser()?.id!==owner||!el.isConnected)return;
  el.innerHTML=(data||[]).map(x=>`<article class="v188-ticket"><strong>${esc(x.subject)} · ${esc(x.status)}</strong><p>${esc(x.message)}</p>${x.admin_note?`<p><b>პასუხი: </b>${esc(x.admin_note)}</p>`:''}<small>${esc(x.created_at?.slice(0,16)||'')}</small></article>`).join('')||'მოთხოვნები ჯერ არ გაქვს.';
 }catch(e){el.textContent='მოთხოვნების ჩატვირთვა ვერ მოხერხდა: '+e.message;}
}
export async function sendSupport(root=document){const area=root.querySelector('#support-status'),id=remoteUser()?.id;
 if(!id){area.textContent='გთხოვ, ჯერ შეხვიდე ანგარიშში';return}
 const subject=root.querySelector('#support-subject')?.value.trim()||'',message=root.querySelector('#support-message')?.value.trim()||'';
 if(subject.length<3||subject.length>160||message.length<5||message.length>2000||/[<>]/.test(subject+message)){area.textContent='შეავსე თემა (3–160) და აღწერა (5–2000)';return}
 try{await adminQuery('lm_support_tickets',{method:'POST',body:{user_id:id,subject,message}});if(remoteUser()?.id!==id)return;
  area.textContent='მოთხოვნა გაიგზავნა ✓';root.querySelector('#support-subject').value='';root.querySelector('#support-message').value='';await refreshSupport(root);
 }catch(e){area.textContent='შეცდომა: '+e.message;}
}
