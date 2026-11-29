import {logStudyEvent} from '../core/supabase.js';
import {h,icon,heading,card,studyLang,read,save,say,normalize,languageCodes,motionClass} from './study-shared.js';
import {speechWords} from './study-content.js';
import {compareRecognizedWords} from '../core/assessment-contract-v15-1.js';
const base={index:0,attempts:0,best:0,last:''};
const get=()=>read('speaking',base);
let recognition=null;
function workspace(){const s=get(),words=speechWords[studyLang()]||speechWords.de;
 const term=words[s.index%words.length];
 return `${heading('საუბრის სტუდია','ამოცნობილი ტექსტის პრაქტიკა და დიალოგები','mic','A1 · '+studyLang().toUpperCase())}
 ${card(`<div class="study-card-title"><h3>წარმოთქვი ${h(studyLang()==='de'?'გერმანულად':'არჩეულ ენაზე')}</h3><span>${String(s.index+1).padStart(2,'0')} / ${words.length}</span></div>
 <div class="speak-stage"><h2>${h(term)}</h2><p>მოუსმინე და შემდეგ წარმოთქვი</p><div class="speak-rings"><button class="speak-round" type="button" data-action="study-speak-record" aria-label="მიკროფონით წარმოთქმა">${icon('mic')}</button></div><small class="study-speak-status" role="status">შეეხე მიკროფონს</small></div>
 <button class="study-primary speak-record" data-action="study-speak-record">ჩაწერის დაწყება <span aria-hidden="true">●</span></button>
 <div class="speak-tools"><button data-action="study-speak-example">🔊 მაგალითის მოსმენა</button><button data-action="study-speak-next">შემდეგი ფრაზა ›</button></div>`, 'speak-main')}
 ${card(`<div class="study-card-title"><h3>ამოცნობილი ტექსტის შედარება</h3><span class="study-score">${s.attempts?s.best+'%':'ჯერ არ არის'}</span></div><p class="study-speech-result">${s.last?h(s.last):'სცადე და შეადარე ამოცნობილი ტექსტი ნიმუშს.'}</p><div class="study-meter green"><i style="width:${s.best}%"></i></div><small>პროცენტი მხოლოდ ტექსტის სიტყვების დამთხვევას აღწერს. ეს არ არის გამოთქმის ან ფონემური სიზუსტის ქულა.</small>`,'speak-result')}
 <div class="lm-v153-speech-panel"><label for="lm-v153-speech-text">ალტერნატივა: ჩაწერე, რა ამოიცნო ბრაუზერმა, ან საკუთარი ტექსტი (აუდიოს გარეშე)</label>
 <textarea id="lm-v153-speech-text" lang="de" rows="2" maxlength="1200" placeholder="${h(term)}"></textarea>
 <button type="button" data-action="study-speak-compare-text">ტექსტის შედარება</button>
 <div class="lm-v153-speech-diff" role="status" aria-live="polite"></div></div>
 <h3 class="study-section-title">საუბრის სხვა რეჟიმები</h3><div class="study-tiles"><button data-action="study-speak-next" class="study-tile violet">${icon('mic')}<span><b>დიალოგი</b><small>გაიმეორე შემდეგი ფრაზა</small></span>›</button><button data-action="study-speak-example" class="study-tile yellow">${icon('headphones')}<span><b>სიტუაციები</b><small>მოისმინე მაგალითი</small></span>›</button></div>
 <p class="study-note">მეტყველების ამოცნობა დამოკიდებულია ბრაუზერზე და შეიძლება ბრაუზერის პროვაიდერის სერვისის გამოყენებას მოითხოვდეს. აუდიო LinguaOS/Supabase-ში არ იგზავნება; ამოცნობილი ტექსტი ამ ბრაუზერის სესიის განმავლობაში ინახება.</p>`;
}
export function renderSpeaking(){return `<div class="study-pane study-speaking ${motionClass()}">${workspace()}</div>`}
export function speakingAction(action,d,root){const pane=root.querySelector('.study-speaking');if(!pane)return false;
 const s=get(),words=speechWords[studyLang()]||speechWords.de,term=words[s.index%words.length];
 if(action==='study-speak-example'){const worked=say(term,{rate:.82});pane.querySelector('.study-speak-status').textContent=worked?'მაგალითი იკითხება':'სინთეზი ბრაუზერში არ მუშაობს';return true;}
 if(action==='study-speak-next'){
  if(recognition){try{recognition.abort()}catch{}recognition=null;}
  s.index=(s.index+1)%words.length;s.last='';save('speaking',s);pane.innerHTML=workspace();return true;
 }
 if(action==='study-speak-compare-text'){
  const value=pane.querySelector('#lm-v153-speech-text')?.value||'';
  const result=compareRecognizedWords(term,value);
  const out=pane.querySelector('.lm-v153-speech-diff');
  if(out)out.innerHTML=`<strong>${result.textMatchPercent}% — ტექსტის თანხვედრა</strong>
   <p>ამოცნობილი: ${result.matched}/${result.referenceWords}; განსხვავებული: ${result.substituted}; გამოტოვებული: ${result.missing}</p>
   <div class="lm-v153-word-alignment">${result.steps.slice(0,30).map(t=>`<span class="kind-${t.kind}">${h(t.expected||'∅')}${t.kind==='different'?` → ${h(t.heard)}`:''}</span>`).join('')}</div><small>${h(result.disclaimer)}</small>`;
  return true;
 }
 if(action!=='study-speak-record')return false;
 if(recognition){try{recognition.stop()}catch{}return true;}
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 const status=pane.querySelector('.study-speak-status');
 if(!API){status.textContent='ხმის ამოცნობა ამ ბრაუზერში მიუწვდომელია';return true;}
 try{
  const rec=new API();recognition=rec;rec.lang=languageCodes[studyLang()]||'de-DE';rec.interimResults=false;rec.continuous=false;
  rec.onstart=()=>{pane.classList.add('is-recording');status.textContent='მოგისმენ — წარმოთქვი ფრაზა';};
  rec.onresult=e=>{const spoken=e.results?.[0]?.[0]?.transcript||'';const report=compareRecognizedWords(term,spoken);const pct=report.textMatchPercent;
   const next=get();next.attempts++;next.best=pct;next.last=`ამოცნობილია: ${spoken} · ტექსტის დამთხვევა ${pct}%`;
   save('speaking',next);
   logStudyEvent('exercise_completed',studyLang(),pct,{mode:'speaking',source:'browser-recognition'}).catch(console.warn);
   const result=pane.querySelector('.speak-result');if(result){result.querySelector('.study-score').textContent=pct+'%';result.querySelector('.study-speech-result').textContent=next.last;result.querySelector('.study-meter i').style.width=pct+'%';}
   const fallback=pane.querySelector('#lm-v153-speech-text');if(fallback)fallback.value=spoken;
   const diff=pane.querySelector('.lm-v153-speech-diff');if(diff)diff.textContent=`ამოცნობილი ${report.matched}/${report.referenceWords} · განსხვავებული ${report.substituted} · გამოტოვებული ${report.missing}. ${report.disclaimer}`;
   status.textContent='ამოცნობა დასრულდა';};
  rec.onerror=e=>{status.textContent='მიკროფონი ვერ ჩაირთო: '+e.error;};
  rec.onend=()=>{recognition=null;pane.classList.remove('is-recording');};
  rec.start();return true;
 }catch{recognition=null;status.textContent='მიკროფონის ნებართვა ან მოწყობილობა მიუწვდომელია';return true;}
}
