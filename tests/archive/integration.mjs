// Node 22+ unit/integration test using a simulated Supabase API.
// No network requests or real user accounts are created.
import assert from 'node:assert/strict';
import * as api from '../js/core/supabase.js';
import {syncProgress,progressSnapshot,overallProgress,progressXP,progressStreak} from '../js/core/progress-sync.js';
const owner={id:'00000000-0000-4000-8000-000000000001',email:'test@example.com',user_metadata:{display_name:'Test'}};
const tables={lm_profiles:[],lm_word_progress:[],lm_lesson_progress:[],lm_study_events:[]};
const requests=[];
globalThis.location={origin:'https://localhost.test',pathname:'/',hash:'#login'};
globalThis.document={dispatchEvent:()=>true};
globalThis.sessionStorage={getItem:()=>null,removeItem:()=>{}};
let token='access';
globalThis.fetch=async (url,init={})=>{
 const u=new URL(url);requests.push({method:init.method,path:u.pathname,query:u.search});
 const method=init.method||'GET';const payload=init.body?JSON.parse(init.body):null;
 let code=200,result={};
 if(u.pathname==='/auth/v1/signup')result={user:owner,session:null};
 else if(u.pathname==='/auth/v1/token')result={access_token:token,refresh_token:'refresh',expires_in:3600,user:owner};
 else if(u.pathname==='/auth/v1/user')result=owner;
 else if(u.pathname==='/auth/v1/recover'||u.pathname==='/auth/v1/logout')result={};
 else if(u.pathname==='/rest/v1/rpc/lm_progress_summary'){
  const lang=payload.p_language;
  const ws=tables.lm_word_progress.filter(x=>x.language===lang);
  const ls=tables.lm_lesson_progress.filter(x=>x.language===lang&&x.progress_percent===100);
  const events=tables.lm_study_events.filter(x=>x.language===lang);
  const lessons={};ls.forEach(x=>lessons[x.level]=(lessons[x.level]||0)+1);
  const modes={};events.filter(x=>x.event_type==='exercise_completed').forEach(x=>modes[x.details.mode]=(modes[x.details.mode]||0)+1);
  result={learned:ws.filter(x=>x.learned).length,favorites:ws.filter(x=>x.favorite).length,lessons,
   exercises:events.filter(x=>x.event_type==='exercise_completed').length,
   quizzes:events.filter(x=>x.event_type==='quiz_completed').length,modes,days:[]};
 }
 else if(u.pathname.startsWith('/rest/v1/')){
  const table=u.pathname.split('/').pop();let data=tables[table];
  if(!data){code=404;result={message:'not found'}}
  else if(method==='GET'){
   for(const [k,v] of u.searchParams){if(k!=='select'&&k!=='on_conflict'&&v.startsWith('eq.'))data=data.filter(row=>String(row[k])===v.slice(3))}
   result=data.map(row=>({...row}));
  }else if(method==='POST'){
   const keys=table==='lm_profiles'?['user_id']:table==='lm_word_progress'?['user_id','language','word_id']:table==='lm_lesson_progress'?['user_id','language','level','lesson_id']:['id'];
   let prior=table==='lm_study_events'?null:tables[table].find(r=>keys.every(k=>r[k]===payload[k]));
   if(prior)Object.assign(prior,payload);else tables[table].push({...payload});
   result=init.headers.Prefer?.includes('return=representation')?[payload]:[];
  }else if(method==='PATCH'){
   for(const row of tables[table]){let match=true;for(const[k,v]of u.searchParams){if(v.startsWith('eq.')&&String(row[k])!==v.slice(3))match=false}if(match)Object.assign(row,payload)}
   result=tables[table];
  }
 }
 return new Response(JSON.stringify(result),{status:code,headers:{'content-type':'application/json'}});
};
assert.deepEqual(await api.registerSupabase('Test','test@example.com','password123'),{needsConfirmation:true});
await api.loginSupabase('test@example.com','password123');
assert.equal(api.remoteUser().id,owner.id);
assert.equal(tables.lm_profiles.length,1);
assert.equal(api.remoteProfile().target_language,'de');
await api.saveProfile({target_language:'es',current_level:'A2'});
assert.equal(tables.lm_profiles[0].target_language,'es');
await api.saveWordProgress('de','word-01',{learned:true,favorite:true});
assert.equal((await api.fetchWordProgress('de'))[0].learned,true);
await api.saveWordProgress('de','word-01',{learned:false});
assert.equal((await api.fetchWordProgress('de'))[0].favorite,true);
await api.completeLessonRemote('de','A1',1);
assert.equal((await api.fetchLessonProgress('de','A1'))[0].progress_percent,100);
await api.logStudyEvent('quiz_completed','de',90,{mode:'quick'});
await api.logStudyEvent('exercise_completed','de',100,{mode:'grammar'});
await api.saveWordProgress('de','word-01',{learned:true});
const summary=await syncProgress('de',{force:true});
assert.equal(summary.learned,1);
assert.equal(summary.favorites,1);
assert.equal(summary.lessons.A1,1);
assert.equal(summary.exercises,1);
assert.equal(summary.quizzes,1);
assert.equal(summary.modes.grammar,1);
assert.equal(overallProgress(summary),1);
assert.equal(progressXP(summary),125);
assert.ok(requests.some(r=>r.path==='/rest/v1/rpc/lm_progress_summary'));
await api.sendRecoveryEmail('test@example.com');
await api.logoutSupabase();
assert.equal(api.remoteUser(),null);
assert.ok(requests.some(r=>r.path==='/auth/v1/token'));
assert.ok(requests.some(r=>r.path==='/rest/v1/lm_word_progress'));
console.log('PASS: registration, login, profile, words, lessons, exercises, quiz events, RLS summary projection, logout');
