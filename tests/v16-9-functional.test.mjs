// V16.9: deterministic functional regressions with a simulated authenticated
// session, remote requests, speech callbacks and a minimal DOM. No live secrets.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';
const mockStorage=()=>{const values=new Map();return {
 getItem:k=>values.has(k)?values.get(k):null,
 setItem:(k,v)=>values.set(k,String(v)),
 removeItem:k=>values.delete(k),
 key:i=>[...values.keys()][i]??null,
 get length(){return values.size},entries:()=>[...values.entries()]};};
const deferred=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return {promise,resolve,reject};};
async function loadModule(file,exports,globals={},transform=x=>x){
 const context=vm.createContext({console,Date,Map,Set,Promise,sessionStorage:mockStorage(),...globals});
 const dependencies={};
 for(const [specifier,values] of Object.entries(exports)){
  const names=Object.keys(values);
  dependencies[specifier]=new vm.SyntheticModule(names,function(){for(const name of names)this.setExport(name,values[name]);},{context,identifier:specifier});
 }
 const source=transform(await fs.readFile(new URL(file,import.meta.url),'utf8'));
 const mod=new vm.SourceTextModule(source,{context,identifier:file});
 await mod.link(async specifier=>{assert(dependencies[specifier],`Unexpected dependency ${specifier}`);return dependencies[specifier]});
 await mod.evaluate();return {api:mod.namespace,context};
}
function rootStub(){
 const page={querySelector:()=>null,querySelectorAll:()=>[]};
 return {querySelector:s=>s==='.vocab-page'?page:null,dispatchEvent:()=>{}};
}
const escape=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

// 1: A language switch while a lesson save is pending cannot create a false
// completion in the user's newly selected course.
{
 const hold=deferred();let captured=[];let target='owner-one';
 const supabase={initializeSupabase:async()=>{},remoteUser:()=>({id:target}),remoteProfile:()=>({target_language:'de'}),
  registerSupabase:async()=>{},loginSupabase:async()=>{},logoutSupabase:async()=>{},
  fetchLessonProgress:async()=>[],completeLessonRemote:async(...args)=>{captured=args;await hold.promise;},saveProfile:async()=>{}};
 const {api}=await loadModule('../js/core/store.js',{
  './supabase.js':supabase,
  './progress-sync.js':{syncProgress:async()=>{},clearProgressSnapshot:()=>{}},
  '../data/curriculum-totals.js':{lessonCount:()=>143},
  './learning-mistakes.js':{restoreLearningMistakes:async()=>{},clearLearningMistakes:()=>{}},
  './admin-api-v171.js':{loadAdminRole:async()=>false,resetAdmin:()=>{}}
 });
 const saving=api.markLessonComplete('A1',3);
 api.setLanguage('en');hold.resolve();await saving;
 assert.deepEqual(Array.from(captured),['de','A1',3]);
 assert.equal(api.selectedLanguage(),'en');
 assert.equal(api.completedLesson(3,'A1'),false,'Old-language completion leaked into new course');
 console.log('PASS lesson completion language race: pinned server mutation and isolated new-language progress');
}

