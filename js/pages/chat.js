// V19.2: one common chat for all learners. Polls every 6 s while open;
// the unread count is checked every 45 s everywhere else.
import {escapeHTML} from '../core/data.js';
import {remoteUser,fetchChatMessages,sendChatMessage,hideChatMessage,markChatRead,chatUnreadCount,isStaff} from '../core/supabase.js';
import {loadPeople,person,avatarMarkup} from '../core/people.js';

const safe=x=>escapeHTML(String(x??''));
let messages=[],lastId=0,timer=0,staff=false,sending=false,unread=0,unreadTimer=0,oldest=0,noOlder=false;

export function renderChat(){
 if(!remoteUser())return `<div class="internal-page chat-page"><section class="pf-card"><p>ჩატში შესასვლელად შედი ანგარიშზე.</p></section></div>`;
 return `<div class="internal-page chat-page">
  <section class="chat-box" aria-label="საერთო ჩათი">
   <header class="chat-head"><img src="assets/chat.png" alt=""><div><h1>საერთო ჩათი</h1><small>ისაუბრე სხვა მოსწავლეებთან · იყავი თავაზიანი</small></div></header>
   <div class="chat-log" data-chat-log role="log" aria-live="polite" aria-relevant="additions"><p class="chat-empty">იტვირთება…</p></div>
   <form class="chat-form" data-chat-form>
    <textarea name="body" rows="1" maxlength="1000" placeholder="დაწერე შეტყობინება…" aria-label="შეტყობინება" required></textarea>
    <button type="submit" class="chat-send" aria-label="გაგზავნა"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 20 4l-6.5 17-2.6-7.2z" fill="currentColor"/></svg></button>
   </form>
  </section>
 </div>`;
}

const timeFmt={format:d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const MONTHS=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
const dayFmt={format:d=>{const t=new Date();const y=new Date(t);y.setDate(t.getDate()-1);return d.toDateString()===t.toDateString()?'დღეს':d.toDateString()===y.toDateString()?'გუშინ':`${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear()!==t.getFullYear()?' '+d.getFullYear():''}`;}};
function messageMarkup(m,prev){
 const me=remoteUser()?.id===m.user_id,p=person(m.user_id),at=new Date(m.created_at);
 const day=at.toDateString(),prevDay=prev?new Date(prev.created_at).toDateString():'';
 const grouped=prev&&prev.user_id===m.user_id&&day===prevDay&&(at-new Date(prev.created_at))<5*60e3;
 return `${day!==prevDay?`<div class="chat-day"><span>${safe(dayFmt.format(at))}</span></div>`:''}
 <div class="chat-msg ${me?'is-me':''} ${grouped?'is-grouped':''}" data-msg="${m.id}">
  ${me?'':`<span class="chat-ava">${grouped?'':avatarMarkup(m.user_id,36)}</span>`}
  <div class="chat-bubble">
   ${me||grouped?'':`<b class="chat-name">${safe(p.name)}${p.level?` <small>${safe(p.level)}</small>`:''}</b>`}
   <p>${safe(m.body).replace(/\n/g,'<br>')}</p>
   <span class="chat-meta"><time datetime="${safe(m.created_at)}">${timeFmt.format(at)}</time>${me||staff?`<button type="button" class="chat-del" data-action="chat-hide" data-id="${m.id}" aria-label="შეტყობინების წაშლა">წაშლა</button>`:''}</span>
  </div>
 </div>`;
}

function render(root,{stick=true}={}){
 const log=root.querySelector('[data-chat-log]');if(!log)return;
 const nearBottom=log.scrollHeight-log.scrollTop-log.clientHeight<120;
 log.innerHTML=(noOlder||!messages.length?'':'<button type="button" class="chat-older" data-action="chat-older">ძველი შეტყობინებები</button>')
  +(messages.length?messages.map((m,i)=>messageMarkup(m,messages[i-1])).join(''):'<p class="chat-empty">ჯერ არავის დაუწერია. იყავი პირველი! 👋</p>');
 if(stick&&(nearBottom||!log.dataset.ready)){log.scrollTop=log.scrollHeight;log.dataset.ready='1';}
}

async function pull(root){
 if(!root.querySelector('[data-chat-log]'))return stop();
 try{
  const fresh=await fetchChatMessages(lastId?{after:lastId,limit:100}:{limit:40});
  if(!lastId&&fresh.length<40)noOlder=true;
  if(fresh.length||!lastId){
   await loadPeople(fresh.map(m=>m.user_id));
   const seen=new Set(messages.map(m=>m.id));
   messages.push(...fresh.filter(m=>!seen.has(m.id)));
   lastId=messages.at(-1)?.id||lastId;oldest=messages[0]?.id||0;
   render(root);
  }
  if(lastId&&document.visibilityState==='visible'){await markChatRead(lastId);setUnread(0);}
 }catch(e){const log=root.querySelector('[data-chat-log]');if(log&&!messages.length)log.innerHTML=`<p class="chat-empty">ჩატი ვერ ჩაიტვირთა: ${safe(e.message)}</p>`;}
}

export async function mountChat(root){
 stop();
 if(!root.querySelector('[data-chat-log]')||!remoteUser())return;
 messages=[];lastId=0;oldest=0;noOlder=false;
 staff=await isStaff();
 await pull(root);
 timer=setInterval(()=>{if(document.visibilityState==='visible')pull(root);},6000);
 const ta=root.querySelector('[data-chat-form] textarea');
 ta?.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,140)+'px';});
 ta?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(hover:hover)').matches){e.preventDefault();ta.form.requestSubmit();}});
}
function stop(){clearInterval(timer);timer=0;}

