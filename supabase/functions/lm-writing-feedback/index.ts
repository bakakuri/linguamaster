import { analyzeWriting } from './engine.mjs';
import { RULE_COUNT,RULE_VERSION } from './grammar.mjs';
const URL=Deno.env.get('SUPABASE_URL')||'';
const FALLBACK=Deno.env.get('SUPABASE_ANON_KEY')||'';
const reply=(code,body)=>new Response(JSON.stringify(body),{status:code,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
 'Access-Control-Allow-Origin':'*',
 'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
 'Access-Control-Allow-Methods':'GET,POST,OPTIONS'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return reply(200,{ok:true});
 if(req.method!=='POST'&&req.method!=='GET')return reply(405,{error:'METHOD_NOT_ALLOWED'});
 const auth=req.headers.get('authorization')||'';
 const apikey=req.headers.get('apikey')||FALLBACK;
 if(!/^Bearer\s+[\w.\-]+$/.test(auth)||!apikey||!URL)return reply(401,{error:'AUTH_REQUIRED'});
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 try{
  const response=await fetch(URL+'/auth/v1/user',{headers:{Authorization:auth,apikey},signal:controller.signal});
  if(!response.ok||!(await response.json())?.id)return reply(401,{error:'INVALID_SESSION'});
 }catch{return reply(503,{error:'AUTH_SERVICE_UNAVAILABLE'})}
 finally{clearTimeout(timer)}
 // GET confirms the authenticated Edge Function is reachable without sending learner text.
 if(req.method==='GET')return reply(200,{protocol:'linguaos-assessment.v1',status:'ready',
   service:'lm-writing-feedback',rule_version:RULE_VERSION,patterns:RULE_COUNT,
   evaluation:'rule_based_suggestions_only',text_received:false});
 let body;
 try{
  if(Number(req.headers.get('content-length')||0)>12000)return reply(413,{error:'REQUEST_TOO_LARGE'});
  const raw=await req.text();if(raw.length>12000)return reply(413,{error:'REQUEST_TOO_LARGE'});
  body=JSON.parse(raw);
  if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid');
 }catch{return reply(400,{error:'INVALID_JSON'})}
 if(body.protocol!=='linguaos-assessment.v1'||body.consent!==true||body.mode!=='writing')
  return reply(422,{error:'WRITING_AND_EXPLICIT_CONSENT_REQUIRED'});
 if(typeof body.response_text!=='string'||body.response_text.length>4000||!body.response_text.trim()
 ||!['B2','C1','C2'].includes(body.level))return reply(422,{error:'INVALID_CONTENT'});
 const rpc=await fetch(URL+'/rest/v1/rpc/lm_assessment_claim',{method:'POST',headers:{
  Authorization:auth,apikey,'Content-Type':'application/json'},
  body:JSON.stringify({p_request_id:crypto.randomUUID(),p_mode:'writing',
   p_bytes:new TextEncoder().encode(body.response_text).length})}).catch(()=>null);
 if(!rpc)return reply(503,{error:'RATE_LIMIT_SERVICE_UNAVAILABLE'});
 if(!rpc.ok){const msg=await rpc.text().catch(()=>'');
  return reply(/daily limit reached/i.test(msg)?429:503,{
   error:/daily limit reached/i.test(msg)?'DAILY_LIMIT_REACHED':'RATE_LIMIT_UNAVAILABLE'});}
 try{return reply(200,analyzeWriting(body.response_text,body.level,String(body.lesson_id||'')))}
 catch{return reply(422,{error:'INVALID_CONTENT'})}
});
