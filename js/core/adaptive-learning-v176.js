/* V17.6–17.8. Deterministic per-user adaptive selection; CEFR labels are educational, not certification. */
export const CEFR=['A1','A2','B1','B2','C1','C2'];
const asNumber=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const dateUTC=(timestamp=Date.now())=>new Date(timestamp).toISOString().slice(0,10);
export function mistakeWeights(attempts=[]){
 const map=new Map();
 // Later attempts receive more weight; successful answers reduce priority but do not erase errors.
 const recent=[...attempts].filter(x=>x?.item_key).sort((a,b)=>String(a.occurred_at||'').localeCompare(String(b.occurred_at||''))).slice(-1500);
 for(const a of recent){if(a.item_kind!=='vocabulary')continue;const id=String(a.item_key);
  const x=map.get(id)||{errors:0,correct:0,pressure:0};
  if(a.is_correct){x.correct++;x.pressure=Math.max(0,x.pressure-0.8)}
  else{x.errors++;x.pressure=Math.min(8,x.pressure+1.8)}map.set(id,x);
 }
 return map;
}
export function weightWord(word,row={},mistake={},now=Date.now()){
 if(!word?.id)return -Infinity;
 const reviewed=asNumber(row.review_count),lapses=asNumber(row.lapses),last=Number(row.last_grade);
 const due=Date.parse(row.due_at||'');
 const overdue=reviewed>0&&(!Number.isFinite(due)||due<=now);
 const age=Number.isFinite(due)&&due<now?clamp(Math.floor((now-due)/86400000),0,60):0;
 return (overdue?15+age/3:0)+lapses*2.5+asNumber(mistake.pressure)*4
  +(last===0?7:last===1?3:0)+(reviewed===0?1:0);
}
export function buildAdaptivePlan({words=[],progress=[],attempts=[],dailyGoal=15,now=Date.now(),level='A1',lessonDone=0}={}){
 const records=new Map(progress.map(r=>[r.word_id,r])),weak=mistakeWeights(attempts);
 const unique=[...new Map(words.filter(w=>w?.id&&w.term&&w.translation).map(w=>[w.id,w])).values()];
 const target=clamp(Math.round(asNumber(dailyGoal,15)),5,30);
 const reviewed=[],fresh=[],difficult=[];
 for(const word of unique){const row=records.get(word.id)||{},mistake=weak.get(word.id)||{};
  const score=weightWord(word,row,mistake,now);const due=Date.parse(row.due_at||'');
  const overdue=asNumber(row.review_count)>0&&(!Number.isFinite(due)||due<=now);
  const item={id:word.id,term:word.term,translation:word.translation,score,level};
  if(overdue)reviewed.push(item);
  else if(asNumber(row.review_count)===0)fresh.push(item);
  if(mistake.errors>0||asNumber(row.lapses)>0)difficult.push(item);
 }
 const descending=(a,b)=>b.score-a.score||a.id.localeCompare(b.id);
 reviewed.sort(descending);difficult.sort(descending);fresh.sort((a,b)=>a.id.localeCompare(b.id));
 const reviewLimit=Math.min(20,Math.max(5,Math.round(target*.8)));
 const chosen=[...reviewed.slice(0,reviewLimit)],taken=new Set(chosen.map(x=>x.id));
 for(const item of difficult){if(chosen.length>=reviewLimit)break;if(!taken.has(item.id)){chosen.push(item);taken.add(item.id)}}
 const newLimit=Math.min(12,Math.max(3,target-chosen.length));
 const newly=fresh.filter(x=>!taken.has(x.id)).slice(0,newLimit);
 return {date:dateUTC(now),level,dailyGoal:target,review:chosen,newWords:newly,
  reviewDue:reviewed.length,difficultTotal:difficult.length,unseenTotal:fresh.length,
  lessonSuggested:Math.max(1,Math.floor(asNumber(lessonDone))+1),
  note:'ალგორითმი ითვალისწინებს რეალურ შეცდომებს, SRS-ის დაგეგმილ თარიღსა და მომხმარებლის დღიურ მიზანს.'};
}
export function buildPlacementExam(levelDecks={},countPerLevel=3){
 const result=[];
 for(const level of CEFR){const words=(levelDecks[level]||[]).filter(x=>x?.id&&x.term&&x.translation);
  const distinct=[...new Map(words.map(w=>[w.translation,w])).values()];
  if(distinct.length<5)continue;
  const amount=Math.min(countPerLevel,distinct.length);
  for(let i=0;i<amount;i++){
   const item=distinct[Math.floor((i+.5)*distinct.length/amount)];
   const pool=distinct.filter(x=>x.translation!==item.translation);
   const wrong=[pool[(i*7+2)%pool.length].translation,pool[(i*13+5)%pool.length].translation];
   const options=[...new Set([item.translation,...wrong])];
   if(options.length<3)continue;
   const rotate=(i+CEFR.indexOf(level))%options.length;
   result.push({id:level+':'+item.id,level,term:item.term,answer:item.translation,
    options:[...options.slice(rotate),...options.slice(0,rotate)]});
  }
 }
 return result;
}
export function placementResult(questions,answers={}){
 const bands={};let total=0,correct=0;
 for(const level of CEFR){const items=questions.filter(q=>q.level===level);let hit=0;
  for(const q of items){if(Object.hasOwn(answers,q.id)){total++;if(answers[q.id]===q.answer){correct++;hit++}}}
  bands[level]={correct:hit,total:items.length,rate:items.length?Math.round(hit/items.length*100):0};
 }
 let suggested='A1';
 for(const level of CEFR){const b=bands[level];if(b.total<3||b.correct<Math.ceil(b.total*.67))break;suggested=level;}
 return {bands,answered:total,correct,percent:total?Math.round(correct/total*100):0,
  suggested,complete:total===questions.length&&questions.length>=6,
  disclaimer:'საორიენტაციო თვითშეფასებაა — არ ცვლის Goethe-ის ან სხვა ოფიციალურ CEFR გამოცდას.'};
}
export function learningReadiness({vocab={correct:0,total:0},grammar={correct:0,total:0}}={}){
 const v=vocab.total?vocab.correct/vocab.total:0,g=grammar.total?grammar.correct/grammar.total:1;
 return {passed:vocab.total>=5&&v>=.8&&g===1,percent:Math.round((vocab.correct+grammar.correct)/Math.max(1,vocab.total+grammar.total)*100),
  next:vocab.total<5?'დაასრულე ლექსიკის ტესტი':v<.8?'გაიმეორე სუსტი სიტყვები':g<1?'გაიმეორე გრამატიკა':'გადადი შემდეგ გაკვეთილზე'};
}