export async function chatSubmit(form,root,{toast=()=>{}}={}){
 if(sending)return;
 const ta=form.elements.body,text=ta.value.trim();if(!text)return;
 sending=true;form.classList.add('is-sending');
 try{
  const row=await sendChatMessage(text);
  ta.value='';ta.style.height='auto';
  if(row&&!messages.some(m=>m.id===row.id)){messages.push(row);lastId=Math.max(lastId,row.id);render(root);
   root.querySelector('[data-chat-log]').scrollTop=1e9;markChatRead(row.id).catch(()=>{});}
 }catch(e){toast(/ხშირად|ლიმიტი/.test(e.message)?e.message:'გაგზავნა ვერ მოხერხდა: '+e.message);}
 finally{sending=false;form.classList.remove('is-sending');ta.focus();}
}

export async function chatAction(root,action,d,{toast=()=>{}}={}){
 if(action==='chat-hide'){
  if(!confirmHide())return true;
  try{await hideChatMessage(d.id);messages=messages.filter(m=>String(m.id)!==String(d.id));render(root,{stick:false});}
  catch(e){toast('წაშლა ვერ მოხერხდა: '+e.message);}
  return true;
 }
 if(action==='chat-older'){
  const older=await fetchChatMessages({before:oldest,limit:40}).catch(()=>[]);
  if(older.length<40)noOlder=true;
  await loadPeople(older.map(m=>m.user_id));
  messages=[...older,...messages];oldest=messages[0]?.id||0;
  const log=root.querySelector('[data-chat-log]'),h=log.scrollHeight;
  render(root,{stick:false});log.scrollTop=log.scrollHeight-h;
  return true;
 }
 return false;
}
// The chat delete button sits right next to the text; a second tap confirms.
let pendingHide=0;
function confirmHide(){const now=Date.now();if(now-pendingHide<2500){pendingHide=0;return true;}pendingHide=now;
 document.dispatchEvent(new CustomEvent('linguamaster-toast',{detail:'წასაშლელად კიდევ ერთხელ დააჭირე'}));return false;}

// ---------- unread badge ----------
function setUnread(n){
 unread=n;
 for(const b of document.querySelectorAll('[data-unread]')){b.textContent=n>99?'99+':String(n);b.hidden=!n;}
 document.title=(n?`(${n}) `:'')+document.title.replace(/^\(\d+\+?\) /,'');
}
export function refreshUnread(){
 if(!remoteUser()){setUnread(0);return;}
 if(timer&&document.querySelector('[data-chat-log]'))return;
 chatUnreadCount().then(setUnread).catch(()=>{});
}
export function startUnreadWatch(){
 clearInterval(unreadTimer);refreshUnread();
 unreadTimer=setInterval(()=>{if(document.visibilityState==='visible')refreshUnread();},45000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshUnread();});
}
export function currentUnread(){return unread;}
