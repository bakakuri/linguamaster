import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const waiting=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
let uid='owner-a',selected='de';let calls=[];
const progressRequests=[];
const dep={
 './supabase.js':{
  initializeSupabase:async()=>{},remoteUser:()=>({id:uid,email:`${uid}@example.invalid`}),remoteProfile:()=>({target_language:selected}),
  registerSupabase:async()=>{},loginSupabase:async()=>{},logoutSupabase:async()=>{},saveProfile:async()=>{},
  fetchLessonProgress:async()=>{const task=waiting();progressRequests.push(task);return task.promise},
  completeLessonRemote:async()=>{}
 },
 './progress-sync.js':{syncProgress:async()=>{},clearProgressSnapshot:()=>{}},
 '../data/curriculum-totals.js':{lessonCount:()=>143},
 './admin-api-v171.js':{loadAdminRole:async()=>{},resetAdmin:()=>{}},
 './learning-mistakes.js':{restoreLearningMistakes:async()=>{},clearLearningMistakes:()=>{}}
};
const ctx=vm.createContext({console,Map,Set,Promise,Math});
const modules={};for(const [name,values] of Object.entries(dep)){
 modules[name]=new vm.SyntheticModule(Object.keys(values),function(){for(const [k,v] of Object.entries(values))this.setExport(k,v)},{context:ctx});
}
const src=await fs.readFile(new URL('../js/core/store.js',import.meta.url),'utf8');
const mod=new vm.SourceTextModule(src,{context:ctx});await mod.link(async path=>modules[path]);await mod.evaluate();
const api=mod.namespace;
const stale=api.reloadProgress();await Promise.resolve();assert.equal(progressRequests.length,1);
uid='owner-b';progressRequests[0].resolve([{level:'A1',lesson_id:'5',progress_percent:100}]);await stale;
assert.equal(api.completedLesson('5','A1'),false,'Old account progress leaked');
const fresh=api.reloadProgress();await Promise.resolve();progressRequests[1].resolve([{level:'A1',lesson_id:'9',progress_percent:100}]);await fresh;
assert.equal(api.completedLesson('9','A1'),true);assert.equal(api.completedLesson('5','A1'),false);
console.log('PASS late response from account A cannot mutate account B state');
const langs=api.reloadProgress();await Promise.resolve();api.setLanguage('en');progressRequests[2].resolve([{level:'A1',lesson_id:'12',progress_percent:100}]);await langs;
assert.equal(api.completedLesson('12','A1'),false);
console.log('PASS late language response cannot mutate selected language progress');
const rest=await fs.readFile(new URL('../js/core/supabase.js',import.meta.url),'utf8');
for(const word of ['Account changed before REST request','Account changed during REST request','Account changed after REST retry','Account changed during word progress fetch','Account changed during lesson progress fetch','Account changed during attempt history fetch'])assert(rest.includes(word));
console.log('PASS protected REST replay and account-scoped read guards present');
