// V19.2: leaderboard card on the home page (XP from the server; same formula as progressXP).
import {escapeHTML} from '../core/data.js';
import {selectedLanguage} from '../core/store.js';
import {remoteUser,fetchLeaderboard} from '../core/supabase.js';
import {loadPeople,avatarMarkup} from '../core/people.js';

const safe=x=>escapeHTML(String(x??''));
const medal=r=>r===1?'🥇':r===2?'🥈':r===3?'🥉':`<span class="lb-rank">${r}</span>`;
export function leaderboardSlot(){
 if(!remoteUser())return '';
 return `<section class="lb-card" data-leaderboard aria-label="ლიდერბორდი">
  <div class="section-heading"><h2><img src="assets/trophy.png" alt="" class="heading-icon"> ლიდერბორდი</h2><small>XP · ${safe(selectedLanguage().toUpperCase())}</small></div>
  <ol class="lb-list"><li class="lb-row lb-skeleton"></li><li class="lb-row lb-skeleton"></li><li class="lb-row lb-skeleton"></li></ol>
 </section>`;
}
export async function mountLeaderboard(root){
 const box=root.querySelector('[data-leaderboard] .lb-list');if(!box)return;
 try{
  const rows=await fetchLeaderboard(selectedLanguage(),5);
  await loadPeople(rows.map(r=>r.user_id));
  if(!box.isConnected)return;
  const top=rows.filter(r=>r.rank<=5),me=rows.find(r=>r.is_me&&r.rank>5);
  const row=r=>`<li class="lb-row ${r.is_me?'is-me':''}"><span class="lb-medal">${medal(r.rank)}</span>${avatarMarkup(r.user_id,38)}<span class="lb-name"><b>${safe(r.display_name)}${r.is_me?' <small>(შენ)</small>':''}</b><small>${safe(r.current_level||'')}</small></span><span class="lb-xp">${Number(r.xp).toLocaleString('ka-GE')} XP</span></li>`;
  box.innerHTML=rows.length?top.map(row).join('')+(me?`<li class="lb-gap" aria-hidden="true">⋯</li>${row(me)}`:''):'<li class="lb-empty">ჯერ არავის დაუგროვებია XP. დაასრულე გაკვეთილი და პირველი იქნები!</li>';
 }catch(e){box.innerHTML=`<li class="lb-empty">ლიდერბორდი ვერ ჩაიტვირთა</li>`;}
}
