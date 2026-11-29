import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=[];async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const full=path.join(dir,e.name);if(e.isDirectory()){if(!['.git','node_modules'].includes(e.name))await walk(full)}else if(e.name.endsWith('.js')||e.name.endsWith('.json'))files.push(full)}}await walk(path.join(root,'js'));
const secretPatterns=[/sb_secret_[A-Za-z0-9_-]{12,}/,/ghp_[A-Za-z0-9]{30,}/,/sk-proj-[A-Za-z0-9_-]{20,}/,/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/];
for(const file of files){const source=await fs.readFile(file,'utf8');for(const regex of secretPatterns)assert(!regex.test(source),`${path.relative(root,file)} contains a possible secret`)}
const config=JSON.parse(await fs.readFile(path.join(root,'vercel.json'),'utf8'));
const headers=config.headers[0].headers;const csp=headers.find(x=>x.key==='Content-Security-Policy')?.value||'';
for(const token of ["default-src 'self'","object-src 'none'","script-src 'self'","frame-ancestors 'none'",'supabase.co'])assert(csp.includes(token),`CSP missing ${token}`);
assert(headers.some(x=>x.key==='X-Content-Type-Options'&&x.value==='nosniff'));
const src=await fs.readFile(path.join(root,'js/core/secure-backup-v181.js'),'utf8');assert(src.includes('AES-GCM')&&src.includes('250000'));
const db=await fs.readFile(path.join(root,'js/core/offline-learning-v180.js'),'utf8');assert(db.includes('safeKey')&&db.includes('validOwner'));
const sw=await fs.readFile(path.join(root,'sw.js'),'utf8');assert(sw.includes("if(request.method!=='GET')return"));assert(!sw.includes('fetchWordProgress'));
const srcCore=await fs.readFile(path.join(root,'js/core/supabase.js'),'utf8');
assert(!srcCore.includes('sb_secret_'));assert(srcCore.includes('SUPABASE_PUBLISHABLE_KEY'));
console.log('PASS frontend secret-pattern audit, CSP/security headers, offline isolation, encrypted backup invariants');
console.log('LIMIT: static analysis is not an authenticated penetration test, production configuration audit, or third-party security assessment.');
