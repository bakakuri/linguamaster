#!/usr/bin/env node
// V19.1 test runner: runs every active Node test in tests/ (not tests/archive/), one process each.
// Usage: node tests/run-all.mjs [--list] [filter]
import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const dir=path.dirname(fileURLToPath(import.meta.url));
// Generators that write preview files rather than assert behaviour.
const notTests=new Set(['run-all.mjs','make-v14-8-preview.mjs']);
const args=process.argv.slice(2),list=args.includes('--list'),filter=args.find(a=>!a.startsWith('--'))||'';
const files=readdirSync(dir).filter(f=>f.endsWith('.mjs')&&!notTests.has(f)&&f.includes(filter)).sort();
if(list){console.log(files.join('\n'));process.exit(0)}

let failed=[];
const started=Date.now();
for(const file of files){
 const t=Date.now();
 const run=spawnSync(process.execPath,['--experimental-vm-modules','--no-warnings',path.join(dir,file)],
  {cwd:path.join(dir,'..'),encoding:'utf8',timeout:180000,env:{...process.env,TZ:process.env.TZ||'Asia/Tbilisi'}});
 const ok=run.status===0;
 console.log(`${ok?'PASS':'FAIL'}  ${file}  (${Date.now()-t} ms)`);
 if(!ok){failed.push(file);process.stdout.write((run.stdout||'').split('\n').slice(-15).join('\n')+'\n'+(run.stderr||'').split('\n').slice(-25).join('\n')+'\n')}
}
console.log(`\n${files.length-failed.length}/${files.length} test files passed in ${((Date.now()-started)/1000).toFixed(1)} s`);
if(failed.length){console.log('Failed: '+failed.join(', '));process.exit(1)}
