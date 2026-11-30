import {renderLessonPlayer} from './lesson-player.js';
import {renderLearningCoach} from './learning-coach-v182.js';
import {renderListening} from './study-listening.js';
import {renderSpeaking} from './study-speaking.js';
import {renderQuizCenter} from './study-quiz.js';
import {renderGrammarCenter} from './study-grammar.js';
import {renderGrammarLibrary} from './grammar-library.js';
import {renderSettingsCenter} from './study-settings.js';
import {renderExercises} from './exercises.js';
import {renderDictionary} from './dictionary.js';
import {renderProfile} from './profile.js';
import {renderChat} from './chat.js';
import {renderAchievements} from './achievements.js';
import {renderProgress} from './progress.js';
import {renderAdmin} from './admin-v171.js';
import {renderStudioLearning} from './studio-learning-v188.js';
import {renderSupport} from './support-v188.js';
import {internalBanner} from './internal-banner.js';
import {renderLessons} from './lessons.js';
import {features,languages,img,escapeHTML} from '../core/data.js';
import {selectedLanguage,progress} from '../core/store.js';
import {progressSnapshot,progressStreak,localDay} from '../core/progress-sync.js';
import {remoteProfile} from '../core/supabase.js';
const lang=()=>languages.find(x=>x.code===selectedLanguage())||languages[0];
export function renderModule(id,flip=false,quizAnswer='',opts={}){
 if(id==='lessons')return renderLessons(opts);
 if(id==='coach')return renderLearningCoach();
 if(id==='lesson-detail')return renderLessonPlayer(opts);
 if(id==='words')return renderDictionary();
 if(id==='profile')return renderProfile();
 if(id==='chat')return renderChat();
 if(id==='grammar'&&selectedLanguage()==='de')return renderGrammarLibrary();
 if(id==='games')return `<div class="internal-page exercise-page">${internalBanner('games',opts)}${renderExercises()}</div>`;
 if(id==='trophy')return `<div class="internal-page achievements-page">${internalBanner('trophy',opts)}${renderAchievements()}</div>`;
 if(id==='progress')return `<div class="internal-page progress-page">${internalBanner('progress',opts)}${renderProgress()}</div>`;
 if(id==='admin')return renderAdmin();
 if(id==='studio-course')return renderStudioLearning();
 if(id==='support')return renderSupport();
 const newPages={listen:renderListening,speak:renderSpeaking,quiz:renderQuizCenter,grammar:renderGrammarCenter,settings:renderSettingsCenter};
 if(newPages[id])return `<div class="internal-page study-shell">${internalBanner(id,opts)}${newPages[id]()}${id==='settings'?'<div class="v188-panel"><button class="gold-button" type="button" data-section="support">💬 მხარდაჭერასთან დაკავშირება</button></div>':''}</div>`;
 const f=features.find(x=>x.id===id)||features[0],l=lang();
 let content='';
 if(id==='lessons')content=`<p class="muted">${l.label} • A1 → A2 → B1 → B2 → C1 → C2</p><div class="module-list">${['გაკვეთილი 1 — მისალმება და გაცნობა','გაკვეთილი 2 — მარტივი წინადადებები','გაკვეთილი 3 — ყოველდღიური სიტყვები'].map((x,i)=>`<button class="module-entry" data-action="lesson-${i+1}"><span>${i+1}</span><span><b>${x}</b><small>სადემონსტრაციო მასალა · A1</small></span></button>`).join('')}</div><div class="module-actions"><button class="gold-button" data-action="lesson-1">პირველი გაკვეთილი ➜</button></div>`;
 else if(id==='lesson-detail')content=`<h3>${l.label} • ${escapeHTML(opts.level||'A1')} · გაკვეთილი ${Number(opts.lessonNumber)||1}</h3><p>გამეორება და მისალმება</p><div class="flashcard"><div class="term">${escapeHTML(l.word)}</div><p>${l.translation}</p><small>${l.phrase} — ${l.phraseKa}</small></div><div class="module-actions"><button class="gold-button" data-action="speak-example">🔊 მოსმენა</button><button class="gold-button" data-action="complete-lesson">დასრულება ✓</button><button class="text-button" data-section="lessons">გაკვეთილებზე დაბრუნება</button></div>`;
 else if(id==='games'||id==='quiz')content=`<p>აირჩიე სწორი მნიშვნელობა:</p><h3>${l.word}</h3><div class="module-list">${['ნახვამდის','გამარჯობა','მადლობა'].map((v,i)=>`<button class="quiz-option ${quizAnswer===v?(i===1?'correct':'wrong'):''}" data-answer="${v}">${v}</button>`).join('')}</div><p class="muted quiz-feedback" id="quiz-feedback" aria-live="polite">${quizAnswer?quizAnswer==='გამარჯობა'?'სწორია! 🎉':'სცადე კიდევ ერთხელ.':''}</p>`;
 else if(id==='listen')content=`<h3>${l.phrase}</h3><p>${l.phraseKa}</p><div class="module-actions"><button class="gold-button" data-action="speak-example">🔊 მოისმინე გამოთქმა</button></div><p class="small-note">აუდიოსთვის გამოიყენება ბრაუზერის მეტყველების სინთეზი, თუ ხელმისაწვდომია.</p>`;
 else if(id==='speak')content=`<h3>წარმოთქვი: ${l.word}</h3><p>${l.translation}</p><div class="module-actions"><button class="gold-button" data-action="record">🎙 ჩაწერის დაწყება</button><button class="text-button" data-action="speak-word">🔊 მაგალითი</button></div><p class="small-note">ხმის ამოცნობა მუშაობს მხოლოდ იმ ბრაუზერებში, რომლებიც Web Speech API-ს მხარს უჭერენ.</p>`;
 else if(id==='grammar')content=`<h3>A1 • მარტივი წინადადებები</h3><p>${l.grammar}</p><div class="module-list"><div class="module-entry"><span>A1</span><b>${l.phrase} — ${l.phraseKa}</b></div></div>`;
 else if(id==='progress')content=`<h3>შენი სასწავლო პროგრესი: ${progress()}%</h3><div class="bar-track"><i style="width:${progress()}%"></i></div><p>ეს ადგილობრივი სადემონსტრაციო პროგრესია და არა რეალური კურსის სტატისტიკა.</p>`;
 else if(id==='trophy')content='<h3>🏆 პირველი ნაბიჯები</h3><p>დაასრულე დემო გაკვეთილი და გაზარდე პროგრესი.</p>';
 else if(id==='goal'){
 const remote=progressSnapshot(),today=localDay(),done=remote.days.find(x=>x.date===today)?.count||0,
  target=remoteProfile()?.daily_goal||15,pct=Math.min(100,Math.round(done/target*100));
 content=`<h3>დღიური მიზანი</h3><p>დღეს შესრულებული სასწავლო მოქმედებები: <strong>${done} / ${target}</strong></p><div class="bar-track"><i style="width:${pct}%"></i></div><p>${pct}% შესრულებულია · სწავლის სერია: ${progressStreak(remote.days)} დღე</p><div class="module-actions"><button class="gold-button" data-section="lessons">გაკვეთილები ➜</button><button class="text-button" data-section="words">სიტყვების სწავლა ➜</button></div>`;
 }
 else if(id==='settings')content='<h3>პროფილი და პარამეტრები</h3><p>მონაცემები ინახება ამ მოწყობილობაზე დემო რეჟიმში.</p><div class="module-actions"><button class="text-button" data-action="logout">ანგარიშიდან გასვლა</button></div>';
 return `<div class="internal-page">${internalBanner(id,opts)}<section class="module-panel internal-content">${content}</section></div>`;
}
