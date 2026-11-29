/* Optional Azure-backed phoneme assessment. Deploy only after setting Azure Speech secrets,
 * a verified Supabase JWT, and production rate limiting/monitoring. No audio persistence. */
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.48.1';
const cors={'Access-Control-Allow-Origin':Deno.env.get('PUBLIC_APP_ORIGIN')||'https://linguamaster-rx16.vercel.app',
 'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-lm-reference',
 'Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
const response=(body:object,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'content-type':'application/json'}});
Deno.serve(async request=>{
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(request.method!=='POST')return response({error:'Method not allowed'},405);
 const origin=request.headers.get('origin');
 if(origin&&origin!==cors['Access-Control-Allow-Origin'])return response({error:'Origin rejected'},403);
 const region=Deno.env.get('AZURE_SPEECH_REGION')||'',key=Deno.env.get('AZURE_SPEECH_KEY')||'';
 if(!key||!region)return response({error:'Not configured'},503);
 if(!/^[a-z0-9-]{3,30}$/.test(region))return response({error:'Invalid provider region'},503);
 const token=(request.headers.get('authorization')||'').replace(/^Bearer /i,'');
 if(!token)return response({error:'Authentication required'},401);
 const url=Deno.env.get('SUPABASE_URL')||'',publishable=Deno.env.get('SUPABASE_ANON_KEY')||'';
 if(!url||!publishable)return response({error:'Invalid server configuration'},503);
 const db=createClient(url,publishable,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.auth.getUser(token);
 if(error||!data.user?.id)return response({error:'Unauthenticated'},401);
 const {data:permitted,error:quotaError}=await db.rpc('lm_pronunciation_quota_v186');
 if(quotaError)return response({error:'Rate limiting not configured'},503);
 if(!permitted)return response({error:'Daily assessment limit reached'},429);
 const reference=decodeURIComponent(request.headers.get('x-lm-reference')||'');
 if(!/^[\p{L}\p{N}\p{P}\p{Zs}]{2,160}$/u.test(reference))return response({error:'Invalid reference'},400);
 if(request.headers.get('content-type')!=='audio/wav')return response({error:'WAV required'},415);
 const audio=await request.arrayBuffer();if(audio.byteLength<3200||audio.byteLength>700000)return response({error:'Invalid audio length'},413);
 const view=new DataView(audio);const sig=(n)=>String.fromCharCode(...new Uint8Array(audio.slice(n,n+4)));
 if(sig(0)!=='RIFF'||sig(8)!=='WAVE'||view.getUint16(20,true)!==1||view.getUint16(22,true)!==1||view.getUint32(24,true)!==16000||view.getUint16(34,true)!==16)return response({error:'16kHz 16-bit mono WAV required'},415);
 // Daily quota enforced via public.lm_pronunciation_quota_v186 (30/day).
 const p={ReferenceText:reference,GradingSystem:'HundredMark',Granularity:'Phoneme',Dimension:'Comprehensive',EnableMiscue:true};
 const assessment=btoa(unescape(encodeURIComponent(JSON.stringify(p))));
 const target=`https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=de-DE&format=detailed`;
 const signal=AbortSignal.timeout(15000);
 try{const upstream=await fetch(target,{method:'POST',signal,headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'audio/wav; codecs=audio/pcm; samplerate=16000',
   'Accept':'application/json','Pronunciation-Assessment':assessment},body:audio});
  if(!upstream.ok)return response({error:'Speech provider failed'},502);
  const data=await upstream.json();
  if(!data?.NBest?.[0]?.PronunciationAssessment)return response({error:'No phoneme assessment available for this locale'},422);
  return response({NBest:data.NBest.slice(0,1)});
 }catch{return response({error:'Speech provider timeout or outage'},502)}
});
