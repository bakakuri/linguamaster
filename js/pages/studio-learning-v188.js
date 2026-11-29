// LinguaOS V19.0 — Published Studio lessons integrated into the canonical course timeline.
// No canonical lesson IDs or CEFR progress counters are changed.
import {escapeHTML as esc} from '../core/data.js';
import {listDocuments,getDocument,mediaList,mediaSignedUrl,studioProgress,completeStudioItem} from '../core/studio-service-v188.js';
import {gradeQuestion,normalizedAnswer} from '../core/studio-data-v188.js';
import {selectedLanguage,completedLesson} from '../core/store.js';
import {remoteUser} from '../core/supabase.js';
let openedId='',activeDoc=null,activeAccount='';
export function renderStudioLearning(){return `<section class="v188-learner"><button class="text-button" type="button" data-action="studio-return-lessons">← გაკვეთილებთან დაბრუნება</button>
 <div id="v188-learner-content" class="v188-panel" aria-live="polite">სასწავლო მასალა იტვირთება…</div></section>`;}
async function fetchLevel(level){const all=[];
 for(let offset=0;offset<1200;offset+=200){const rows=await listDocuments({published:true,level,limit:200,offset});all.push(...rows);if(rows.length<200)break;}
 return all;
}
export async function loadPublishedStudio(root=document){
 const area=root.querySelector('#v188-published-catalog');if(!area)return;
 const page=area.closest('.lessons-page'),level=page?.dataset.studioLevel||'A1',owner=remoteUser()?.id,lang=selectedLanguage();
 if(lang!=='de'){area.textContent='დამატებითი გაკვეთილები ამჟამად მხოლოდ გერმანულისთვისაა.';return;}
 try{
  const [docs,progress]=await Promise.all([fetchLevel(level),studioProgress()]);
  if(!area.isConnected||remoteUser()?.id!==owner||selectedLanguage()!==lang||page?.dataset.studioLevel!==level)return;
  const completed=new Set(progress.map(x=>x.doc_id+':'+x.version));
  const list=page?.querySelector('.lesson-list');let integrated=0;
  const coreItems=list?.querySelectorAll(':scope > .lesson-timeline-item')||[];
  const slots=new Map();const standalone=[];
  for(const doc of docs){const slot=doc.body?.slot_after;
   if(Number.isInteger(slot)&&slot>=0&&slot<=coreItems.length){if(!slots.has(slot))slots.set(slot,[]);slots.get(slot).push(doc);integrated++}
   else standalone.push(doc);
  }
  const renderItem=(d,slot)=>{const done=completed.has(d.id+':'+d.version);
   const isLocked=slot>0&&!completedLesson(slot,level);
   return `<div class="v190-course-activity" data-studio-lesson-id="${esc(d.id)}"><button type="button" data-action="studio-course-open" data-id="${esc(d.id)}" ${isLocked?'disabled aria-disabled="true"':''} aria-label="${esc(d.title)} · ${esc(d.level)}">
    <span class="v190-course-icon">${d.kind==='lesson'?'📚':'🧩'}</span><span><small>გაკვეთილის ნაწილი · ${d.kind==='lesson'?'სწავლება':'სავარჯიშო'} · ${esc(d.level)}</small><strong>${esc(d.title)}</strong></span><em>${done?'✓ გავლილია':isLocked?'🔒 წინა გაკვეთილი':'გახსნა ›'}</em>
   </button></div>`};
  for(const [slot,entries] of slots){
   const html=entries.map(d=>renderItem(d,slot)).join('');
   if(slot===0)list?.insertAdjacentHTML('afterbegin',html);
   else coreItems[slot-1]?.insertAdjacentHTML('afterend',html);
  }
  area.innerHTML=`<div class="v188-line"><h3>🎓 მთავარ კურსში დამატებული მასალა</h3><small>${integrated} აქტივობა</small></div>`+
   (standalone.length?`<p class="v188-info">მიბმის გარეშე გამოქვეყნებული მასალა</p><div class="v188-catalog-grid">${standalone.map(d=>`<button class="v188-catalog-card" type="button" data-action="studio-course-open" data-id="${esc(d.id)}"><span>${esc(d.level)} · ${d.kind==='lesson'?'გაკვეთილი':'სავარჯიშო'}</span><strong>${esc(d.title)}</strong></button>`).join('')}</div>`:'<p class="v188-info">სასწავლო აქტივობები მითითებული გაკვეთილების გვერდით ჩანს.</p>');
 }catch(e){area.textContent='დამატებითი მასალის ჩატვირთვა ვერ მოხერხდა: '+e.message}
}
const linkMedia=(asset,href)=>{
 const mime=asset.mime_type||'';if(mime.startsWith('image/'))return `<img class="v188-learner-image" src="${esc(href)}" alt="${esc(asset.alt_text||asset.filename)}" loading="lazy">`;
 if(mime.startsWith('audio/'))return `<audio controls preload="none" src="${esc(href)}"></audio>`;
 if(mime.startsWith('video/'))return `<video controls preload="none" src="${esc(href)}"></video>`;
 return '';
};
function renderQuestion(q,i){
 const title=`<h3>${i+1}. ${esc(q.prompt)}</h3>`;
 const choice=(names,multi=false)=>`<div class="v188-choices">${names.map(x=>`<label><input type="${multi?'checkbox':'radio'}" name="studio_choice_${i}" value="${esc(x)}"> ${esc(x)}</label>`).join('')}</div>`;
 let control='';
 if(q.type==='choice')control=choice(q.options||[]);
 else if(q.type==='multi')control=choice(q.options||[],true);
 else if(q.type==='boolean')control=choice(['richtig','falsch']);
 else if(q.type==='match'){
  const pairs=(q.options||[]).map(x=>x.split('::'));const rights=pairs.map(x=>x[1]);
  control=`<div class="v190-match-grid">${pairs.map(([left],j)=>`<label>${esc(left)}<select name="studio_match_${i}_${j}" data-match-left="${esc(normalizedAnswer(left))}"><option value="">აირჩიე შესაბამისობა</option>${rights.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select></label>`).join('')}</div>`;
 }else if(q.type==='dictation')control=`<button type="button" data-action="studio-course-dictate" data-index="${i}">🔊 გერმანული კარნახის მოსმენა</button><label>ჩაწერე მოსმენილი წინადადება<input type="text" name="studio_free_${i}" autocomplete="off" spellcheck="false"></label>`;
 else control=`<label>შენი პასუხი<input type="text" name="studio_free_${i}" autocomplete="off" spellcheck="false" placeholder="ჩაწერე პასუხი"></label>`;
 return `<section class="v188-exam-question" data-studio-question="${i}">${title}${control}<p class="v188-question-result" aria-live="polite"></p></section>`;
}
export async function initStudioLearning(root=document){
 const node=root.querySelector('#v188-learner-content');if(!node)return;
 const id=location.hash.match(/\/studio-course\/([0-9a-f-]{36})/i)?.[1]||openedId;
 if(!id){node.textContent='აირჩიე გაკვეთილი კურსის გვერდიდან.';return;}
 openedId=id;activeDoc=null;const account=remoteUser()?.id;
 try{
  const doc=await getDocument(id);if(!node.isConnected||remoteUser()?.id!==account)return;
  if(!doc||doc.status!=='published'){node.textContent='ეს მასალა ჯერ არ გამოქვეყნებულა.';return;}
  activeDoc=doc;activeAccount=account;
  node.innerHTML=`<div class="v188-learner-top"><span>✨ ${doc.kind==='lesson'?'გაკვეთილი':'სავარჯიშო'} · ${esc(doc.level)}</span><h2>${esc(doc.title)}</h2><p>${esc(doc.body.description||'')}</p></div><div id="v188-learning-items"></div><p id="v188-learning-result" role="status"></p>`;
  const zone=node.querySelector('#v188-learning-items');
  if(doc.kind==='lesson'){
   const assets=await mediaList();const records=new Map(assets.map(m=>[m.id,m]));
   for(const b of doc.body.blocks||[]){let snippet='';const record=records.get(b.media_id);
    if(record?.is_published){try{snippet=linkMedia(record,await mediaSignedUrl(record.path))}catch{snippet='<p>მედია დროებით მიუწვდომელია</p>'}}
    if(!zone.isConnected||remoteUser()?.id!==account)return;
    const section=document.createElement('section');section.className='v188-lesson-block';section.innerHTML=`<strong>${esc(b.title)}</strong><p>${esc(b.text)}</p>${snippet}`;zone.append(section);
   }
   zone.insertAdjacentHTML('beforeend','<button class="gold-button" type="button" data-action="studio-course-complete">✅ გაკვეთილის დასრულება</button>');
  }else{
   zone.innerHTML=(doc.body.questions||[]).map(renderQuestion).join('')+`<button type="button" class="gold-button" data-action="studio-course-grade">✅ პასუხების შემოწმება</button>`;
  }
 }catch(e){node.textContent='სასწავლო მასალის შეცდომა: '+e.message}
}
export async function completeStudioLearning(root=document,score=100){
 if(!activeDoc||remoteUser()?.id!==activeAccount)throw Error('სესია შეიცვალა');
 await completeStudioItem(activeDoc,score);
 const result=root.querySelector('#v188-learning-result');if(result)result.textContent='✓ აქტივობა შეინახა; მთავარ კურსში გავლილად გამოჩნდება.';
 return true;
}
export async function gradeStudioLearning(root=document){
 if(!activeDoc||activeDoc.kind!=='exercise'||remoteUser()?.id!==activeAccount)return false;
 const node=root.querySelector('#v188-learner-content');if(!node)return false;
 let correct=0;activeDoc.body.questions.forEach((q,i)=>{
  const container=node.querySelector(`[data-studio-question="${i}"]`);if(!container)return;
  let value;
  if(['choice','multi','boolean'].includes(q.type))value=[...container.querySelectorAll(`input[name="studio_choice_${i}"]:checked`)].map(x=>x.value);
  else if(q.type==='match'){value={};container.querySelectorAll('[data-match-left]').forEach(x=>{value[x.dataset.matchLeft]=x.value})}
  else value=container.querySelector(`[name="studio_free_${i}"]`)?.value;
  const result=gradeQuestion(q,q.type==='choice'||q.type==='boolean'?value?.[0]:value);if(result.correct)correct++;
  container.querySelector('.v188-question-result').textContent=result.correct?'✓ სწორია':`✗ სწორი პასუხი: ${result.expected}. ${result.explanation||''}`;
 });
 const score=Math.round(correct/Math.max(1,activeDoc.body.questions.length)*100);
 await completeStudioLearning(root,score);
 const result=node.querySelector('#v188-learning-result');if(result)result.textContent=`შედეგი: ${correct}/${activeDoc.body.questions.length} (${score}%). დამატებითი სასწავლო აქტივობა შენახულია; ოფიციალურ CEFR სერტიფიკატს არ ცვლის.`;
 return true;
}
export function dictateStudioQuestion(index){
 if(!activeDoc||remoteUser()?.id!==activeAccount||!('speechSynthesis'in window))return false;
 const q=activeDoc.body.questions?.[index];if(!q||q.type!=='dictation')return false;
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(q.answer);utterance.lang='de-DE';utterance.rate=.82;window.speechSynthesis.speak(utterance);return true;
}
