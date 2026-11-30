// V19.2: public cards (name, photo, level) of learners, cached for the session.
import {fetchPublicProfiles,avatarUrl,remoteUser,remoteProfile} from './supabase.js';
import {escapeHTML} from './data.js';

const cache=new Map();
export async function loadPeople(ids){
 const missing=[...new Set(ids)].filter(id=>id&&!cache.has(id));
 if(missing.length){
  const rows=await fetchPublicProfiles(missing).catch(()=>[]);
  for(const r of rows)cache.set(r.user_id,r);
  for(const id of missing)if(!cache.has(id))cache.set(id,{user_id:id,display_name:'მოსწავლე'});
 }
 return cache;
}
export function person(id){
 const me=remoteUser()?.id===id?remoteProfile():null;
 const p=cache.get(id)||{};
 return {id,name:(me?.display_name||p.display_name||'მოსწავლე').trim(),avatar:me?.avatar_path??p.avatar_path??null,level:me?.current_level||p.current_level||'',bio:me?.bio??p.bio??''};
}
export function forgetPerson(id){cache.delete(id)}
// Photo, or the first letter on a colour chosen from the id, so everyone looks different.
export function avatarMarkup(id,size=40,extra=''){
 const p=person(id);
 if(p.avatar)return `<img class="lm-ava ${extra}" src="${escapeHTML(avatarUrl(p.avatar))}" alt="" width="${size}" height="${size}" style="--s:${size}px" loading="lazy" decoding="async">`;
 let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;
 const letter=[...p.name][0]?.toUpperCase()||'?';
 return `<span class="lm-ava lm-ava-letter ${extra}" style="--s:${size}px;--h:${h%360}" aria-hidden="true">${escapeHTML(letter)}</span>`;
}
