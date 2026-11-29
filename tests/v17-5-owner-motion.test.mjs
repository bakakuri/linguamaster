import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const context=vm.createContext({console,Date,Promise,Map,Set,structuredClone,window:{confirm:()=>true}});
const make=(exports)=>new vm.SyntheticModule(Object.keys(exports),function(){for(const [k,v] of Object.entries(exports))this.setExport(k,v)},{context});
const controls=[];
let currentRole='owner',currentUser='11111111-1111-4111-8111-111111111111';
const mocks={
 '../core/data.js':make({escapeHTML:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}),
 '../core/admin-api-v171.js':make({isAdmin:()=>!!currentRole,isOwner:()=>currentRole==='owner',adminRoleName:()=>currentRole,
  readOverrides:async()=>[],writeOverride:async()=>{},deleteOverride:async()=>{},getProfiles:async()=>[],updateProfile:async()=>{}}),
 '../core/owner-console-v175.js':make({ownerMetrics:async()=>({users:3,events:48,last7days:[]}),ownerUsers:async()=>[],ownerSetRole:async()=>{},ownerAudit:async()=>[],ownerEdits:async()=>[],ownerSystemHealth:async()=>({})}),
 '../core/site-control-v175.js':make({siteConfig:()=>({brand_name:'LinguaOS',tagline:'ტესტი',announcement:'',accent:'#ffcc27',motion:'full',features:{}}),saveSiteConfig:async()=>{},featureKeys:['words']}),
 '../core/supabase.js':make({remoteUser:()=>({id:currentUser})}),
 '../core/studio-service-v188.js':make({updateAccountBan:async()=>({ok:true})}),
 './admin-studio-v188.js':make({renderStudioPane:()=>'<section class="v188-studio">Studio Pro</section>',studioInit:async()=>{},studioAction:async()=>{}}),
 '../data/german-course.js':make({ensureGermanLevel:async()=>{},germanCurriculum:()=>({}),germanLesson:()=>({}),germanVocabulary:()=>[],refreshGermanOverrides:async()=>{}})
};
const src=await fs.readFile(new URL('../js/pages/admin-v171.js',import.meta.url),'utf8');
const page=new vm.SourceTextModule(src,{context});
await page.link(spec=>{assert(mocks[spec],`Unknown import ${spec}`);return mocks[spec]});
await page.evaluate();
const html=page.namespace.renderAdmin();
for(const tag of ['admin-overview-stats','admin-activity-chart','admin-user-list','admin-settings-form','admin-edits-list','admin-audit-list','admin-health-list'])assert(html.includes(tag),tag);
assert(html.includes('data-tab="settings"'));
assert(html.includes('data-tab="users"'));
assert(html.includes('aria-selected="true"'));
assert(!html.includes('data-action="admin-user-delete"'));
currentRole='editor';const editor=page.namespace.renderAdmin();
const editorTabs=editor.split('class="v175-admin-tabs"')[1].split('</div>')[0];
assert(editorTabs.includes('data-tab="content"'));assert(!editorTabs.includes('data-tab="users"'));
assert(!editorTabs.includes('data-tab="settings"'));
currentRole='';assert(page.namespace.renderAdmin().includes('წვდომა შეზღუდულია'));
console.log('PASS owner/editor/unauthorized navigation and 7 admin sections');
const cfg=await fs.readFile(new URL('../js/core/site-control-v175.js',import.meta.url),'utf8');
for(const x of ['brand_name','tagline','announcement','accent','motion','features','applySiteConfig','saveSiteConfig'])assert(cfg.includes(x));
const css=await fs.readFile(new URL('../css/v17-5-motion.css',import.meta.url),'utf8');
for(const key of ['prefers-reduced-motion','motion-pending','motion-visible','motion-tap','v175Float','v175Rise','v175Glow'])assert(css.includes(key));
const sw=await fs.readFile(new URL('../sw.js',import.meta.url),'utf8');
assert.match(sw,/const CACHE='linguaos-v\d{3}[a-z0-9-]*'/);
for(const key of ['./css/v17-5-admin.css','./css/v17-5-motion.css','./js/core/site-control-v175.js'])assert(sw.includes(key));
const sql=await fs.readFile(new URL('../supabase/006_v17_5_owner_console.sql',import.meta.url),'utf8');
for(const key of ['ENABLE ROW LEVEL SECURITY','lm_admin_set_role_v175','lm_admin_metrics_v175','lm_admin_users_v175','lm_admin_audit','private.lm_audit_v175','Cannot change your own owner role','lm_site_settings'])assert(sql.includes(key));
assert(!sql.includes('DROP TABLE public.lm_profiles'));
console.log('PASS site controls, animated UI, offline assets and non-destructive owner migration');
