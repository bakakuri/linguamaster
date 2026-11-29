// V14.9: per-user, per-language learning mistakes. No localStorage or tokens.
import {remoteUser,fetchLessonAttempts,saveLessonAttempt} from './supabase.js';
const histories=new Map();
const ownerKey=lang=>`${remoteUser()?.id||'guest'}:${lang}`;
export async function restoreLearningMistakes(lang='de'){
 const id=remoteUser()?.id;if(!id)return [];
 const rows=await fetchLessonAttempts(lang);
 if(remoteUser()?.id!==id)return [];
 histories.set(id+':'+lang,rows);
 return rows;
}
export function clearLearningMistakes(){histories.clear()}
export async function recordLearningAttempt(level,lessonNumber,kind,itemKey,isCorrect){
 const owner=remoteUser()?.id;if(!owner||!itemKey)return;
 const row={id:crypto.randomUUID(),user_id:owner,language:'de',level,
  lesson_id:String(lessonNumber),item_kind:kind,item_key:String(itemKey),
  is_correct:!!isCorrect,occurred_at:new Date().toISOString()};
 const k=owner+':de';histories.set(k,[row,...histories.get(k)||[]].slice(0,4500));
 document.dispatchEvent(new CustomEvent('linguamaster-learning-mistake',{detail:{level}}));
 // The first durable operation is committed before the promise resolves.
 await saveLessonAttempt(row);
 return row;
}
export function learningMistakes(level,lang='de'){
 const rows=(histories.get(ownerKey(lang))||[])
  .filter(x=>x.level===level)
  .sort((a,b)=>String(b.occurred_at).localeCompare(String(a.occurred_at)));
 const latest=new Map();
 for(const row of rows){
  const key=row.item_kind+':'+row.item_key+(row.item_kind==='grammar'?':'+row.lesson_id:'');
  if(!latest.has(key))latest.set(key,row);
 }
 return [...latest.values()].filter(x=>!x.is_correct).slice(0,40);
}

export function attemptHistory(lang='de'){
 return [...(histories.get(ownerKey(lang))||[])].sort((a,b)=>String(b.occurred_at).localeCompare(String(a.occurred_at)));
}
