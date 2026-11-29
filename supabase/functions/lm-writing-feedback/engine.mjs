import {findGermanGrammarIssues,RULE_VERSION,RULE_COUNT,RULE_FAMILIES} from './grammar.mjs';
const limits={B2:65,C1:95,C2:120};
const connector=/\b(?:weil|obwohl|während|dennoch|hingegen|folglich|allerdings|insofern|deshalb|somit|wobei|sodass|denn|jedoch|ferner|demnach|einerseits|andererseits|außerdem|zudem)\b/giu;
export function analyzeWriting(text,level,lessonId=''){
 if(typeof text!=='string'||!text.trim()||text.length>4000||!Object.hasOwn(limits,level))throw Error('INVALID_INPUT');
 const words=text.match(/[\p{L}]+(?:[-’'][\p{L}]+)*/gu)||[];
 const sentenceEndings=(text.match(/[.!?](?=\s|$)/g)||[]).length;
 const markers=[...text.matchAll(connector)].slice(0,30);
 const count=words.length,goal=limits[level];
 const grammar_matches=findGermanGrammarIssues(text);
 const checks=[
  {id:'length',passed:count>=goal,description_ka:'მოცულობა: '+count+'/'+goal+' სიტყვა'},
  {id:'sentences',passed:sentenceEndings>=2,description_ka:'დასრულებული წინადადებების ნიშნები: '+sentenceEndings+' (მინიმუმ 2)'},
  {id:'connectors',passed:markers.length>=1,description_ka:'დამაკავშირებელი სიტყვები: '+markers.length+' (მინიმუმ 1)'}
 ];
 const suggestions=[];
 if(count<goal)suggestions.push('განავითარე ტექსტი მინიმუმ '+goal+' სიტყვის მიზნისკენ.');
 if(sentenceEndings<2)suggestions.push('გამოიყენე რამდენიმე დასრულებული წინადადება.');
 if(!markers.length)suggestions.push('დასაბუთებისთვის სცადე დამაკავშირებლები: obwohl, deshalb, außerdem.');
 if(!suggestions.length)suggestions.push('სტრუქტურული ნიშნები შესრულებულია. გრამატიკისა და აზრის ხარისხი ცალკე გადაამოწმე.');
 return {protocol:'linguaos-assessment.v1',status:'structure_checked',mode:'writing',
  grammar_matches,grammar_rules_version:RULE_VERSION,
  grammar_coverage:{patterns_checked:RULE_COUNT,rule_families:RULE_FAMILIES,matched_segments:grammar_matches.length,comprehensive:false},
  grammar_warning_ka:'წესობრივი მინიშნებები არ წარმოადგენს სრულ გრამატიკულ შემოწმებას; შეცდომების არპოვნა არ ნიშნავს სრულ სისწორეს.',
  rubric_scores:null,feedback_ka:suggestions.join(' '),corrected_text:null,
  evidence_spans:markers.map(m=>({start:m.index,end:m.index+m[0].length,type:'connector'})),
  model_version:'rules-v15.5.0',reviewer_type:'deterministic_grammar_rules_and_structure',confidence:null,
  metrics:{word_count:count,sentence_endings:sentenceEndings,connectors:markers.length,level_goal:goal},
  checks,lesson_id:String(lessonId).slice(0,80),
  disclaimer:'შეფასებულია სტრუქტურული ნიშნები და რამდენიმე მაღალი სიზუსტის გრამატიკული ნიმუში; სრული გრამატიკა, გამოთქმა ან CEFR დონე არ შეფასებულა.'};
}
