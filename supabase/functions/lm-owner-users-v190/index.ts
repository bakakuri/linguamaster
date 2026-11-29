// LinguaOS V19.0. Server-side Auth suspension; never expose SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from 'npm:@supabase/supabase-js@2.57.0';
const PROJECT_URL=Deno.env.get('SUPABASE_URL')||'';
const SERVICE_ROLE=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const ALLOWED=new Set((Deno.env.get('LINGUAOS_ADMIN_ORIGINS')||'https://linguamaster-rx16.vercel.app,https://linguamaster.site,https://www.linguamaster.site,http://127.0.0.1:8080,http://localhost:8080').split(',').map(s=>s.trim()));
function respond(status:number,value:Record<string,unknown>,origin:string){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Vary':'Origin',...(ALLOWED.has(origin)?{'Access-Control-Allow-Origin':origin}:{})}})}
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'';
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...(ALLOWED.has(origin)?{'Access-Control-Allow-Origin':origin}:{}) ,'Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin'}});
 if(!ALLOWED.has(origin))return respond(403,{error:'Origin denied'},origin);
 if(req.method!=='POST')return respond(405,{error:'Method not allowed'},origin);
 if(!PROJECT_URL||!SERVICE_ROLE)return respond(503,{error:'Server configuration unavailable'},origin);
 const bearer=req.headers.get('authorization')||'';
 if(!/^Bearer\s+[^\s]+$/i.test(bearer))return respond(401,{error:'Login required'},origin);
 try{
  const admin=createClient(PROJECT_URL,SERVICE_ROLE,{auth:{autoRefreshToken:false,persistSession:false}});
  const {data:{user:actor},error:authError}=await admin.auth.getUser(bearer.replace(/^Bearer\s+/i,''));
  if(authError||!actor)return respond(401,{error:'Session invalid'},origin);
  const {data:role,error:roleError}=await admin.from('lm_admin_roles').select('role').eq('user_id',actor.id).maybeSingle();
  if(roleError||role?.role!=='owner')return respond(403,{error:'Only owner can manage account suspension'},origin);
  const raw=await req.text();if(raw.length>1200)return respond(413,{error:'Request too large'},origin);
  const body=JSON.parse(raw);
  const id=body.user_id,blocked=body.blocked,reason=String(body.reason||'').trim().slice(0,180).replace(/[<>]/g,'');
  if(!/^[0-9a-f-]{36}$/i.test(id)||typeof blocked!=='boolean')return respond(400,{error:'Invalid request'},origin);
  if(id===actor.id)return respond(403,{error:'Owner cannot block own account'},origin);
  const {data:targetRole,error:targetRoleErr}=await admin.from('lm_admin_roles').select('role').eq('user_id',id).maybeSingle();
  if(targetRoleErr||targetRole?.role==='owner')return respond(403,{error:'Another owner cannot be suspended through this tool'},origin);
  const {data:found,error:findError}=await admin.auth.admin.getUserById(id);
  if(findError||!found?.user)return respond(404,{error:'Account not found'},origin);
  const {error:updateError}=await admin.auth.admin.updateUserById(id,{ban_duration:blocked?'876000h':'none'});
  if(updateError)return respond(502,{error:'Auth provider rejected the operation'},origin);
  // V19.1: a ban blocks new sign-ins and token refresh, but an already issued JWT stays valid
  // until it expires. Staff rights are checked per request in RLS, so removing the editor role
  // takes effect immediately. The previous role is kept in the audit log for a manual restore.
  let revokedRole='';
  if(blocked&&targetRole?.role){
   const {error:roleDeleteError}=await admin.from('lm_admin_roles').delete().eq('user_id',id);
   if(roleDeleteError)return respond(502,{error:'Account suspended, but the staff role could not be removed'},origin);
   revokedRole=targetRole.role;
  }
  const {error:auditError}=await admin.from('lm_admin_audit').insert({actor_id:actor.id,action:blocked?'ban':'unban',entity_type:'auth_user',entity_key:id,details:{reason,via:'owner-edge-v191',...(revokedRole?{revoked_role:revokedRole}:{})}});
  if(auditError)return respond(207,{ok:true,warning:'Auth changed but audit insert failed; confirm in Supabase Dashboard'},origin);
  return respond(200,{ok:true,user_id:id,blocked,recorded:true},origin);
 }catch{return respond(400,{error:'Invalid request or service unavailable'},origin)}
});
