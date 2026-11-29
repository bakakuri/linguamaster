// Read-only metrics and owner-gated management functions. Actual access: Postgres RLS/RPC.
import {adminQuery,remoteUser} from './supabase.js';
import {isOwner,isAdmin} from './admin-api-v171.js';
const sameOwner=async job=>{
 if(!isOwner())throw Error('ეს განყოფილება მხოლოდ დამაარსებლისთვისაა');
 const id=remoteUser()?.id;
 const result=await job();
 if(remoteUser()?.id!==id)throw Error('სესია შეიცვალა; თავიდან შედი ანგარიშში');
 return result;
};
export const ownerMetrics=()=>sameOwner(()=>adminQuery('rpc/lm_admin_metrics_v175',{method:'POST',body:{}}));
export const ownerUsers=(offset=0)=>sameOwner(()=>adminQuery('rpc/lm_admin_users_v190',{method:'POST',body:{p_offset:Math.max(0,Math.floor(Number(offset)||0))}}));
export const ownerSetRole=(id,role)=>sameOwner(()=>{
 if(!/^[0-9a-f-]{36}$/i.test(id)||!['owner','editor','none'].includes(role))throw Error('როლი ან UUID არასწორია');
 return adminQuery('rpc/lm_admin_set_role_v175',{method:'POST',body:{p_user_id:id,p_role:role}});
});
export const ownerAudit=(limit=60)=>sameOwner(()=>adminQuery('lm_admin_audit',{filter:`?select=id,actor_id,action,entity_type,entity_key,details,occurred_at&order=occurred_at.desc&limit=${Math.min(100,Math.max(1,limit))}`}));
export const ownerEdits=async(limit=80)=>{
 if(!isAdmin())throw Error('რედაქციების ნახვა მხოლოდ ადმინისტრაციას შეუძლია');
 const id=remoteUser()?.id;const rows=await adminQuery('lm_content_overrides',{filter:`?select=kind,language,level,content_id,is_published,updated_at,updated_by&order=updated_at.desc&limit=${Math.min(150,Math.max(1,limit))}`});
 if(id!==remoteUser()?.id)throw Error('სესია შეიცვალა');return rows||[];
};
export const ownerSystemHealth=async()=>{
 const results={online:navigator.onLine!==false,server:false,migration:false,role:isOwner()?'owner':isAdmin()?'editor':'student',time:new Date().toISOString()};
 try{const data=await adminQuery('lm_site_settings',{filter:'?select=id,updated_at&id=eq.main&limit=1'});results.server=true;results.migration=Array.isArray(data)&&data.length===1}catch{results.server=false}
 return results;
};
