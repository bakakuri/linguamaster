/* Renderer smoke tests for responsive views, no browser/login/network required. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
async function load(file,deps,globals={}){
 const context=vm.createContext({console,Date,Map,Set,Promise,Math,Number,Array,Object,window:{addEventListener(){}},document:{addEventListener(){}},...globals});const mods={};
 for(const [name,api]of Object.entries(deps))mods[name]=new vm.SyntheticModule(Object.keys(api),function(){for(const [k,v]of Object.entries(api))this.setExport(k,v)},{context});
 const mod=new vm.SourceTextModule(await fs.readFile(new URL(file,import.meta.url),'utf8'),{context});await mod.link(name=>{assert(mods[name],name);return mods[name]});await mod.evaluate();return mod.namespace;
}
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const snapshots={language:'de',learned:40,favorites:8,lessons:{A1:5},exercises:10,quizzes:5,modes:{vocabulary:4,grammar:6,listening:2},days:[{date:new Date().toISOString().slice(0,10),count:8}],ready:true};
const admin=await load('../js/pages/admin-v171.js',{
 '../core/data.js':{escapeHTML:html},
 '../core/admin-api-v171.js':{isAdmin:()=>true,isOwner:()=>true,adminRoleName:()=> 'owner',readOverrides:async()=>[],writeOverride:async()=>{},deleteOverride:async()=>{},getProfiles:async()=>[],updateProfile:async()=>{}},
 '../data/german-course.js':{ensureGermanLevel:async()=>{},germanCurriculum:()=>({label:'A1'}),germanLesson:()=>({title:'hello'}),germanVocabulary:()=>[],refreshGermanOverrides:async()=>{}},
 // V19.1: dependencies added by V17.5–V19.0 admin tooling.
 '../core/owner-console-v175.js':{ownerMetrics:async()=>({}),ownerUsers:async()=>[],ownerSetRole:async()=>{},ownerAudit:async()=>[],ownerEdits:async()=>[],ownerSystemHealth:async()=>({})},
 '../core/site-control-v175.js':{siteConfig:()=>({brand_name:'LinguaOS',tagline:'',announcement:'',accent:'#ffcc27',motion:'full',features:{}}),saveSiteConfig:async()=>{},featureKeys:['lessons','words']},
 '../core/supabase.js':{remoteUser:()=>({id:'owner'})},
 '../core/studio-service-v188.js':{updateAccountBan:async()=>{}},
 './admin-studio-v188.js':{renderStudioPane:()=>'<div class="v188-studio"></div>',studioInit:async()=>{},studioAction:async()=>{}}
});
assert.match(admin.renderAdmin(),/admin-kind/);
assert.match(admin.renderAdmin(),/admin-users/);
assert.doesNotMatch(admin.renderAdmin(),/admin-save/); // editor opens on demand
const achievements=await load('../js/pages/achievements.js',{
 '../core/progress-sync.js':{progressSnapshot:()=>snapshots,progressXP:()=>400,progressStreak:()=>2,levelProgress:()=>10},
 '../data/curriculum-totals.js':{lessonCount:()=>143},
 '../core/supabase.js':{remoteProfile:()=>({current_level:'A1'}),remoteUser:()=>({id:'owner'})},
 '../core/data.js':{escapeHTML:html},
 '../core/gamification-v171.js':{gameSnapshot:()=>({rank:{level:3,xp:400,to:900,percent:0},earned:2,streak:2,missions:[{name:'daily',description:'goal',target:5,current:4,known:true,percent:80,completed:false}]})}
});
const content=achievements.renderAchievements();assert.match(content,/v171-level-panel/);assert.match(content,/v171-mission-panel/);assert.match(content,/daily/);
const progress=await load('../js/pages/progress.js',{
 './achievements.js':{achievementSnapshot:()=>({earned:1})},
 '../core/progress-sync.js':{progressSnapshot:()=>snapshots,overallProgress:()=>12,levelProgress:()=>10,progressStreak:()=>2,
  localDay:()=>new Date().toISOString().slice(0,10),shiftDay:(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}},
 '../data/curriculum-totals.js':{totalLessonCount:467},
 '../core/learning-mistakes.js':{attemptHistory:()=>[{level:'A1',is_correct:false,item_kind:'grammar',item_key:'<test>',occurred_at:'2026-11-29T11:10:00Z'}]},
 '../core/store.js':{selectedLanguage:()=> 'de'},
 '../core/gamification-v171.js':{gameSnapshot:()=>({rank:{level:3,xp:400,to:900,percent:0},earned:2,streak:2,missions:[]})},
 '../core/supabase.js':{remoteUser:()=>({id:'owner'})}
});
const rendered=progress.renderProgress();assert.match(rendered,/v171-accuracy/);assert.match(rendered,/v171-accuracy-row/);assert.match(rendered,/v171-progress-xp/);assert.match(rendered,/&lt;test&gt;/);assert.doesNotMatch(rendered,/<test>/);
console.log('PASS admin dashboard + XP/missions + learning error analytics render and escape text');
