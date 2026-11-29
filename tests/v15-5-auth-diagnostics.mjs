import assert from 'node:assert/strict';
// The pre-existing regression harness supplies a simulated per-user IndexedDB,
// offline queue, mocked Supabase API and logs the owner out at completion.
await import('./sync-v14-6.mjs');
const originalFetch=globalThis.fetch;
const owner={id:'00000000-0000-4000-8000-000000000001',email:'tester@example.com',user_metadata:{display_name:'Tester'}};
const sent=[];
let expired=true,refreshes=0,postErrors=0;
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json'}});
Object.assign(globalThis.window,{innerWidth:390,indexedDB:globalThis.indexedDB});
Object.assign(globalThis.location,{protocol:'https:',hostname:'localhost'});

globalThis.fetch=async (url,opts={})=>{
 const u=new URL(url),path=u.pathname,method=opts.method||'GET';
 sent.push({path,method,authorization:opts.headers?.Authorization||''});
 if(path==='/auth/v1/token'&&u.searchParams.get('grant_type')==='refresh_token'){
  refreshes++;
  return json({access_token:'refreshed-access-token',refresh_token:'another-refresh',expires_in:3600,user:owner});
 }
 if(path==='/auth/v1/health')return json({status:'ok'});
 if(path==='/rest/v1/rpc/lm_device_diagnostics')return json({authenticated:true,server_time:new Date().toISOString(),word_progress_count:2,review_count:3,lesson_count:4});
 if(path==='/rest/v1/rpc/lm_sync_roundtrip_diagnostic'){
  assert.equal(method,'POST');
  assert.ok(opts.headers.Authorization.startsWith('Bearer '));
  return json({authenticated:true,write_read_delete:true,permanent_progress_changed:false,server_time:new Date().toISOString()});
 }
 if(path==='/functions/v1/lm-writing-feedback'){
  if(method==='GET'){
   if(expired){expired=false;return json({message:'JWT expired'},401)}
   assert.equal(opts.headers.Authorization,'Bearer refreshed-access-token');
   return json({protocol:'linguaos-assessment.v1',status:'ready',patterns:47,text_received:false});
  }
  if(method==='POST'){postErrors++;throw new TypeError('Failed to fetch')}
 }
 return originalFetch(url,opts);
};
const api=await import('../js/core/supabase.js');
const diag=await import('../js/core/device-diagnostics.js');
await api.loginSupabase('tester@example.com','password123');
const ready=await api.checkWritingService();
assert.equal(ready.status,'ready');assert.equal(refreshes,1,'one JWT refresh');
assert.equal(sent.filter(x=>x.path==='/functions/v1/lm-writing-feedback'&&x.method==='GET').length,2);
console.log('PASS expired JWT -> refresh once -> authorized GET retry');
const checked=await api.testSyncRoundtrip();
assert.equal(checked.permanent_progress_changed,false);
console.log('PASS authenticated write/read/delete RPC contract, mock response');
const envelope={protocol:'linguaos-assessment.v1',mode:'writing',consent:true,level:'B2',lesson_id:'test-1',response_text:'Ich habe heute genug Zeit.'};
await assert.rejects(api.submitWritingForReview(envelope),/Failed to fetch/);
assert.equal(postErrors,1,'network errors must not automatically resend learner draft');
console.log('PASS learner draft network error not retried or queued');
const report=await diag.runDeviceChecks();
const steps=new Map(report.checks.map(x=>[x.key,x]));
assert.equal(steps.get('roundtrip').status,'ok');
assert.equal(steps.get('writing-api').status,'ok');
assert.equal(steps.get('private').status,'ok');
console.log('PASS diagnostics: authenticated RPC roundtrip, Edge readiness, progress RLS summary');
const sensitive='Bearer abcdefGH sb_secret_testkey tester@domain.org 00000000-0000-4000-8000-000000000001 https://test.example.org/private';
const sanitized=diag.redactDiagnostics(sensitive);
for(const string of ['abcdefGH','testkey','tester@domain','00000000-0000','test.example.org'])assert.ok(!sanitized.includes(string));
const reportText=diag.reportText({date:new Date().toISOString(),online:true,browserWidth:390,checks:[{label:'TEST',status:'error',description:sensitive}]});
for(const string of ['abcdefGH','testkey','tester@domain','00000000-0000','test.example.org'])assert.ok(!reportText.includes(string));
console.log('PASS report sanitization: no bearer token, API key, email, UUID, URL');
await api.logoutSupabase();
console.log('PASS V15.5 protected request and device diagnostic unit/integration (simulated backend)');
