import {logStudyEvent} from '../core/supabase.js';
import {h,icon,heading,card,studyLang,read,save,say,languageCodes,motionClass,currentUser} from './study-shared.js';
import {compareRecognizedWords} from '../core/assessment-contract-v15-1.js';
import {practiceDeck,practiceLevel} from '../data/practice-deck-v17.js';
const base={index:0,attempts:0,best:0,last:'',mode:'word',matched:0};
const section=()=>`speaking-v17-${practiceLevel(studyLang())}`;
const get=()=>read(section(),base);
let recognition=null;
const abortRecognition=()=>{if(recognition){try{recognition.abort()}catch{}recognition=null;}};
const prompts=()=>practiceDeck(studyLang(),'speaking');
const safeIndex=(s,deck)=>((Number(s.index)||0)%deck.length+deck.length)%deck.length;
const target=(s,entry)=>s.mode==='sentence'&&entry.sentence?.trim()?entry.sentence:entry.text;
function workspace(){
 const s=get(),deck=prompts(),idx=safeIndex(s,deck),p=deck[idx],term=target(s,p);
 return `${heading('საუბრის სტუდია','რეალური ლექსიკა, ხმის ამოცნობა და ტექსტის შედარება','mic',practiceLevel(studyLang())+' · '+studyLang().toUpperCase())}
 ${card(`<div class="study-card-title"><h3>წარმოთქვი და შეადარე ნიმუშს</h3><span>${idx+1} / ${deck.length}</span></div>
 <div class="v170-speech-modes" role="group" aria-label="გამოთქმის სავარჯიშო"><button type="button" data-action="study-speak-mode" data-mode="word" class="${s.mode==='word'?'chosen':''}">ერთი სიტყვა</button><button type="button" data-action="study-speak-mode" data-mode="sentence" class="${s.mode==='sentence'?'chosen':''}">სრული წინადადება</button></div>
 <div class="speak-stage"><h2 lang="${studyLang()}">${h(term)}</h2><p>${h(s.mode==='sentence'?p.sentenceKa||'მოისმინე წინადადება':p.translation)}</p>
 <small>${s.mode==='word'&&p.phonetic?h(p.phonetic):'გაიმეორე მოსმენილი ნიმუში'}</small>
 <div class="speak-rings"><button class="speak-round" type="button" data-action="study-speak-record" aria-label="მეტყველების ამოცნობა">${icon('mic')}</button></div><small class="study-speak-status" role="status" aria-live="polite">შეეხე მიკროფონს მხოლოდ როცა მზად ხარ</small></div>
 <button class="study-primary speak-record" type="button" data-action="study-speak-record">🎙️ ამოცნობის დაწყება / შეჩერება</button>
 <div class="speak-tools"><button type="button" data-action="study-speak-example">🔊 მოსმენა</button><button type="button" data-action="study-speak-slow">🐢 ნელა 0.75×</button><button type="button" data-action="study-speak-next">შემდეგი ›</button></div>`,'speak-main')}
 ${card(`<div class="study-card-title"><h3>ტექსტური თანხვედრა</h3><span class="study-score">${s.attempts?s.best+'%':'ჯერ არა'}</span></div><p class="study-speech-result">${h(s.last||'მეტყველების ამოცნობის შემდეგ აქ გამოჩნდება შედარება.')}</p><div class="study-meter green"><i style="width:${s.best||0}%"></i></div><small>ეს არის მხოლოდ სიტყვების ტექსტური თანხვედრა; არ ზომავს აქცენტს, ფონემებს, ტემბრს ან გამოთქმის ხარისხს.</small>`,'speak-result')}
 <div class="lm-v153-speech-panel"><label for="lm-v153-speech-text">✍️ ალტერნატივა: ჩაწერე შენ მიერ წარმოთქმული ან ამოცნობილი ტექსტი</label><textarea id="lm-v153-speech-text" lang="${studyLang()}" rows="2" maxlength="1200" placeholder="${h(term)}"></textarea>
 <button type="button" data-action="study-speak-compare-text">შეადარე ტექსტს</button><div class="lm-v153-speech-diff" role="status" aria-live="polite"></div></div>
 <p class="study-note">მიკროფონი მხოლოდ ღილაკით ირთვება. ბრაუზერმა შესაძლოა აუდიო თავის ამოცნობის სერვისს გაუგზავნოს; LinguaOS აუდიოს არ ინახავს და საკუთარ Supabase-ში არ გზავნის. შედეგი არ არის პროფესიული გამოთქმის შეფასება.</p>`;
}
export function renderSpeaking(){return `<div class="study-pane study-speaking ${motionClass()}">${workspace()}</div>`}
function displayReport(pane,report,spoken,record=true){
 const result=pane.querySelector('.speak-result');
 if(result){result.querySelector('.study-score').textContent=report.textMatchPercent+'%';
  result.querySelector('.study-speech-result').textContent='ამოცნობილია: '+spoken;
  result.querySelector('.study-meter i').style.width=report.textMatchPercent+'%';}
 const diff=pane.querySelector('.lm-v153-speech-diff');
 if(diff)diff.innerHTML=`<strong>${report.textMatchPercent}% — ტექსტური თანხვედრა</strong><p>დაემთხვა: ${report.matched}/${report.referenceWords}; სხვაობა: ${report.substituted}; გამოტოვებული: ${report.missing}</p>
 <div class="lm-v153-word-alignment">${report.steps.slice(0,30).map(t=>`<span class="kind-${t.kind}">${h(t.expected||'∅')}${t.kind==='different'?` → ${h(t.heard)}`:''}</span>`).join('')}</div><small>${h(report.disclaimer)}</small>`;
 if(record){const s=get();s.attempts++;s.best=report.textMatchPercent;s.last='ამოცნობილია: '+spoken;save(section(),s);}
}
export function speakingAction(action,d,root){
 const pane=root.querySelector('.study-speaking');if(!pane)return false;
 const s=get(),deck=prompts(),idx=safeIndex(s,deck),p=deck[idx],term=target(s,p);
 if(action==='study-speak-example'||action==='study-speak-slow'){
  const worked=say(term,{rate:action==='study-speak-slow'?.75:.9});
  pane.querySelector('.study-speak-status').textContent=worked?'გამოთქმის ნიმუში იკითხება':'TTS ამ ბრაუზერში მიუწვდომელია';return true;
 }
 if(action==='study-speak-next'||action==='study-speak-mode'){
  abortRecognition();
  if(action==='study-speak-next')s.index=(idx+1)%deck.length;
  else if(['word','sentence'].includes(d.mode))s.mode=d.mode;
  s.last='';s.best=0;save(section(),s);pane.innerHTML=workspace();return true;
 }
 if(action==='study-speak-compare-text'){
  const value=pane.querySelector('#lm-v153-speech-text')?.value||'';
  if(!value.trim()){pane.querySelector('.lm-v153-speech-diff').textContent='ჯერ ჩაწერე ტექსტი';return true;}
  displayReport(pane,compareRecognizedWords(term,value),value,false);return true;
 }
 if(action!=='study-speak-record')return false;
 if(recognition){try{recognition.stop()}catch{}return true;}
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 const status=pane.querySelector('.study-speak-status');
 if(!API){status.textContent='მეტყველების ამოცნობა ამ ბრაუზერში არ მუშაობს. გამოიყენე ტექსტის შედარება.';return true;}
 try{
  const rec=new API();recognition=rec;rec.lang=languageCodes[studyLang()]||'de-DE';rec.interimResults=false;rec.continuous=false;rec.maxAlternatives=1;
  const owner=currentUser()?.id||'guest',language=studyLang(),level=practiceLevel(language),reference=term,originalMode=s.mode;
  const active=()=>recognition===rec&&pane.isConnected!==false&&(currentUser()?.id||'guest')===owner&&studyLang()===language&&practiceLevel(language)===level&&get().index===idx&&get().mode===originalMode;
  rec.onstart=()=>{if(active()){pane.classList.add('is-recording');status.textContent='მოგისმენ — ახლა წარმოთქვი ფრაზა';}};
  rec.onresult=e=>{
   if(!active())return;
   const spoken=e.results?.[0]?.[0]?.transcript||'';
   if(!spoken.trim())return;
   const report=compareRecognizedWords(reference,spoken);
   displayReport(pane,report,spoken);
   const fallback=pane.querySelector('#lm-v153-speech-text');if(fallback)fallback.value=spoken;
   status.textContent='ამოცნობა დასრულდა · ტექსტური დამთხვევა '+report.textMatchPercent+'%';
   logStudyEvent('exercise_completed',language,report.textMatchPercent,{mode:'speaking',source:'browser-recognition',level,word_id:p.id,pronunciation_evaluated:false}).catch(()=>{});
  };
  rec.onerror=e=>{if(active())status.textContent='ამოცნობა ვერ მოხერხდა: '+String(e.error||'unknown');};
  rec.onend=()=>{if(recognition===rec)recognition=null;pane.classList.remove('is-recording');};
  rec.start();return true;
 }catch{recognition=null;status.textContent='მიკროფონი მიუწვდომელია ან ნებართვა არ არის';return true;}
}
