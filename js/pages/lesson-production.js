/* V15.0 advanced productive practice. Provides structural checks and a learner rubric;
   neither output is an automatic CEFR/proficiency/pronunciation assessment.
   Drafts stay in tab-scoped sessionStorage and are NEVER uploaded. */
import {currentUser} from '../core/store.js';
import {escapeHTML} from '../core/data.js';
import {logStudyEvent,submitWritingForReview} from '../core/supabase.js';
import {topicForLesson} from '../data/lesson-topics-v15-1.js';
import {transcriptWordOverlap,compareRecognizedWords,buildAssessmentEnvelope} from '../core/assessment-contract-v15-1.js';
const safe=value=>escapeHTML(String(value??''));
const thresholds={B2:{write:65,speak:20},C1:{write:95,speak:35},C2:{write:120,speak:50}};
const connectors=/(?:\b(?:weil|obwohl|während|dennoch|hingegen|folglich|allerdings|insofern|deshalb|somit|wobei|sodass|denn|da|zwar|jedoch|ferner|demnach|allerdings|einerseits|andererseits)\b)/gi;
const countWords=value=>String(value||'').trim().split(/\s+/).filter(Boolean).length;
const storageKey=(level,number)=>`linguaos-v150-production:${currentUser()?.id||'guest'}:de:${level}:${number}`;
function state(level,number){try{return JSON.parse(sessionStorage.getItem(storageKey(level,number))||'{}')}catch{return {}}}
function updateState(level,number,patch){const s={...state(level,number),...patch};try{sessionStorage.setItem(storageKey(level,number),JSON.stringify(s))}catch{}return s}
const suggestions=(text,level,mode)=>{
 const count=countWords(text),target=thresholds[level]?.[mode]||30;
 const sentences=(text.match(/[.!?](?:\s|$)/g)||[]).length;
 const connectorsCount=(text.match(connectors)||[]).length;
 const checks=[{ok:count>=target,message:`ტექსტის მოცულობა: ${count}/${target} სიტყვა`},
  {ok:sentences>=2,message:`დასრულებული წინადადებები: ${sentences} (მინ. 2)`},
  {ok:connectorsCount>=1,message:`დამაკავშირებელი ფორმები: ${connectorsCount} (მინ. 1)`}];
 return {count,checks,pass:checks.filter(c=>c.ok).length};
};
function checkerMarkup(text,level,mode){
 const report=suggestions(text,level,mode);
 return `<div class="lm-prod-checks" role="status"><strong>სტრუქტურის შემოწმება — ${report.pass}/3</strong>
 ${report.checks.map(c=>`<p class="${c.ok?'is-done':'is-next'}">${c.ok?'✓':'◯'} ${safe(c.message)}</p>`).join('')}
 <small>ეს მხოლოდ ტექსტის სიგრძის, პუნქტუაციისა და რამდენიმე დამაკავშირებელი ფორმის შემოწმებაა; არ აფასებს აზრის სიზუსტეს, გრამატიკას ან გამოთქმას.</small></div>`;
}
export function productionMarkup(level,number,unit){
 if(!thresholds[level]||!unit)return '';
 const s=state(level,number),title=unit.title,ex=unit.examples?.[0]?.[0]||unit.rule;
 const theme=topicForLesson(level,number);
 const readingTarget=theme?(theme.passage.match(/^[^.!?]+[.!?]/)||[theme.passage])[0]:ex;
 return `<section class="lm-lesson-block lm-lesson-production" data-prod-level="${level}" data-prod-lesson="${number}" aria-label="პროდუქტიული უნარების პრაქტიკა">
 <div class="lm-prod-title"><img src="assets/study/notepad.png" alt=""/><div><small>${level} · წერითი და ზეპირი პრაქტიკა</small><h2>✍ წერა და 🎙 საუბარი</h2></div></div>
 <p class="lm-prod-intro">გამოიყენე ამ გაკვეთილის გრამატიკა: <strong>${safe(title)}</strong>. სამუშაო ნიმუში: <span lang="de">${safe(ex)}</span></p>
 <div class="lm-prod-grid">
 <div class="lm-prod-part"><h3>✍ წერითი დავალება</h3>
 <p>${theme?safe(theme.writingPrompt):`დაწერე გერმანულად მოკლე დასაბუთებული ტექსტი თემაზე „${safe(title)}“: გამოხატე პოზიცია, მოიყვანე მაგალითი და დაასკვნი.`} სცადე გაკვეთილის გრამატიკული ფორმების გამოყენება.</p>
 <label for="lm-writing-draft">შენი ტექსტი გერმანულად</label>
 <textarea id="lm-writing-draft" class="lm-prod-text" lang="de" spellcheck="true" rows="5" maxlength="4000" placeholder="Einleitung ... Argument ... Beispiel ... Fazit ...">${safe(s.writing||'')}</textarea>
 <div class="lm-prod-buttons"><button type="button" data-action="lesson-prod-writing-check">შეამოწმე სტრუქტურა</button><button type="button" data-action="lesson-prod-writing-save">შეინახე შესრულება</button></div>
 <div class="lm-v152-server-eval">
 <p><b>🌐 ტექსტის სტრუქტურა და გრამატიკის წესები</b></p>
 <p>ტექსტი მხოლოდ თანხმობით გაიგზავნება Supabase Edge Function-ში. ტექსტი ბაზაში არ ინახება; სერვერი ამოწმებს სტრუქტურას და გავრცელებული შეცდომების შეზღუდულ სიას; ეს არ არის გრამატიკის სრული შემოწმება ან CEFR-ის შეფასება. ლიმიტი — 30 მოთხოვნა / 24 საათში.</p>
 <label class="lm-v152-consent"><input type="checkbox" id="lm-writing-server-consent" /> <span>თანახმა ვარ, ჩემი ტექსტი გადავცე Supabase-ს მხოლოდ ამ შემოწმებისთვის.</span></label>
 <button type="button" class="lm-v152-submit" data-action="lesson-prod-writing-server-check">შეამოწმე სერვერზე</button>
 <div class="lm-v152-server-output" role="status" aria-live="polite"></div></div>
 <div class="lm-prod-writing-output">${s.writingChecked?checkerMarkup(s.writing||'',level,'write'):''}</div>
 </div>
 <div class="lm-prod-part"><h3>🎙 ზეპირი დავალება</h3>
 <p>${theme?safe(theme.speakingPrompt):'ისაუბრე დაახლოებით ერთი წუთის განმავლობაში ამ თემაზე.'} ახსენი პოზიცია და მოიყვანე მაგალითი. მიკროფონის მიუწვდომლობისას ამოცნობილი ტექსტი ხელით ჩაწერე.</p>
 <label for="lm-speaking-transcript">ნათქვამის ამოცნობილი ტექსტი (ან ხელით შეყვანილი ჩანაწერი)</label>
 <textarea id="lm-speaking-transcript" class="lm-prod-text" lang="de" spellcheck="true" rows="4" maxlength="6000" placeholder="Ich möchte erläutern ...">${safe(s.speaking||'')}</textarea>
 <div class="lm-prod-buttons"><button type="button" data-action="lesson-prod-speaking-record">🎙 მიკროფონი</button><button type="button" data-action="lesson-prod-speaking-check">შეამოწმე სტრუქტურა</button><button type="button" data-action="lesson-prod-speaking-save">შეინახე შესრულება</button></div>
 <div class="lm-v151-eval-outline"><strong>🎧 საცდელი შედარება — სიტყვების თანხვედრა</strong>
 <p>წაიკითხე ეს ნიმუში ხმამაღლა: <span lang="de">${safe(readingTarget)}</span></p>
 <button type="button" data-action="lesson-prod-speaking-compare">ამოცნობილი ტექსტის შედარება</button>
 <p>შედარება მხოლოდ სიტყვებს ითვლის. <b>არ ადგენს</b> გამოთქმის, მახვილის, რიტმის ან CEFR დონის სიზუსტეს.</p></div>
 <div class="lm-prod-mic-status" role="status">მიკროფონის მხარდაჭერა და ენის ამოცნობა დამოკიდებულია ბრაუზერზე.</div>
 <div class="lm-prod-speaking-compare-output" role="status"></div>
 <div class="lm-prod-speaking-output">${s.speakingChecked?checkerMarkup(s.speaking||'',level,'speak'):''}</div>
 </div></div>
 <div class="lm-prod-rubric"><h3>შეფასების რუბრიკა — თვითშემოწმება</h3><p>მონიშნე მხოლოდ მაშინ, თუ თავად გადაამოწმე:</p>
 ${[['coherence','აზრი ლოგიკურად ვითარდება'],['accuracy','გრამატიკული ფორმები სწორად გამოვიყენე'],['clarity','ტექსტი გასაგებია და მაგალითებით მტკიცდება']].map(([key,label])=>`<label class="lm-prod-rubric-row"><input type="checkbox" data-prod-rubric="${key}" ${s.rubric?.[key]?'checked':''}/><span>${safe(label)}</span></label>`).join('')}
 <p class="lm-prod-privacy">🔒 სრული ტექსტი რჩება ამ ბრაუზერის მიმდინარე სესიაში. Supabase-ში შენახვისას იგზავნება მხოლოდ სავარჯიშოს ტიპი, დონე და სტრუქტურული მეტრიკები — არა ტექსტი ან აუდიო. ამ შედეგით CEFR სერტიფიკატი არ გაიცემა.</p></div>
 </section>`;
}
let activeRecognizer=null;
export function productionDraft(level,number,kind,value){if(!thresholds[level]||!['writing','speaking'].includes(kind))return;updateState(level,number,{[kind]:String(value).slice(0,6000),[kind+'Checked']:false,[kind+'Saved']:false});}
export function productionRubric(level,number,name,checked){if(!thresholds[level]||!['coherence','accuracy','clarity'].includes(name))return;const s=state(level,number);updateState(level,number,{rubric:{...s.rubric,[name]:!!checked}});}
export function productionAction(action,root,level,number){
 const block=root.querySelector('.lm-lesson-production');if(!block||block.dataset.prodLevel!==level||Number(block.dataset.prodLesson)!==number)return false;
 const writing=block.querySelector('#lm-writing-draft'),speaking=block.querySelector('#lm-speaking-transcript');
 if(action==='lesson-prod-writing-server-check'){
  const output=block.querySelector('.lm-v152-server-output'),button=block.querySelector('[data-action="lesson-prod-writing-server-check"]');
  const checkbox=block.querySelector('#lm-writing-server-consent');
  if(!output||!button||button.disabled)return true;
  let envelope;
  try{
   if(!checkbox?.checked)throw Error('ჯერ მონიშნე გაგზავნის თანხმობა.');
   envelope=buildAssessmentEnvelope({mode:'writing',level,lessonId:String(number),consent:true,text:writing?.value||''});
  }catch(error){output.textContent=error.message;return true}
  button.disabled=true;output.textContent='სერვერული შემოწმება მიმდინარეობს…';
  submitWritingForReview(envelope).then(result=>{
   if(!output.isConnected)return;
   output.innerHTML=`<div class="lm-v152-eval-result"><b>✓ სტრუქტურა შემოწმებულია (${Number(result.checks?.filter(x=>x.passed).length)||0}/3)</b>
   <p>${safe(result.feedback_ka||'')}</p>
   ${(result.checks||[]).map(x=>`<p>${x.passed?'✓':'○'} ${safe(x.description_ka||'')}</p>`).join('')}
   <div class="lm-v153-grammar-results lm-v154-grammar-results"><strong>გრამატიკული მინიშნებები — ${(result.grammar_matches||[]).length} საყურადღებო მონაკვეთი</strong>
   <small class="lm-v154-coverage">შემოწმდა ${Number(result.grammar_coverage?.patterns_checked)||0} კონკრეტული წესობრივი ნიმუში. ეს არ არის სრული გრამატიკული შეფასება.</small>
   ${(result.grammar_matches||[]).length?(result.grammar_matches||[]).slice(0,24).map(item=>`<div class="lm-v153-grammar-item"><span class="lm-v154-rule-tag">წესობრივი მინიშნება</span><div lang="de"><del>${safe(item.original)}</del> → <b>${safe(item.replacement||'ამოიღე')}</b></div><p>${safe(item.explanation_ka)}</p><small>შეამოწმე შესწორება მთლიანი წინადადების კონტექსტში.</small></div>`).join(''):'<p>ამ შეზღუდულ ნიმუშებში შეცდომა არ გამოვლენილა. სხვა შეცდომები შესაძლებელია.</p>'}
   </div><small>${safe(result.grammar_warning_ka||'სტრუქტურული შემოწმება არ ცვლის ენის მასწავლებელს.')}</small>
   <small>${safe(result.disclaimer||'სრული გრამატიკული სისწორე და დონე არ ფასდება.')}</small></div>`;
  }).catch(error=>{if(output.isConnected)output.textContent='შემოწმება ვერ შესრულდა: '+String(error.message||error);})
   .finally(()=>{button.disabled=false;if(checkbox)checkbox.checked=false});
  return true;
 }

 if(action==='lesson-prod-speaking-compare'){
  const topic=topicForLesson(level,number);
  const target=topic?(topic.passage.match(/^[^.!?]+[.!?]/)||[topic.passage])[0]:(block.querySelector('.lm-prod-intro span[lang=de]')?.textContent||'');
  const r=compareRecognizedWords(target,speaking?.value||'');
  const output=block.querySelector('.lm-prod-speaking-compare-output');
  if(output)output.innerHTML=`<div class="lm-v151-eval-outline"><strong>ამოცნობილი ტექსტის თანხვედრა: ${r.textMatchPercent}%</strong>
    <p>სწორად ამოცნობილი სიტყვა ${r.matched}/${r.referenceWords} · განსხვავებული ${r.substituted} · გამოტოვებული ${r.missing} · დამატებული ${r.extra}</p>
    <div class="lm-v153-word-alignment">${r.steps.slice(0,42).map(t=>`<span class="kind-${t.kind}">${safe(t.expected||'∅')}${t.kind==='different'?` → ${safe(t.heard)}`:''}${t.kind==='extra'?` + ${safe(t.heard)}`:''}</span>`).join('')}</div>
    <small>${safe(r.disclaimer)}</small></div>`;
  return true;
 }
 if(action==='lesson-prod-speaking-record'){
  const status=block.querySelector('.lm-prod-mic-status');
  if(activeRecognizer){try{activeRecognizer.stop()}catch{}return true}
  const API=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!API){status.textContent='ამ ბრაუზერში ხმის ამოცნობა არ არის ხელმისაწვდომი. გამოიყენე ტექსტის ველი.';return true}
  try{const recognition=new API();activeRecognizer=recognition;recognition.lang='de-DE';recognition.interimResults=false;recognition.continuous=false;
   recognition.onstart=()=>status.textContent='მოგისმენ — ისაუბრე გერმანულად';
   recognition.onresult=e=>{const transcript=e.results?.[0]?.[0]?.transcript||'';const merged=(speaking.value+' '+transcript).trim();speaking.value=merged;productionDraft(level,number,'speaking',merged);status.textContent='ამოცნობილი ტექსტი დაემატა. შედეგი შეამოწმე და საჭიროების შემთხვევაში შეასწორე.';};
   recognition.onerror=e=>status.textContent='ამოცნობის შეცდომა: '+String(e.error||'უცნობი');
   recognition.onend=()=>{activeRecognizer=null};recognition.start();
  }catch(e){activeRecognizer=null;status.textContent='მიკროფონი ვერ ჩაირთო: '+String(e.message||e)}
  return true;
 }
 const isWriting=action.includes('writing'),isSpeaking=action.includes('speaking');if(!isWriting&&!isSpeaking)return false;
 const kind=isWriting?'writing':'speaking',value=(isWriting?writing:speaking).value;
 const s=updateState(level,number,{[kind]:value,[kind+'Checked']:true});
 const slot=block.querySelector(isWriting?'.lm-prod-writing-output':'.lm-prod-speaking-output');
 if(slot)slot.innerHTML=checkerMarkup(value,level,kind==='writing'?'write':'speak');
 if(action.endsWith('save')){
  const report=suggestions(value,level,kind==='writing'?'write':'speak');
  const rub=Object.values(s.rubric||{}).filter(Boolean).length;
  if(!report.count){slot.insertAdjacentHTML('beforeend','<p class="lm-prod-warning">ჯერ შეავსე ტექსტის ველი.</p>');return true}
  if(s[kind+'Saved']||s[kind+'Pending']){slot.insertAdjacentHTML('beforeend','<p>ეს მცდელობა უკვე შენახულია ან შენახვის პროცესშია.</p>');return true}
  const details={mode:kind,level,lesson_id:String(number),word_count:report.count,structure_checks:report.pass,self_checks:rub,source:'self_practice'};
  updateState(level,number,{[kind+'Pending']:true});
  logStudyEvent('exercise_completed','de',null,details).then(()=>{
   updateState(level,number,{[kind+'Saved']:true,[kind+'Pending']:false});
   if(slot?.isConnected)slot.insertAdjacentHTML('beforeend','<p class="lm-prod-success">✓ შესრულების ფაქტი სინქრონიზაციის რიგში შენახულია (თვითშეფასება).</p>');
  }).catch(e=>{updateState(level,number,{[kind+'Pending']:false});if(slot?.isConnected)slot.insertAdjacentHTML('beforeend',`<p class="lm-prod-warning">ვერ შეინახა: ${safe(e.message)}</p>`)});
 }
 return true;
}
