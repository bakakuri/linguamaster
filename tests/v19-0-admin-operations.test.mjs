import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeDocument,gradeQuestion,newBlock,normalizeTheme,themeContrastRatio} from '../js/core/studio-data-v188.js';
const doc=normalizeDocument({kind:'lesson',level:'A1',title:'რეალური კურსი',body:{slot_after:3,description:'დემო',blocks:[{...newBlock(),title:'დიალოგი',text:'Guten Tag'}]}});
assert.equal(doc.body.slot_after,3);
assert.equal(doc.status,'draft');assert.equal(doc.body.blocks.length,1);
assert.throws(()=>normalizeDocument({kind:'lesson',level:'A1',title:'Test',body:{slot_after:-1,blocks:[{...newBlock(),text:'Hello'}]}}));
assert.throws(()=>normalizeDocument({kind:'lesson',level:'A1',title:'Test',body:{slot_after:'1.5',blocks:[{...newBlock(),text:'Hello'}]}}));
const base={id:'x',prompt:'Wähle die richtige Antwort',options:[],alternatives:'',explanation:'სასწავლო ახსნა'};
for(const [type,answer,options,submission] of [
 ['choice','Hallo',['Hallo','Bye'],'Hallo'],['multi','Haus|Buch',['Haus','Baum','Buch'],['Buch','Haus']],
 ['fill','Guten Morgen',[],'guten morgen.'],['order','Ich bin hier',[],['Ich','bin','hier']],
 ['correct','Das Haus ist groß',[],'Das Haus ist groß'],['boolean','richtig',[],'richtig'],
 ['match','match',['Haus::სახლი','Buch::წიგნი'],{haus:'სახლი',buch:'წიგნი'}],
 ['dictation','Ich habe Hunger',[],'Ich habe Hunger.']
]){
 const q=normalizeDocument({kind:'exercise',level:'A2',title:'ხარისხის ტესტი',body:{questions:[{...base,type,answer,options}]}}).body.questions[0];
 assert.equal(gradeQuestion(q,submission).correct,true,type+' correct');
 assert.equal(gradeQuestion(q,type==='multi'?['Baum']:type==='match'?{haus:'წიგნი',buch:'სახლი'}:'wrong').correct,false,type+' wrong');
}
assert.equal(gradeQuestion({...base,type:'fill',answer:'aber',alternatives:'jedoch|allerdings'},'jedoch').correct,true);
assert.ok(themeContrastRatio('#ffffff','#362418')>4.5);
assert.ok(themeContrastRatio('#ffffff','#ededed')<4.5);
assert.equal(normalizeTheme({hover_lift:0,shadow:0}).hover_lift,0);
assert.equal(normalizeTheme({banner_radius:200}).banner_radius,45);
for(const part of ['pages/studio-learning-v188.js','pages/admin-studio-v188.js','pages/lessons.js','core/studio-service-v188.js','core/owner-operations-v190.js']){
 const body=fs.readFileSync(new URL('../js/'+part,import.meta.url),'utf8');assert(body.length>400,part);
}
const student=fs.readFileSync(new URL('../js/pages/studio-learning-v188.js',import.meta.url),'utf8');
for(const flag of ['studio-course-complete','studio-course-dictate','v190-course-activity','studioProgress','completeStudioItem','gradeQuestion'])assert(student.includes(flag));
const admin=fs.readFileSync(new URL('../js/pages/admin-v171.js',import.meta.url),'utf8');
for(const flag of ['admin-user-ban','admin-user-unban','window.prompt','updateAccountBan'])assert(admin.includes(flag));
const media=fs.readFileSync(new URL('../js/core/studio-service-v188.js',import.meta.url),'utf8');
const deleter=media.slice(media.indexOf('export async function mediaDelete'),media.indexOf('export async function mediaSignedUrl'));
assert(deleter.indexOf('mediaPublished(asset.id,false)')<deleter.indexOf('storageRequest('));
assert(deleter.indexOf('storageRequest(')<deleter.indexOf("adminQuery('lm_media_assets'"));
const edge=fs.readFileSync(new URL('../supabase/functions/lm-owner-users-v190/index.ts',import.meta.url),'utf8');
for(const flag of ['SUPABASE_SERVICE_ROLE_KEY','getUser(','getUserById','updateUserById','role===', 'ban_duration'])assert(edge.includes(flag),flag);
assert(!media.includes('SERVICE_ROLE_KEY'));
const sql=fs.readFileSync(new URL('../supabase/009_v19_0_admin_operations.sql',import.meta.url),'utf8');
for(const t of ['lm_studio_completions','lm_backup_manifests','lm_service_checks','lm_admin_users_v190','ENABLE ROW LEVEL SECURITY','Owner privileges required'])assert(sql.includes(t),t);
assert(!/\bTRUNCATE\b|\bDROP TABLE\b|DELETE\s+FROM\s+auth\.users/i.test(sql.replace(/--[^\n]*/g,'')));
console.log('PASS V19.0: 8 exercise modes, course attachments, theme contrast, safe media deletion, owner Auth restrictions, RLS and backup status');
