// Owner-only Auth admin request. No privileged secret is exposed to the browser.
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,accessToken,remoteUser} from './supabase.js';
import {isOwner} from './admin-api-v171.js';
export async function ownerBanRequest({user_id,blocked,reason=''}){
 if(!isOwner()||!remoteUser()?.id)throw Error('დამაარსებლის ანგარიში აუცილებელია');
 const caller=remoteUser().id;
 if(!/^[0-9a-f-]{36}$/i.test(user_id)||caller===user_id)throw Error('მომხმარებლის UUID არასწორია');
 const response=await fetch(`${SUPABASE_URL}/functions/v1/lm-owner-users-v190`,{
  method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${await accessToken()}`},
  body:JSON.stringify({user_id,blocked:!!blocked,reason:String(reason).slice(0,180)})
 });
 if(remoteUser()?.id!==caller)throw Error('სესია შეიცვალა');
 const body=await response.json().catch(()=>({}));
 if(!response.ok||body?.ok!==true)throw Error(body?.error||'სერვერული ადმინისტრაციული მოქმედება ვერ შესრულდა');
 return body;
}
