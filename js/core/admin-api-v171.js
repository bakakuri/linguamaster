// Admin-only REST client. All permissions are enforced by Supabase RLS, never by the UI.
import {remoteUser,adminQuery} from './supabase.js';
let roleOwner='',adminRole='';
export function isAdmin(){return !!remoteUser()?.id&&remoteUser().id===roleOwner&&['owner','editor'].includes(adminRole)}
export function adminRoleName(){return isAdmin()?adminRole:''}
// Editors manage course content; only the owner manages other learners.
export function isOwner(){return isAdmin()&&adminRole==='owner'}
export function resetAdmin(){roleOwner='';adminRole=''}
export async function loadAdminRole(){
 const owner=remoteUser()?.id;resetAdmin();if(!owner)return false;
 try{
  const rows=await adminQuery('lm_admin_roles',{filter:'?select=role&user_id=eq.'+encodeURIComponent(owner)+'&limit=1'});
  if(remoteUser()?.id!==owner)return false;
  adminRole=['owner','editor'].includes(rows?.[0]?.role)?rows[0].role:'';
  roleOwner=owner;return isAdmin();
 }catch(e){if(remoteUser()?.id===owner)console.warn('Admin roles unavailable (migration may be missing):',e.message);return false;}
}
const LEVELS=new Set(['A1','A2','B1','B2','C1','C2']);
const kinds={course:['label','summary'],lesson:['title','focus','description'],word:['term','translation','example','exampleKa','phoneticKa','grammarTip']};
export function validateOverride(kind,level,id,payload){
 if(!isAdmin())throw Error('ადმინისტრატორის უფლებები აუცილებელია');
 if(!LEVELS.has(level)||!kinds[kind])throw Error('კურსის ტიპი ან დონე არასწორია');
 if(typeof id!=='string'||!id||id.length>150||/[<>"\s]/.test(id))throw Error('მასალის ID არასწორია');
 if(kind==='course'&&id!==level)throw Error('კურსის ID არასწორია');
 if(kind==='lesson'&&(!/^\d+$/.test(id)||Number(id)<1||Number(id)>1000))throw Error('გაკვეთილის ნომერი არასწორია');
 if(!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('მასალის მონაცემები არასწორია');
 const result={};for(const [key,value] of Object.entries(payload)){
  if(!kinds[kind].includes(key)||typeof value!=='string'||value.length>2500||/[<>\u0000-\u001f]/.test(value))throw Error('არასწორი ველი ან HTML კოდი: '+key);
  result[key]=value.trim();
 }
 if(!Object.keys(result).length)throw Error('შესანახი ველები ცარიელია');
 return result;
}
export async function readOverrides(level,all=false){
 if(!LEVELS.has(level))return [];
 const result=[];
 for(let offset=0;offset<10000;offset+=1000){
  const filter=`?select=kind,content_id,payload,is_published&language=eq.de&level=eq.${level}`
   +(all?'':'&is_published=eq.true')+`&order=kind.asc,content_id.asc&limit=1000&offset=${offset}`;
  const batch=await adminQuery('lm_content_overrides',{filter})||[];
  result.push(...batch);
  if(batch.length<1000)break;
 }
 return result;
}

export async function writeOverride(kind,level,id,payload,published){
 const data=validateOverride(kind,level,id,payload);
 return adminQuery('lm_content_overrides',{method:'POST',filter:'?on_conflict=kind,language,level,content_id',prefer:'resolution=merge-duplicates,return=representation',body:{kind,language:'de',level,content_id:id,payload:data,is_published:!!published,updated_by:remoteUser().id}});
}
export async function deleteOverride(kind,level,id){
 validateOverride(kind,level,id,kind==='course'?{label:''}:kind==='lesson'?{title:''}:{term:''});
 return adminQuery('lm_content_overrides',{method:'DELETE',filter:`?kind=eq.${kind}&language=eq.de&level=eq.${level}&content_id=eq.${encodeURIComponent(id)}`});
}
export async function getProfiles(offset=0){if(!isOwner())throw Error('მომხმარებლების მართვა მხოლოდ owner როლს შეუძლია');return adminQuery('lm_profiles',{filter:`?select=user_id,display_name,target_language,current_level,daily_goal,updated_at&order=updated_at.desc&limit=30&offset=${Math.max(0,Number(offset)||0)}`});}
export async function updateProfile(userId,fields){
 if(!isOwner()||!/^[-\da-f]{36}$/i.test(userId))throw Error('მომხმარებლის ID არასწორია');
 const payload={};
 if(fields.display_name!==undefined){const name=String(fields.display_name).trim();if(!name||name.length>120||/[<>]/.test(name))throw Error('სახელი არასწორია');payload.display_name=name;}
 if(fields.daily_goal!==undefined){const n=Number(fields.daily_goal);if(!Number.isInteger(n)||n<1||n>100)throw Error('დღიური მიზანი უნდა იყოს 1–100');payload.daily_goal=n;}
 if(fields.current_level!==undefined){if(!LEVELS.has(fields.current_level))throw Error('CEFR დონე არასწორია');payload.current_level=fields.current_level;}
 if(!Object.keys(payload).length)throw Error('შესანახი ველი არ არის');
 return adminQuery('lm_profiles',{method:'PATCH',filter:'?user_id=eq.'+encodeURIComponent(userId),body:payload,prefer:'return=representation'});
}
