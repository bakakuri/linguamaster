/* Render a STATIC screenshot fixture from the actual lesson HTML and CSS.
   It does not perform remote authentication or replace real app interaction. */
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
globalThis.window={addEventListener:()=>{}};
globalThis.document={addEventListener:()=>{},dispatchEvent:()=>true};
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {ensureGermanLevel}=await import('../js/data/german-course.js');
const {dashboardShell}=await import('../js/pages/dashboard.js');
const {renderLessonPlayer}=await import('../js/pages/lesson-player.js');
globalThis.fetch=async pathname=>new Response(readFileSync(path.join(root,String(pathname))),{status:200,headers:{'content-type':'application/json'}});
await ensureGermanLevel('A2');
const realHead=readFileSync(path.join(root,'index.html'),'utf8').match(/<head>[\s\S]*?<\/head>/)[0];
const shell=dashboardShell('lesson-detail');
const html=shell.replace('<div class="dashboard-content" id="dashboard-content"></div>',`<div class="dashboard-content" id="dashboard-content">${renderLessonPlayer({level:'A2',lessonNumber:1})}</div>`);
const output=`<!doctype html><html lang="ka">${realHead}<body><div id="app">${html}</div><div id="toast"></div></body></html>`;
writeFileSync(path.join(root,'docs','history','PREVIEW_V14_8_A2.html'),output);
console.log('preview generated');
