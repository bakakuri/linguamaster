import {buildAssessmentEnvelope,transcriptWordOverlap} from '../js/core/assessment-contract-v15-1.js';
import {advancedTopics,topicForLesson} from '../js/data/lesson-topics-v15-1.js';
for(const level of ['B2','C1','C2']){
 if(advancedTopics[level].length!==6||!topicForLesson(level,7)?.isRevision)throw Error('Invalid themed course');
}
let blocked=false;try{buildAssessmentEnvelope({mode:'writing',level:'C2',text:'Hallo'});}catch(e){blocked=/consent/i.test(e.message)}
if(!blocked)throw Error('Expected explicit consent');
const r=buildAssessmentEnvelope({mode:'writing',level:'C2',text:'Text...',consent:true});
if(r.client_claimed_score!==null)throw Error('Client cannot generate grades');
const t=transcriptWordOverlap('Hallo liebe Freunde','Hallo Freunde');
if(t.matched!==2||t.score!==null||t.pronunciationEvaluated!==false)throw Error('False pronunciation grade');
console.log('PASS consent-gated contract, theming and ungraded transcript comparison');
