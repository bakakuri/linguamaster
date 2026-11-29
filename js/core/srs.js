// V14.2 spaced repetition: transparent, deterministic SM-2-inspired schedule.
// Ratings: 0 Again (10min), 1 Hard, 2 Good, 3 Easy. UTC timestamps are persisted.
const DAY=86_400_000;
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export const SRS_RATINGS=[
 {grade:0,label:'დამავიწყდა',hint:'10 წუთში'},
 {grade:1,label:'რთულია',hint:'მალე'},
 {grade:2,label:'კარგად მახსოვს',hint:'გადავადება'},
 {grade:3,label:'ძალიან ადვილი',hint:'უფრო გვიან'}
];
export function isDue(row,now=Date.now()){
 if(!row)return false;
 const at=Date.parse(row.due_at||'');return !Number.isFinite(at)||at<=now;
}
export function scheduleSrs(previous={},grade,now=Date.now()){
 if(![0,1,2,3].includes(grade))throw new RangeError('Invalid SRS rating');
 const reps=Number(previous.repetitions)||0,prevDays=Number(previous.interval_days)||0;
 const oldEase=clamp(Number(previous.ease_factor)||2.5,1.3,3.2);
 let ease=oldEase,interval=0,nextReps=reps,lapses=Number(previous.lapses)||0,due;
 if(grade===0){nextReps=0;ease=clamp(ease-.2,1.3,3.2);lapses+=1;due=now+600_000;}
 else if(grade===1){nextReps=Math.max(1,reps);ease=clamp(ease-.15,1.3,3.2);interval=Math.max(1,Math.round(prevDays*1.2)||1);due=now+interval*DAY;}
 else if(grade===2){nextReps=reps+1;interval=nextReps===1?1:nextReps===2?3:Math.max(4,Math.round(prevDays*ease));due=now+interval*DAY;}
 else{nextReps=reps+1;ease=clamp(ease+.15,1.3,3.2);interval=nextReps===1?4:Math.max(7,Math.round(Math.max(prevDays,3)*ease*1.3));due=now+interval*DAY;}
 return {
  learned:grade!==0,review_count:(Number(previous.review_count)||0)+1,
  repetitions:nextReps,ease_factor:Number(ease.toFixed(2)),interval_days:interval,
  due_at:new Date(due).toISOString(),last_reviewed_at:new Date(now).toISOString(),
  lapses,last_grade:grade
 };
}
export function nextDueDate(rows=[]){
 const dates=rows.map(x=>Date.parse(x?.due_at||'')).filter(Number.isFinite);
 return dates.length?new Date(Math.min(...dates)):null;
}
