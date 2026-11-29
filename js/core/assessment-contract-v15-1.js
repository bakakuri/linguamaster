/* Evaluation boundary for an eventual consent-based external assessor.
   These pure helpers DO NOT upload drafts/audio, grade German or certify CEFR. */
export const ASSESSMENT_PROTOCOL='linguaos-assessment.v1';
export const EVALUATION_STATES=Object.freeze(['not_assessed','structure_checked','awaiting_human_review','expert_reviewed']);
export const WRITING_RUBRIC=Object.freeze(['task_fulfillment','coherence','grammar','vocabulary','register']);
export const SPEECH_RUBRIC=Object.freeze(['intelligibility','segmental_pronunciation','stress','rhythm','fluency']);
export function buildAssessmentEnvelope({mode,level,lessonId,consent=false,text='',audioBytes=null}={}){
 if(!['writing','pronunciation'].includes(mode))throw Error('Invalid assessment mode');
 if(!['A1','A2','B1','B2','C1','C2'].includes(level))throw Error('Invalid level');
 if(!consent)throw Error('Explicit upload consent required');
 if(audioBytes!==null)throw Error('No raw audio transfer in the static web client');
 const trimmed=String(text).slice(0,10000);
 if(!trimmed.trim())throw Error('No response supplied');
 return {protocol:ASSESSMENT_PROTOCOL,mode,level,lesson_id:String(lessonId||'').slice(0,80),
  language:'de',response_text:trimmed,requested_rubric:mode==='writing'?[...WRITING_RUBRIC]:[...SPEECH_RUBRIC],
  consent:true,client_claimed_score:null};
}
function tokens(source){return String(source||'').toLocaleLowerCase('de-DE').normalize('NFC')
 .replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean)}
export function transcriptWordOverlap(reference,transcript){
 const expected=tokens(reference),spoken=tokens(transcript),left=new Map();
 for(const w of spoken)left.set(w,(left.get(w)||0)+1);
 let matches=0;
 for(const w of expected)if(left.get(w)>0){matches++;left.set(w,left.get(w)-1)}
 return {matched:matches,referenceWords:expected.length,recognizedWords:spoken.length,
  label:'ამოცნობილი სიტყვების თანხვედრა',score:null,pronunciationEvaluated:false,
  note:'ეს მხოლოდ ამოცნობილი ტექსტის სიტყვების თანხვედრაა; ფონემური გამოთქმისა და რეალური მეტყველების სიზუსტეს არ აფასებს.'};
}
export const FUTURE_SERVER_RESPONSE_EXAMPLE=Object.freeze({
 protocol:ASSESSMENT_PROTOCOL,status:'awaiting_human_review',mode:'writing',rubric_scores:null,
 feedback_ka:null,corrected_text:null,evidence_spans:[],model_version:null,
 reviewer_type:null,confidence:null,disclaimer:'სანამ რეცენზირებული შეფასების სერვისი არ არსებობს, ქულა არ გენერირდება.'
});

/** V15.3 - ordered word alignment of a speech transcript against a reference.
 * This measures recognition-text differences, NOT pronunciation or phonemes.
 * Runs locally; no network request or audio upload.
 */
export function compareRecognizedWords(reference,recognized){
 const tokenize=text=>(String(text||'').normalize('NFC').toLocaleLowerCase('de-DE')
  .match(/[\p{L}\p{N}]+/gu)||[]).slice(0,250);
 const expected=tokenize(reference),heard=tokenize(recognized),n=expected.length,m=heard.length;
 const cells=Array.from({length:n+1},()=>new Int16Array(m+1));
 for(let i=0;i<=n;i++)cells[i][0]=i;
 for(let j=0;j<=m;j++)cells[0][j]=j;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
  const same=expected[i-1]===heard[j-1];
  cells[i][j]=Math.min(cells[i-1][j]+1,cells[i][j-1]+1,cells[i-1][j-1]+(same?0:1));
 }
 const steps=[];let i=n,j=m,matched=0,substituted=0,deleted=0,inserted=0;
 while(i||j){
  if(i&&j&&cells[i][j]===cells[i-1][j-1]+(expected[i-1]===heard[j-1]?0:1)){
   const same=expected[i-1]===heard[j-1];
   if(same)matched++;else substituted++;
   steps.push({kind:same?'match':'different',expected:expected[i-1],heard:heard[j-1]});i--;j--;
  }else if(i&&cells[i][j]===cells[i-1][j]+1){
   deleted++;steps.push({kind:'missing',expected:expected[i-1],heard:''});i--;
  }else{
   inserted++;steps.push({kind:'extra',expected:'',heard:heard[j-1]});j--;
  }
 }
 steps.reverse();
 return {referenceWords:n,recognizedWords:m,matched,substituted,missing:deleted,extra:inserted,
  textMatchPercent:n?Math.round(matched/n*100):(m?0:100),
  wordErrorRate:n?Math.round(cells[n][m]/n*100):null,
  steps,pronunciationEvaluated:false,acousticScore:null,
  disclaimer:'ეს მხოლოდ მეტყველების ამოცნობის შედეგად მიღებული ტექსტის შედარებაა. ბრაუზერის ამოცნობის შეცდომა არ უდრის გამოთქმის შეცდომას.'};
}
