/** LinguaOS V15.4: explicit German grammar suggestions. No CEFR scoring.
 * Rules are intentionally narrow to prioritize precision over recall.
 * Offsets use JavaScript UTF-16 code units for compatibility with the UI.
 */
const FORM = [
  ['ich','haben','habe'],['ich','bist','bin'],['ich','ist','bin'],['ich','sind','bin'],['ich','seid','bin'],
  ['du','bin','bist'],['du','ist','bist'],['du','haben','hast'],['du','hat','hast'],['du','seid','bist'],
  ['wir','ist','sind'],['wir','bist','sind'],['wir','habe','haben'],['wir','seid','sind'],
  ['ihr','sind','seid'],['ihr','ist','seid'],['ihr','haben','habt'],['ihr','hat','habt'],
  ['er','haben','hat'],['er','bin','ist'],['er','seid','ist'],['er','sind','ist'],
  ['es','haben','hat'],['es','bist','ist'],['es','bin','ist']
];
const auxiliaries = {habe:'bin',hast:'bist',hat:'ist',haben:'sind',habt:'seid'};
const MANN = [
 ['mit','der','dem','dative'],['mit','den','dem','dative'],['mit','ein','einem','dative'],
 ['bei','der','dem','dative'],['bei','den','dem','dative'],['bei','ein','einem','dative'],
 ['von','den','dem','dative'],['von','ein','einem','dative'],['zu','der','dem','dative'],
 ['für','dem','den','accusative'],['für','der','den','accusative'],['für','ein','einen','accusative'],
 ['ohne','dem','den','accusative'],['ohne','der','den','accusative'],['ohne','ein','einen','accusative']
];
const MODAL = 'muss|musst|müssen|müsst|kann|kannst|können|könnt|soll|sollst|sollen|sollt|will|willst|wollen|wollt|darf|darfst|dürfen|dürft|möchte|möchtest|möchten|möchtet|mag|magst|mögen';
const INFINITIVE = 'gehen|kommen|sprechen|lernen|machen|arbeiten|spielen|essen|trinken|lesen|schreiben|verstehen|helfen|fahren|kaufen|bleiben|schlafen|sehen|haben|sein|werden';
const rules = [
 ...FORM.map(([subject,wrong,correct])=>({
  id:`present-${subject}-${wrong}`,family:'verb_agreement',
  re:new RegExp(`(?<!\\p{L})(${subject})\\s+(${wrong})(?!\\p{L})`,'giu'),part:2,
  replacement:correct,
  reason:`Präsens: „${subject} ${correct}“, არა „${subject} ${wrong}“.`,
  guardModal:true,
 })),
 ...MANN.map(([prep,wrong,correct,family])=>({
  id:`case-${prep}-${wrong}-mann`,family:`case_${family}`,
  re:new RegExp(`(?<!\\p{L})(${prep})\\s+(${wrong})\\s+(Mann)(?!\\p{L})`,'giu'),part:2,
  replacement:correct,reason:`„${prep}“ აქ მოითხოვს ${family==='dative'?'Dativ':'Akkusativ'}-ს: „${prep} ${correct} Mann“.`,
 })),
 {id:'gehen-perfekt',family:'perfect_tense',re:/(?<!\p{L})(habe|hast|hat|haben|habt)\s+(gegangen)(?!\p{L})/giu,part:1,replacement:'AUX_SEIN',
  reason:'„gehen“ Perfekt-ში იყენებს „sein“-ის ფორმას: bin/bist/ist/sind/seid.'},
 {id:'gehen-perfekt-after-gestern',family:'perfect_tense',re:/(?<!\p{L})(habe|hast|hat|haben|habt)\s+(gestern|heute|vorgestern|damals|schon|gerade)\s+(gegangen)(?!\p{L})/giu,part:1,replacement:'AUX_SEIN',
  reason:'„gehen“ Perfekt-ში, ასევე დროის გარემოების შემდეგაც, იყენებს „sein“-ს.'},
 {id:'nach-berlin-perfect',family:'perfect_tense',re:/(?<!\p{L})(habe|hast|hat|haben|habt)\s+(nach\s+(?:Berlin|Deutschland|Hause|Hamburg|München|Frankfurt|Köln|Wien|Paris|Rom|London)\s+(?:gefahren|geflogen|gegangen|gekommen))(?!\p{L})/giu,part:1,replacement:'AUX_SEIN',
  reason:'ადგილმონაცვლეობის ამ კონტექსტში Perfekt-ის დამხმარე ზმნა არის „sein“.',},
 {id:'nach-city-time-perfect',family:'perfect_tense',re:/(?<!\p{L})(habe|hast|hat|haben|habt)\s+(gestern|heute|vorgestern)\s+(nach\s+(?:Berlin|Deutschland|Hamburg|München|Frankfurt|Köln|Wien|Paris|Rom|London)\s+(?:gefahren|geflogen|gegangen|gekommen))(?!\p{L})/giu,part:1,replacement:'AUX_SEIN',
  reason:'მიმართულებით გადაადგილების Perfekt-ში, ამ კონტექსტში, გამოიყენება „sein“.',},
 {id:'gegeht-form',family:'participle',re:/(?<!\p{L})(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)\s+(gegeht)(?!\p{L})/giu,part:2,replacement:'gegangen',
  reason:'„gehen“-ის Partizip II არის „gegangen“. გადაამოწმე დამხმარე ზმნაც.'},
 {id:'modal-zu',family:'modal_infinitive',re:new RegExp(`(?<!\\p{L})(${MODAL})\\s+(zu)\\s+(${INFINITIVE})(?!\\p{L})`,'giu'),part:2,replacement:'',
  reason:'მოდალური ზმნის უშუალოდ მომდევნო უბრალო ინფინიტივს ჩვეულებრივ „zu“ არ სჭირდება.'},
 {id:'wissen-das-du',family:'dass_conjunction',re:/(?<!\p{L})(weiß|weiss|denke|denken|glaube|glauben|hoffe|hoffen)\s+(das)\s+(du|ich|er|sie|wir|ihr)(?!\p{L})/giu,part:2,replacement:'dass',
  reason:'ამ დამოკიდებული წინადადების შესავალში საჭიროა კავშირი „dass“, არა არტიკლი/ნაცვალსახელი „das“.'},
];
const MODAL_AT_END=new RegExp(`^(?:\\s+[\\p{L}ÄÖÜäöüß'-]+){0,7}\\s+(${MODAL})\\s*$`,'iu');
function followedByModal(text,end){
 // Infinitive before clause-final modal is correct: “die Bücher, die ich haben muss.”
 // Only examine the remainder of the current clause.
 const remainder=text.slice(end).split(/[,;.!?\n]/,1)[0];
 return MODAL_AT_END.test(remainder);
}
function lineIsCitation(text,start){
 const line=text.slice(text.lastIndexOf('\n',start-1)+1,start).trim();
 return /^[-–—>]*\s*(?:Zitat|Beispiel|Zitat:|„|“|"|')\s*:?\s*$/iu.test(line);
}
export function findGermanGrammarIssues(value){
 const text=String(value??'').slice(0,4000);const issues=[];
 for(const rule of rules){
  for(const m of text.matchAll(rule.re)){
   const captured=m[rule.part];if(captured===undefined)continue;
   const relative=m[0].indexOf(captured);if(relative<0)continue;
   const start=m.index+relative,end=start+captured.length;
   if(rule.guardModal&&followedByModal(text,end))continue;
   if(lineIsCitation(text,start))continue;
   if(issues.some(x=>start<x.end&&end>x.start))continue;
   const fix=rule.replacement==='AUX_SEIN'?auxiliaries[captured.toLowerCase()]:rule.replacement;
   if(fix===undefined)continue;
   issues.push({rule_id:rule.id,rule_family:rule.family,start,end,
    original:text.slice(start,end),replacement:fix,explanation_ka:rule.reason,
    kind:'rule_based_suggestion',confidence_label:'rule_match',proof:'exact_pattern',
    warning:'ზუსტი კონტექსტის მიხედვით გადაამოწმე; ეს არ არის სრული გრამატიკული ანალიზი.'});
   if(issues.length>=24)break;
  }
  if(issues.length>=24)break;
 }
 return issues.sort((a,b)=>a.start-b.start||a.end-b.end);
}
export const RULE_VERSION='de-rules-v15.5.0';
export const RULE_FAMILIES=['verb_agreement','case_dative','case_accusative','perfect_tense','participle','modal_infinitive','dass_conjunction'];
export const RULE_COUNT=rules.length;
