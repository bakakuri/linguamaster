import {escapeHTML as h} from '../core/data.js';
import {currentUser} from '../core/store.js';
import {examForLevel,gradeMockExam,EXAM_MODULES} from '../core/mock-exam-v187.js';
import {saveLearning,readLearning} from '../core/offline-learning-v180.js';
const names={reading:'📖 კითხვა',listening:'🎧 მოსმენა',writing:'✍️ წერა',speaking:'🎙️ საუბარი'};
let session={owner:'',level:'',exam:null,answers:{},index:0,finished:false};
const empty=(owner,level)=>{session={owner,level,exam:examForLevel(level),answers:{},index:0,finished:false}};
export async function restoreMockExam(owner,level){if(!owner)return;
 if(session.owner!==owner||session.level!==level)empty(owner,level);
 const saved=await readLearning(owner,'de',`exam-${level}`).catch(()=>null);
 if(session.owner!==owner||session.level!==level)return;
 if(saved?.version==='18.7'&&saved.owner===owner&&saved.level===level&&saved.answers&&typeof saved.answers==='object'){
  session.answers=saved.answers;session.index=Math.min(session.exam.tasks.length,Math.max(0,Number(saved.index)||0));session.finished=!!saved.finished;
 }
}
const status=()=>session.finished?gradeMockExam(session.exam,session.answers):null;
export function mockExamMarkup(owner,level){if(!owner)return '<section class="coach-panel">შედით ანგარიშში.</section>';
 if(session.owner!==owner||session.level!==level)empty(owner,level);
 const task=session.exam.tasks[session.index],result=status();
 return `<section class="coach-panel mock-exam" aria-label="A1–C2 საცდელი გამოცდა"><h3>📝 ${h(level)} — ოთხკომპონენტიანი გამოცდა</h3>
 <p>${h(session.exam.disclaimer)} · ${session.index+1}/${session.exam.tasks.length} დავალება</p>
 ${result?`<p><strong>სწორი ${result.autoCorrect}/${result.autoTotal}</strong> ავტომატურად შესაფასებელ დავალებაში. წერასა და საუბარს შემფასებელი სჭირდება.</p>
 <button type="button" data-action="coach-mock-restart">ახალი ცდა</button>`:
 `<p><strong>${h(names[task.kind])}</strong></p>
 ${['reading','listening'].includes(task.kind)?`
 ${task.kind==='listening'?'<button type="button" data-action="coach-mock-hear">🔊 მოუსმინე გერმანულ ტექსტს</button><p>ტექსტი დამალულია მოსმენამდე/პასუხამდე. ბრაუზერის TTS გამოიყენება და არა ოფიციალური ჩანაწერი.</p>':`<blockquote lang="de">${h(task.passage)}</blockquote>`}
 <p>${h(task.question)}</p><div class="coach-options">${task.options.map((o,i)=>`<button type="button" data-action="coach-mock-pick" data-choice="${i}" ${session.answers[task.id]===i?'aria-pressed="true"':''}>${h(o)}</button>`).join('')}</div>`:
 `<p lang="de">${h(task.prompt)}</p><p>${h(task.instruction)}</p><textarea id="mock-free-response" maxlength="5000" rows="5" placeholder="ჩაწერე საკუთარი პასუხი ან საუბრის მოკლე მონახაზი">${h(session.answers[task.id]||'')}</textarea><p class="coach-caution">ეს პასუხი მხოლოდ თვითპრაქტიკისთვის ინახება. მიკროფონი და ფონემური შეფასება ამ მოდულში არ არის ჩართული.</p>`}
 <div class="coach-actions"><button type="button" data-action="coach-mock-back" ${session.index===0?'disabled':''}>← უკან</button><button type="button" data-action="coach-mock-next">${session.index===session.exam.tasks.length-1?'შედეგი':'შემდეგი →'}</button></div>`}
 </section>`;
}
const persist=()=>saveLearning(session.owner,'de',`exam-${session.level}`,{version:'18.7',owner:session.owner,level:session.level,answers:session.answers,index:session.index,finished:session.finished}).catch(()=>{});
export async function mockExamAction(action,d,root,owner,level){if(!action.startsWith('coach-mock-'))return false;
 if(!owner||session.owner!==owner||session.level!==level)return true;
 const task=session.exam.tasks[session.index];
 if(action==='coach-mock-hear'){
  if(task?.kind==='listening'&&'speechSynthesis' in window){speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(task.passage);utter.lang='de-DE';utter.rate=.86;speechSynthesis.speak(utter)}return true;
 }
 if(action==='coach-mock-pick'){
  const choice=Number(d.choice);if(task&&['reading','listening'].includes(task.kind)&&Number.isInteger(choice)&&choice>=0&&choice<task.options.length)session.answers[task.id]=choice;
 }else if(action==='coach-mock-back')session.index=Math.max(0,session.index-1);
 else if(action==='coach-mock-next'){
  if(['writing','speaking'].includes(task?.kind))session.answers[task.id]=(root.querySelector('#mock-free-response')?.value||'').slice(0,5000);
  if(session.index>=session.exam.tasks.length-1)session.finished=true;
  else session.index++;
 }else if(action==='coach-mock-restart')empty(owner,level);
 await persist();return true;
}
