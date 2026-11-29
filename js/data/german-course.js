// V14.2: German material is copied (with a compact projection) from the user's
// uploaded German A1–C2 JSON. These are educational source labels, NOT Goethe certification.
import {lessonCount} from './curriculum-totals.js';
const LEVELS=['A1','A2','B1','B2','C1','C2'];
const dictionaries=new Map();
const plans=new Map();
const requests=new Map();
let currentLevel='A1';
export const cefrLevels=LEVELS;
export function germanLevel(){return currentLevel}
export function hasGermanLevel(level=currentLevel){return dictionaries.has(level)&&plans.has(level)}
export function germanVocabulary(level=currentLevel){return dictionaries.get(level)||[]}
export function germanLesson(level,number){return (plans.get(level)||[])[Number(number)-1]||null}
export function germanLessonCount(level){return (plans.get(level)||[]).length||lessonCount(level)}
export function setGermanLevel(level){if(!LEVELS.includes(level))throw Error('უცნობი CEFR დონე');currentLevel=level;return currentLevel}
export async function ensureGermanLevel(level=currentLevel){
 if(!LEVELS.includes(level))throw Error('უცნობი CEFR დონე');
 if(hasGermanLevel(level))return dictionaries.get(level);
 if(requests.has(level))return requests.get(level);
 const task=(async()=>{
  const [terms,lessons]=await Promise.all([
   fetch(`data/german/${level}.json`,{cache:'force-cache'}),
   fetch(`data/german/lessons-${level}.json`,{cache:'force-cache'})
  ]);
  if(!terms.ok||!lessons.ok)throw Error('გერმანული კურსის ფაილები ვერ ჩაიტვირთა: '+level);
  const [words,plan]=await Promise.all([terms.json(),lessons.json()]);
  if(!Array.isArray(words)||!Array.isArray(plan)||plan.length!==lessonCount(level)||words.length<13)
   throw Error('სასწავლო მონაცემები დაზიანებულია');
  const ids=new Set(words.map(w=>w.id));
  if(!plan.every((p,i)=>p.number===i+1&&p.wordIds?.length>=13&&p.wordIds?.length<=15&&p.wordIds.every(id=>ids.has(id)))||new Set(plan.flatMap(p=>p.wordIds)).size!==words.length)
   throw Error('გაკვეთილებისა და ლექსიკის მონაცემები არ ემთხვევა');
  dictionaries.set(level,words);plans.set(level,plan);
  return words;
 })();
 requests.set(level,task);
 try{return await task}finally{requests.delete(level)}
}
