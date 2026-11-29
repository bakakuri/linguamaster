// V19.1: learning days follow the learner's own clock (e.g. Asia/Tbilisi), not UTC.
// The same IANA zone is sent to lm_progress_summary / lm_daily_game_v171.
export function learnerTimeZone(){
 try{const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;return typeof tz==='string'&&/^[A-Za-z0-9_+\-/]{1,64}$/.test(tz)?tz:'UTC'}
 catch{return 'UTC'}
}
export function localDay(at=Date.now(),tz=learnerTimeZone()){
 try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(at))}
 catch{return new Date(at).toISOString().slice(0,10)}
}
export function shiftDay(day,delta){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+delta);return d.toISOString().slice(0,10)}
