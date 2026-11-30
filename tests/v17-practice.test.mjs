/* V17.0: no network, no real account. Exercises, SRS and speech guards. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const file=new URL('../js/core/practice-engine-v17.js',import.meta.url);
const pure=await import('data:text/javascript,'+encodeURIComponent(await fs.readFile(file,'utf8')));
const {normalizeAnswer,matchesAnswer,translationChoices,sentenceTokens,isCorrectOrder,dailySrsPlan,fillFor,correctionFor,correctionBank}=pure;
assert(matchesAnswer(' Straße. ','STRASSE'));assert(!matchesAnswer('schon','schön'));
assert.equal(normalizeAnswer('  Ich   KOMME!'),'ich komme');
const mock=Array.from({length:14},(_,i)=>({id:'w'+i,term:'Wort'+i,translation:'თარგმანი '+i}));
const opts=translationChoices(mock,mock[3],4,7);
assert.equal(opts.length,4);assert.equal(new Set(opts).size,4);assert(opts.includes(mock[3].translation));
for(let k=0;k<10;k++){
 const tiles=sentenceTokens('Ich lerne heute ganz bewusst Deutsch.',k);
 assert.equal(tiles.length,6);assert(!isCorrectOrder(tiles.map(x=>x.id),tiles.length));
 assert(isCorrectOrder([0,1,2,3,4,5],6));
}
assert.equal(sentenceTokens('Hallo!').length,0);
for(const level of ['A1','A2','B1','B2','C1','C2']){
 assert(fillFor(level,0).answer.trim());assert(correctionFor(level,0).right.trim());
 assert(correctionBank[level].length>=3);
}
const now=Date.parse('2026-11-29T12:00:00Z');
const rows={'w0':{review_count:1,due_at:new Date(now-10).toISOString(),last_reviewed_at:new Date(now).toISOString()},
 'w1':{review_count:1,due_at:new Date(now+86400000).toISOString()}};
const plan=dailySrsPlan(mock,rows,now,12,20);
assert.deepEqual(plan.due.map(x=>x.id),['w0']);assert.equal(plan.dueTotal,1);
assert.equal(plan.newWords.length,12);assert.equal(plan.completedToday,1);
console.log('PASS SRS daily plan, 4-choice selection, sentence order and curated grammar banks');
const words=[
 {id:'a',term:'lernen',translation:'სწავლა',example:'Ich lerne jeden Tag neue Wörter.',exampleKa:'ყოველდღე ახალ სიტყვებს ვსწავლობ.'},
 {id:'b',term:'wohnen',translation:'ცხოვრება',example:'Ich wohne in einer kleinen Stadt.',exampleKa:'პატარა ქალაქში ვცხოვრობ.'},
 {id:'c',term:'kaufen',translation:'ყიდვა',example:'Heute kaufe ich frisches Brot.',exampleKa:'დღეს ახალ პურს ვყიდულობ.'},
 {id:'d',term:'arbeiten',translation:'მუშაობა',example:'Wir arbeiten heute im Büro.',exampleKa:'დღეს ოფისში ვმუშაობთ.'}
];
async function module(file,deps,extra={}){
 const context=vm.createContext({console,Date,Promise,Map,Set,...extra});const map={};
 for(const [spec,exports]of Object.entries(deps))map[spec]=new vm.SyntheticModule(Object.keys(exports),function(){for(const [k,v]of Object.entries(exports))this.setExport(k,v);},{context,identifier:spec});
 const source=await fs.readFile(new URL(file,import.meta.url),'utf8');
 const m=new vm.SourceTextModule(source,{context,identifier:file});
 await m.link(spec=>{assert(map[spec],'Unexpected import '+spec);return map[spec]});await m.evaluate();return m.namespace;
}
const deck=await module('../js/data/practice-deck-v17.js',{
 './german-course.js':{germanLevel:()=> 'B2'},
 './vocabulary-catalog.js':{vocabularyFor:()=>words},
 '../core/example-quality-v16-4.js':{exampleQuality:()=>({usable:true})},
 '../pages/study-content.js':{phrases:{de:[]},speechWords:{de:[]}}
});
const listening=deck.practiceDeck('de','listening');
const speaking=deck.practiceDeck('de','speaking');
assert.equal(listening.length,4);assert.equal(speaking.length,4);
assert.equal(listening[0].text,words[0].example);assert.equal(speaking[0].text,words[0].term);
assert.equal(deck.practiceLevel('de'),'B2');
assert.equal(deck.listeningChoices(listening,0).length,3);
console.log('PASS B2 listening and speaking deck use source sentences and translations');
const memory=new Map();const storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,String(v))};
const escape=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
let lang='de',owner='one',recognizer;
class FakeRecognition{start(){recognizer=this;}stop(){}abort(){}}
const shared={h:escape,icon:()=>'',heading:()=>'',card:x=>x,studyLang:()=>lang,read:(section,base)=>({...base,...JSON.parse(storage.getItem(section)||'{}')}),save:(section,value)=>storage.setItem(section,JSON.stringify(value)),say:()=>true,languageCodes:{de:'de-DE'},motionClass:()=>'',currentUser:()=>({id:owner}),normalize:normalizeAnswer};
const speakingApi=await module('../js/pages/study-speaking.js',{
 '../core/supabase.js':{logStudyEvent:async()=>{}},
 './study-shared.js':shared,
 '../core/assessment-contract-v15-1.js':{compareRecognizedWords:(target,heard)=>({textMatchPercent:target===heard?100:0,matched:0,referenceWords:1,substituted:0,missing:0,steps:[],disclaimer:'test'})},
 '../data/practice-deck-v17.js':{practiceDeck:deck.practiceDeck,practiceLevel:deck.practiceLevel}
},{window:{SpeechRecognition:FakeRecognition}});
const pane={isConnected:true,classList:{add(){},remove(){}},querySelector:selector=>{
 if(selector==='.study-speak-status')return {textContent:''};
 if(selector==='.speak-result')return {querySelector:()=>({textContent:'',style:{}})};
 return null;
},innerHTML:''};
const root={querySelector:s=>s==='.study-speaking'?pane:null};
assert.match(speakingApi.renderSpeaking(),/lernen/);
assert.equal(speakingApi.speakingAction('study-speak-record',{},root),true);
owner='two';
recognizer.onresult({results:[[{transcript:'lernen'}]]});
assert.equal(storage.getItem('speaking-v17-B2'),null,'Stale recognition leaked across accounts');
console.log('PASS speech recognition does not grade responses after account switch');
// Restore a full 12-word SRS daily batch with its original word IDs.
const srs=await import('data:text/javascript,'+encodeURIComponent(await fs.readFile(new URL('../js/core/srs.js',import.meta.url),'utf8')));
let account='owner-17';const vocabStore=new Map(),vocabStorage={getItem:k=>vocabStore.get(k)||null,setItem:(k,v)=>vocabStore.set(k,String(v))};
const vWords=Array.from({length:18},(_,i)=>({id:'a1-'+i,category:'all',term:'Wort '+i,translation:'სიტყვა '+i,level:'A1'}));
const vocabulary=await module('../js/pages/vocabulary.js',{
 '../core/data.js':{img:()=>'',escapeHTML:escape,languages:[{code:'de',label:'გერმანული'}]},
 '../core/store.js':{selectedLanguage:()=> 'de',currentUser:()=>({id:account,email:account+'@example.invalid'})},
 '../core/supabase.js':{saveWordProgress:async()=>{},saveSrsReview:async()=>{}},
 '../core/srs.js':srs,
 '../core/practice-engine-v17.js':{dailySrsPlan:pure.dailySrsPlan},
 '../core/offline-outbox.js':{readSnapshot:async()=>null,writeSnapshot:async()=>{}},
 '../data/german-course.js':{germanLevel:()=> 'A1',cefrLevels:['A1']},
 '../core/pronunciation-v16-3.js':{speakPractice:()=>({ok:true})},
 '../core/example-quality-v16-4.js':{exampleQuality:()=>({usable:true,message:''})},
 '../core/pronunciation-quality-v16-7.js':{pronunciationQuality:()=>({short:'draft'})},
 '../data/vocabulary-catalog.js':{vocabularyThemes:[{id:'all',label:'ყველა'}],vocabularyFor:()=>vWords}
},{sessionStorage:vocabStorage});
const fakePage={querySelector:()=>null,querySelectorAll:()=>[]};
const vocabRoot={querySelector:s=>s==='.vocab-page'?fakePage:null,dispatchEvent:()=>{}};
assert.equal(vocabulary.vocabAction('vocab-daily-new',null,vocabRoot).handled,true);
for(let i=0;i<12;i++)vocabulary.vocabAction('vocab-rate',2,vocabRoot);
const savedVocab=JSON.parse(vocabStore.get('linguaos-vocab-demo-v7:'+account+'@example.invalid:de'));
assert.equal(Object.keys(savedVocab.srs).length,12);
assert.equal(savedVocab.dailyNew,false);
assert.equal(savedVocab.known.length,12);
assert(savedVocab.srs['a1-0'].due_at);
assert.equal(savedVocab.dailyLearnedIds.length,12);
const capped=vocabulary.vocabAction('vocab-daily-new',null,vocabRoot);
assert.match(capped.message,/უკვე შესრულებულია/);
console.log('PASS 12-word daily SRS queue advances and preserves stable word identifiers');
// Exercise page interaction, including typed cloze, sentence-order and correction.
const work={innerHTML:''};let userInput='';
const exRoot={querySelector:s=>s==='.exercise-panel'?{}:s==='.exercise-workspace'?work:s==='#v170-answer'?{value:userInput}:null};
const exApi=await module('../js/pages/exercises.js',{
  '../core/progress-sync.js':{progressSnapshot:()=>({modes:{},modesRight:{},exercisesRight:0,exercisesWrong:0}),invalidateProgress:()=>{}},
 '../core/supabase.js':{logStudyEvent:async()=>{}},
 '../core/data.js':{escapeHTML:escape,languages:[{code:'de',label:'გერმანული'}]},
 '../core/store.js':{selectedLanguage:()=> 'de',currentUser:()=>({email:'test@invalid.local'})},
 '../data/vocabulary-catalog.js':{vocabularyFor:()=>words},
 '../data/german-course.js':{germanLevel:()=> 'A1'},
 '../core/example-quality-v16-4.js':{exampleQuality:()=>({usable:true})},
 '../core/practice-engine-v17.js':pure
},{sessionStorage:storage});
assert.match(exApi.renderExercises(),/გამოტოვებული სიტყვა/);
exApi.exerciseAction('exercise-start',{exerciseMode:'fill'},exRoot);
userInput=fillFor('A1',0).answer;
exApi.exerciseAction('exercise-check-advanced',{},exRoot);
assert.match(work.innerHTML,/v170-feedback right/);
exApi.exerciseAction('exercise-start',{exerciseMode:'correct'},exRoot);
userInput=correctionFor('A1',0).right;
exApi.exerciseAction('exercise-check-advanced',{},exRoot);
assert.match(work.innerHTML,/v170-feedback right/);
exApi.exerciseAction('exercise-start',{exerciseMode:'order'},exRoot);
const n=sentenceTokens(words[0].example,0).length;
for(let i=0;i<n;i++)exApi.exerciseAction('exercise-order-pick',{id:String(i)},exRoot);
exApi.exerciseAction('exercise-check-advanced',{},exRoot);
assert.match(work.innerHTML,/v170-feedback right/);
console.log('PASS cloze, mistake correction and sentence-order gameplay with exact answer checking');
// Listening quiz must conceal its reference sentence until the learner answers.
const listeningApi=await module('../js/pages/study-listening.js',{
 '../core/supabase.js':{logStudyEvent:async()=>{}},
 './study-shared.js':shared,
 '../data/practice-deck-v17.js':{practiceDeck:deck.practiceDeck,practiceLevel:deck.practiceLevel,listeningChoices:deck.listeningChoices},
 '../core/practice-engine-v17.js':{matchesAnswer}
});
const listenPane={innerHTML:'',classList:{add(){},remove(){}},querySelector:s=>s==='.study-practice .study-action-status'?{textContent:''}:null};
const listenRoot={querySelector:s=>s==='.study-listening'?listenPane:null};
assert(listeningApi.listeningAction('study-listen-mode',{mode:'quiz'},listenRoot));
assert.match(listenPane.innerHTML,/მოსმენის დავალება/);
assert.doesNotMatch(listenPane.innerHTML,/>Ich lerne jeden Tag neue Wörter\./);
assert(listeningApi.listeningAction('study-listen-quiz',{value:words[0].exampleKa},listenRoot));
const savedListen=JSON.parse(storage.getItem('listening-v17-B2'));
assert.equal(savedListen.attempts,1);assert.equal(savedListen.correct,1);
console.log('PASS hidden-reference listening quiz evaluates level-specific original sentence');
// The dedicated quiz screen draws words across the selected CEFR dictionary.
const quizApi=await module('../js/pages/study-quiz.js',{
 '../core/supabase.js':{logStudyEvent:async()=>{}},
 './study-shared.js':{...shared,lexicon:()=>mock,currentUser:()=>({email:'test@example.invalid'})},
 './study-content.js':{quizPhrases:{de:['Hallo','გამარჯობა']}},
 '../data/practice-deck-v17.js':{practiceLevel:deck.practiceLevel},
 '../core/practice-engine-v17.js':{translationChoices}
},{sessionStorage:storage});
const quizHTML=quizApi.renderQuizCenter();
assert.match(quizHTML,/B2/);assert.match(quizHTML,/Wort0/);
console.log('PASS vocabulary quiz uses real level-specific items and no fixed A1 label');

console.log('ALL V17.0 PRACTICE REGRESSIONS PASSED');
