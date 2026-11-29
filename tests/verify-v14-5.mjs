import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const levels=['A1','A2','B1','B2','C1','C2'];
let words=0,flags=0;
for(const level of levels){
 const list=JSON.parse(readFileSync(path.join(root,'data/german',level+'.json'),'utf8'));
 const plan=JSON.parse(readFileSync(path.join(root,'data/german','lessons-'+level+'.json'),'utf8'));
 assert.equal(plan.length,20);
 assert.equal(new Set(list.map(w=>w.id)).size,list.length,'duplicate word IDs');
 const ids=new Set(list.map(w=>w.id));
 const inLessons=new Set();
 for(const lesson of plan){assert.equal(lesson.wordIds.length,15);for(const id of lesson.wordIds){assert(ids.has(id));assert(!inLessons.has(id),'lesson word repeated');inLessons.add(id)}}
 words+=list.length;flags+=list.filter(w=>w.qaFlags?.length).length;
}
assert.equal(words,6938);
assert.equal(flags,JSON.parse(readFileSync(path.join(root,'data/german/qa-summary-v14-6.json'),'utf8')).flagged_words);
const sw=readFileSync(path.join(root,'sw.js'),'utf8');
const core=JSON.parse(sw.match(/const CORE=(\[.*?\]);/s)[1]);
for(const item of core){assert(existsSync(path.join(root,item)),'missing PWA core asset '+item)}
const html=readFileSync(path.join(root,'index.html'),'utf8');
for(const file of [...html.matchAll(/href="(css\/[^\"]+\.css)"/g)].map(m=>m[1]))assert(core.includes('./'+file),'CSS omitted from offline pre-cache: '+file);
const jsDirs=['core','pages','data'];
for(const dir of jsDirs){for(const file of readdirSync(path.join(root,'js',dir)).filter(f=>f.endsWith('.js')))assert(core.includes('./js/'+dir+'/'+file),'JS omitted from PWA core: '+dir+'/'+file)}
const diag=readFileSync(path.join(root,'js/core/device-diagnostics.js'),'utf8');
assert(!diag.includes('session.access_token'),'diagnostic may leak token');
assert(diag.includes('runDeviceChecks'));
console.log(`PASS word IDs/lesson coverage: ${words} lexicon entries and ${flags} QA warnings`);
console.log(`PASS PWA pre-cache: ${core.length} existing files; all client modules and styles included`);
console.log('PASS diagnostics exports and basic token redaction source check');
