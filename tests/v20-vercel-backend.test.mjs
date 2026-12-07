import assert from 'node:assert/strict';
import handler from '../api/learning.js';
import health from '../api/health.js';
const original = globalThis.fetch;
const auth = 'Bearer header.payload.signature';
const headers = { authorization: auth, 'content-type': 'application/json' };
const valid = { operation: 'lm_progress_summary', params: { p_language: 'de', p_tz: 'Europe/Berlin' } };
async function call(fn, req) {
  const result = { headers: {} };
  const res = {
    setHeader(k,v){ result.headers[k.toLowerCase()] = v; },
    status(n){ result.status = n; return this; },
    json(data){ result.data = data; return this; }
  };
  await fn(req, res);
  return result;
}
const post = (body=valid, h=headers) => call(handler,{method:'POST',headers:h,body});
try {
  let calls = [];
  globalThis.fetch = async (url, opts) => {
    calls.push({url,opts});
    return Response.json(url.endsWith('/auth/v1/user') ? {id:'test-user',role:'authenticated'} : {learned:3});
  };
  assert.equal((await call(health,{method:'GET',headers:{}})).status,200);
  assert.equal((await call(handler,{method:'GET',headers:{}})).status,405);
  assert.equal((await post(valid,{})).status,401);
  assert.equal((await post({...valid,operation:'anything_else'})).status,400);
  assert.equal((await post({...valid,params:{p_language:'de',user_id:'other'}})).status,400);
  assert.equal((await post({...valid,params:{p_language:'invalid'}})).status,400);
  assert.equal((await post({...valid,params:{p_language:'de',p_tz:'Not/AZone'}})).status,400);
  assert.equal(calls.length,0);
  const good = await post();
  assert.equal(good.status,200);
  assert.deepEqual(good.data,{learned:3});
  assert.match(good.headers['cache-control'],/no-store/);
  assert.equal(calls.length,2);
  assert.ok(calls[1].url.endsWith('/rest/v1/rpc/lm_progress_summary'));
  assert.equal(calls[1].opts.headers.Authorization,auth);
  assert.deepEqual(JSON.parse(calls[1].opts.body),valid.params);
  globalThis.fetch = async () => Response.json({}, {status:401});
  assert.equal((await post()).status,401);
  globalThis.fetch = async () => { throw new Error('network'); };
  assert.equal((await post()).status,503);
  console.log('V20 Vercel API contract: PASS');
} finally { globalThis.fetch = original; }
