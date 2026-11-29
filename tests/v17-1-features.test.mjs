/* V17.1 deterministic unit / integration tests. No live account, no live DB writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const project=new URL('../',import.meta.url);
async function load(file,dependencies,extra={}){
 const ctx=vm.createContext({console,Date,Math,Map,Set,Number,String,Array,Object,Promise,...extra});
 const mods={};
 for(const [specifier,api]of Object.entries(dependencies))mods[specifier]=new vm.SyntheticModule(Object.keys(api),function(){for(const [k,v]of Object.entries(api))this.setExport(k,v)},{context:ctx});
 const mod=new vm.SourceTextModule(await fs.readFile(new URL(file,import.meta.url),'utf8'),{context:ctx,identifier:file});
 await mod.link(spec=>{assert(mods[spec],`Missing dependency ${spec} in ${file}`);return mods[spec]});
 await mod.evaluate();return mod.namespace;
}
let profile={daily_goal:6};let owner='account-a';
const game=await load('../js/core/gamification-v171.js',{
 './progress-sync.js':{progressXP:()=>450,progressSnapshot:()=>({days:[]}),progressStreak:()=>2,localDay:()=>new Date().toISOString().slice(0,10)},
 './supabase.js':{remoteProfile:()=>profile}
});
assert.equal(game.xpRank(0).level,1);
assert.equal(game.xpRank(100).level,2);
assert.equal(game.xpRank(400).level,3);
assert.equal(game.xpRank(450).percent,10); // next tier is 900; 50 / 500
const today=new Date().toISOString().slice(0,10);
game.setDailyMetrics('account-a','de',{date:today,total:7,reviews:3,lessons:1,practices:1});
const owned=game.gameSnapshot('account-a','de',{days:[]});
assert.equal(owned.earned,6);assert.equal(owned.rank.xp,450);
assert.equal(game.gameSnapshot('account-b','de',{days:[]}).earned,0);
game.clearDailyMetrics();assert.equal(game.gameSnapshot('account-a','de',{days:[]}).hasDailyBreakdown,false);
console.log('PASS XP level thresholds / daily missions / account isolation');
let writes=[];let role='owner';
const admin=await load('../js/core/admin-api-v171.js',{
 './supabase.js':{
  remoteUser:()=>({id:owner}),
  adminQuery:async(table,opt)=>{
   if(table==='lm_admin_roles')return role?[{role}]:[];
   writes.push({table,...opt});return [];
  }
 }
});
assert(await admin.loadAdminRole());
assert(admin.isAdmin());
assert.equal(admin.validateOverride('word','A1','word-id',{term:'Guten Tag'}).term,'Guten Tag');
assert.throws(()=>admin.validateOverride('word','A1','x',{term:'<img src=x>'}));
assert.throws(()=>admin.validateOverride('word','A1','x',{user_id:'hijack'}));
await admin.writeOverride('word','A1','de-greetings-01',{translation:'გამარჯობა'},true);
assert.equal(writes.at(-1).table,'lm_content_overrides');
assert.equal(writes.at(-1).body.content_id,'de-greetings-01');
assert.equal(writes.at(-1).body.updated_by,owner);
admin.resetAdmin();assert.equal(admin.isAdmin(),false);
await assert.rejects(admin.writeOverride('word','A1','x',{term:'Hallo'},true));
console.log('PASS admin role gate / allow-listed content edits / HTML rejection');
const csv={A1:143,A2:47,B1:70,B2:73,C1:87,C2:47};
let overrides=[{kind:'word',content_id:'de-greetings-01',payload:{translation:'შეცვლილი თარგმანი'}},
 {kind:'lesson',content_id:'1',payload:{title:'განახლებული სათაური'}},
 {kind:'course',content_id:'A1',payload:{label:'რედაქტირებული A1'}}];
const dat=await load('../js/data/german-course.js',{
 './curriculum-totals.js':{lessonCount:l=>csv[l]},
 '../core/admin-api-v171.js':{readOverrides:async()=>overrides}
},{fetch:async path=>{const txt=await fs.readFile(new URL('../'+path,import.meta.url),'utf8');return {ok:true,json:async()=>JSON.parse(txt)}}});
await dat.ensureGermanLevel('A1');
assert.equal(dat.germanVocabulary('A1').find(w=>w.id==='de-greetings-01').translation,'შეცვლილი თარგმანი');
assert.equal(dat.germanLesson('A1',1).title,'განახლებული სათაური');
assert.equal(dat.germanCurriculum('A1').label,'რედაქტირებული A1');
assert.equal(dat.germanVocabulary('A1').length,2133);
assert.equal(dat.germanLessonCount('A1'),143);
overrides=[];await dat.refreshGermanOverrides('A1');
assert.equal(dat.germanVocabulary('A1').find(w=>w.id==='de-greetings-01').translation,'გამარჯობა');
assert.notEqual(dat.germanLesson('A1',1).title,'განახლებული სათაური');
console.log('PASS source immutability / published overrides / revert to baseline');
const sql=await fs.readFile(new URL('../supabase/004_v17_1_gamification_analytics_admin.sql',import.meta.url),'utf8');
for(const required of ['ENABLE ROW LEVEL SECURITY','lm_admin_roles_own_read','lm_content_read','lm_content_insert_staff','lm_profiles_admin_update','lm_daily_game_v171','auth.uid()'])assert(sql.includes(required),required);
assert(!/INSERT INTO public\.lm_admin_roles\s*\(/i.test(sql.replace(/^--.*$/gm,'')),'Role must never be seeded automatically');
console.log('PASS additive SQL includes RLS, guarded admin role, daily RPC and no automatic owner grant');
