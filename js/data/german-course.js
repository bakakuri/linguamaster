// V14.2: German material is copied (with a compact projection) from the user's
// uploaded German A1–C2 JSON. These are educational source labels, NOT Goethe certification.
import {lessonCount} from './curriculum-totals.js';
import {readOverrides} from '../core/admin-api-v171.js';
const LEVELS=['A1','A2','B1','B2','C1','C2'];
const dictionaries=new Map();
const plans=new Map();
const requests=new Map();
const baselineWords=new Map(),baselinePlans=new Map();
let baseCurriculum=null;
let curriculumData=null;
let curriculumRequest=null;
export function germanCurriculum(level=currentLevel){return curriculumData?.levels?.[level]||null;}
let currentLevel='A1';
export const cefrLevels=LEVELS;
export function germanLevel(){return currentLevel}
export function hasGermanLevel(level=currentLevel){return dictionaries.has(level)&&plans.has(level)}
export function germanVocabulary(level=currentLevel){return dictionaries.get(level)||[]}
export function germanLesson(level,number){return (plans.get(level)||[])[Number(number)-1]||null}
export function germanLessonCount(level){return (plans.get(level)||[]).length||lessonCount(level)}
export async function refreshGermanOverrides(level){
 if(!LEVELS.includes(level)||!baselineWords.has(level))return false;
 dictionaries.set(level,baselineWords.get(level).map(row=>({...row})));
 plans.set(level,baselinePlans.get(level).map(row=>({...row,curriculum:{...row.curriculum}})));
 if(baseCurriculum?.levels?.[level]&&curriculumData?.levels){
  curriculumData.levels[level]={...baseCurriculum.levels[level]};
 }
 let rows=[];
 try{rows=await readOverrides(level)}catch(e){console.warn('Published course edits unavailable:',e.message);return false;}
 for(const row of rows){
  const fields=row.payload||{};
  if(row.kind==='course'&&row.content_id===level&&curriculumData?.levels?.[level]){
   for(const k of ['label','summary'])if(typeof fields[k]==='string')curriculumData.levels[level][k]=fields[k];
  }else if(row.kind==='lesson'){
   const found=plans.get(level)?.[Number(row.content_id)-1];
   if(found&&String(found.number)===row.content_id){
    for(const k of ['title','description'])if(typeof fields[k]==='string')found[k]=fields[k];
    if(typeof fields.focus==='string')found.curriculum.focus=fields.focus;
   }
  }else if(row.kind==='word'){
   const found=dictionaries.get(level)?.find(x=>x.id===row.content_id);
   if(found)for(const k of ['term','translation','example','exampleKa','phoneticKa','grammarTip']){
    if(typeof fields[k]==='string')found[k]=fields[k];
   }
  }
 }
 return true;
}
export function setGermanLevel(level){if(!LEVELS.includes(level))throw Error('უცნობი CEFR დონე');currentLevel=level;return currentLevel}
export async function ensureGermanLevel(level=currentLevel){
 if(!LEVELS.includes(level))throw Error('უცნობი CEFR დონე');
 if(hasGermanLevel(level))return dictionaries.get(level);
 if(requests.has(level))return requests.get(level);
 const task=(async()=>{
  // V19.2: never trust an old HTTP-cached copy blindly ('force-cache' could pair an
  // old B1 word list from an earlier site version with a newer lesson plan).
  // Revalidate, and if the pair still disagrees, fetch both fresh once more.
  const load=async mode=>{
   const [terms,lessons,metadata]=await Promise.all([
    fetch(`data/german/${level}.json`,{cache:mode}),
    fetch(`data/german/lessons-${level}.json`,{cache:mode}),
    curriculumRequest??=fetch('data/german/curriculum-v16.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('სილაბუსის ფაილი ვერ ჩაიტვირთა');return r.json()}).catch(e=>{curriculumRequest=null;throw e})
   ]);
   if(!terms.ok||!lessons.ok)throw Error('გერმანული კურსის ფაილები ვერ ჩაიტვირთა: '+level);
   const [words,plan]=await Promise.all([terms.json(),lessons.json()]);
   if(metadata?.version!=='16.0'||!metadata.levels?.[level]||metadata.levels[level].lessonCount!==plan.length)throw Error('სასწავლო სილაბუსი დაზიანებულია');
   if(!Array.isArray(words)||!Array.isArray(plan)||plan.length!==lessonCount(level)||words.length<13)
    throw Error('სასწავლო მონაცემები დაზიანებულია');
   const ids=new Set(words.map(w=>w.id));
   if(!plan.every((p,i)=>p.number===i+1&&p.wordIds?.length>=13&&p.wordIds?.length<=15&&p.wordIds.every(id=>ids.has(id))&&p.curriculum?.moduleId&&p.curriculum?.measurableObjective)||new Set(plan.flatMap(p=>p.wordIds)).size!==words.length)
    throw Error('გაკვეთილებისა და ლექსიკის მონაცემები არ ემთხვევა');
   return {words,plan,metadata};
  };
  let loaded;
  try{loaded=await load('no-cache');}
  catch(e){curriculumRequest=null;loaded=await load('reload');}
  const {words,plan,metadata}=loaded;
  if(!baseCurriculum){baseCurriculum=metadata;curriculumData={...metadata,levels:{...metadata.levels}};}
  baselineWords.set(level,words);baselinePlans.set(level,plan);
  dictionaries.set(level,words.map(row=>({...row})));
  plans.set(level,plan.map(row=>({...row,curriculum:{...row.curriculum}})));
  await refreshGermanOverrides(level);
  return dictionaries.get(level);
 })();
 requests.set(level,task);
 try{return await task}finally{requests.delete(level)}
}