// 2-5: Vocabulary requests must not cross accounts, race later responses,
// overwrite local edits, or crash when the catalogue has not yet loaded.
{
 let owner='owner-a',lang='de',words=[];
 const responses=[],saveCalls=[];
 const fetchWordProgress=()=>{const d=deferred();responses.push(d);return d.promise};
 const deps={
  '../core/data.js':{img:()=>'',escapeHTML:escape,languages:[{code:'de',label:'გერმანული'}]},
  '../core/store.js':{selectedLanguage:()=>lang,currentUser:()=>({id:owner,email:owner+'@example.invalid'})},
  '../core/supabase.js':{saveWordProgress:async(...a)=>{saveCalls.push(a)},saveSrsReview:async()=>{}},
  '../core/srs.js':{scheduleSrs:()=>({learned:true,due_at:new Date().toISOString()}),isDue:()=>false,nextDueDate:()=>null,SRS_RATINGS:[]},
  '../core/practice-engine-v17.js':{dailySrsPlan:()=>({due:[],dueTotal:0,newWords:[],newTotal:0,completedToday:0})},
  '../core/offline-outbox.js':{writeSnapshot:async()=>{},readSnapshot:async()=>null},
  '../data/german-course.js':{germanLevel:()=> 'A1',cefrLevels:['A1']},
  '../core/pronunciation-v16-3.js':{speakPractice:()=>({ok:true})},
  '../core/example-quality-v16-4.js':{exampleQuality:()=>({usable:true,message:''})},
  '../core/pronunciation-quality-v16-7.js':{pronunciationQuality:()=>({short:'draft'})},
  '../data/vocabulary-catalog.js':{vocabularyThemes:[{id:'all',label:'ყველა'}],vocabularyFor:()=>words}
 };
 const {api,context}=await loadModule('../js/pages/vocabulary.js',deps,{},source=>
  source.replace("await import('../core/supabase.js')","await Promise.resolve({fetchWordProgress:globalThis.__fetchWordProgress})"));
 context.__fetchWordProgress=fetchWordProgress;
 const root=rootStub();
 // The 'all topics' action is available even when the async word list is empty.
 assert.equal(api.vocabAction('vocab-all',null,root).handled,true);
 console.log('PASS empty vocabulary: category action does not dereference a missing word');
 // A reply from owner A must never overwrite the session of owner B.
 const otherUserRequest=api.syncVocabularyRemote('de',root);
 await new Promise(resolve=>setImmediate(resolve));
 owner='owner-b';responses.shift().resolve([{word_id:'a-secret',learned:true,favorite:true}]);
 assert.equal(await otherUserRequest,0);
 assert.equal(context.sessionStorage.entries().length,1,'No old user data may be written into new user session');
 assert.equal(context.sessionStorage.entries()[0][0].includes('owner-b'),false);
 console.log('PASS account isolation: delayed prior-user vocabulary response ignored');
 // A later refresh supersedes a slower, older request for the same account.
 owner='owner-c';
 const first=api.syncVocabularyRemote('de',root),last=api.syncVocabularyRemote('de',root);
 await new Promise(resolve=>setImmediate(resolve));
 responses.shift().resolve([{word_id:'old',favorite:true}]); // old resolves first: must still be ignored
 responses.shift().resolve([{word_id:'new',learned:true,favorite:true}]);
 assert.equal(await first,0);assert.equal(await last,1);
 let state=JSON.parse(context.sessionStorage.entries().find(([k])=>k.includes('owner-c'))[1]);
 assert.deepEqual(state.favorites,['new']);
 console.log('PASS request ordering: latest vocabulary snapshot wins');
 // Local optimistic favorite made while remote fetch is pending must remain.
 owner='owner-d';words=[{id:'word-d',category:'all',term:'Hallo',translation:'გამარჯობა',level:'A1'}];
 const pending=api.syncVocabularyRemote('de',root);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(api.vocabAction('vocab-favorite',null,root).handled,true);
 responses.shift().resolve([]);assert.equal(await pending,0);
 state=JSON.parse(context.sessionStorage.entries().find(([k])=>k.includes('owner-d'))[1]);
 assert.deepEqual(state.favorites,['word-d']);assert.equal(saveCalls.length,1);
 console.log('PASS optimistic vocabulary write: stale refresh cannot erase an in-flight favorite');
}

// 6-7: A speech recognition callback must not grade another exercise, and
// switching target language resets the previous language's local exercise state.
{
 let lang='de';let recognition;
 class FakeRecognition{start(){recognition=this}}
 const demo=[{id:'w1',term:'Hallo',translation:'გამარჯობა',phonetic:'/ha-lo/'},{id:'w2',term:'Tschüss',translation:'ნახვამდის',phonetic:'/tʃʏs/'},{id:'w3',term:'Danke',translation:'მადლობა',phonetic:'/daŋkə/'},{id:'w4',term:'Bitte',translation:'გთხოვთ',phonetic:'/bɪtə/'}];
 const workspace={innerHTML:''};const root={querySelector:s=>s==='.exercise-panel'?{}:s==='.exercise-workspace'?workspace:null};
 const {api}=await loadModule('../js/pages/exercises.js',{
  '../core/progress-sync.js':{progressSnapshot:()=>({modes:{},modesRight:{},exercisesRight:0,exercisesWrong:0}),invalidateProgress:()=>{}},
  '../core/supabase.js':{logStudyEvent:async()=>{}},
  '../core/data.js':{escapeHTML:escape,languages:[{code:'de',label:'გერმანული'},{code:'en',label:'ინგლისური'}]},
  '../core/store.js':{selectedLanguage:()=>lang,currentUser:()=>({email:'test@example.invalid'})},
  '../data/vocabulary-catalog.js':{vocabularyFor:()=>demo},
  '../data/german-course.js':{germanLevel:()=> 'A1'},
  '../core/example-quality-v16-4.js':{exampleQuality:()=>({usable:true})},
  '../core/practice-engine-v17.js':{normalizeAnswer:x=>x,matchesAnswer:(a,b)=>a===b,translationChoices:()=>[],sentenceTokens:()=>[],isCorrectOrder:()=>false,correctionFor:()=>{},fillFor:()=>{}}
 },{window:{SpeechRecognition:FakeRecognition},sessionStorage:mockStorage()});
 api.exerciseAction('exercise-start',{exerciseMode:'speaking'},root);
 assert.match(api.renderExercises(),/საუბარი/);
 api.exerciseAction('exercise-record',{},root);
 api.exerciseAction('exercise-next',{},root);
 recognition.onresult({results:[[{transcript:'Hallo'}]]});
 assert.match(api.renderExercises(),/class="ex-counts"><b class="ok">✓ 0<\/b>/);
 lang='en';
 const afterChange=api.renderExercises();
 assert.match(afterChange,/exercise-grid/);assert.doesNotMatch(afterChange,/class="ex-counts"/);
 console.log('PASS speech callback: stale recognition cannot score a later question');
 console.log('PASS exercise language switch: mode and scores reset for the new language');
}
console.log('ALL V16.9 FUNCTIONAL REGRESSIONS PASSED');
