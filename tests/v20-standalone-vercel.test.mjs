import assert from 'node:assert/strict';
import {createService} from '../server/standalone.js';
const rows=new Map();
const clone=structuredClone;
const store={
 async read(k){return rows.has(k)?clone(rows.get(k)):null;},
 async write(k,v,revision){const row=rows.get(k);if((row?.revision??null)!==revision)return false;rows.set(k,{value:clone(v),revision:String(Number(row?.revision||0)+1)});return true;}
};
const invite='a'.repeat(32),accountKey='b'.repeat(32);
const run=createService(store,{invite,accountKey});
const account={action:'register',name:'Test',email:'test@example.invalid',password:'test-password-only',invite};
assert.equal((await run({...account,invite:'wrong'})).status,403);
const registered=await run(account);
assert.equal(registered.status,200);
const token=registered.data.token;
assert.ok(token);
assert.equal((await run(account)).status,409);
assert.equal((await run({action:'progress'})).status,401);
assert.equal((await run({action:'progress'},token+'x')).status,401);
const lesson={action:'completeLesson',language:'de',level:'A1',lesson:1};
assert.equal((await run(lesson,token)).status,200);
assert.equal((await run(lesson,token)).data.completed.length,1);
await Promise.all([run({...lesson,lesson:2},token),run({...lesson,lesson:3},token)]);
assert.equal((await run({action:'progress'},token)).data.completed.length,3);
assert.equal((await run({action:'reviewWord',language:'de',wordId:'word-1',learned:true},token)).data.learned,1);
assert.equal((await run({action:'reviewWord',language:'de',wordId:'../wrong',learned:true},token)).status,400);
const other=await run({...account,email:'other@example.invalid'});
assert.equal((await run({action:'progress'},other.data.token)).data.completed.length,0);
assert.equal((await run({action:'logout'},token)).status,200);
assert.equal((await run({action:'progress'},token)).status,401);
assert.equal((await run({...account,action:'login',password:'incorrect-password'})).status,401);
const login=await run({...account,action:'login'});
assert.equal(login.status,200);
assert.equal((await run({action:'progress'},login.data.token)).data.completed.length,3);
assert.ok(!JSON.stringify([...rows.values()]).includes(account.password));
assert.ok(!JSON.stringify([...rows.values()]).includes(login.data.token.split('.')[1]));
console.log('Standalone Vercel account/progress contract PASS');
