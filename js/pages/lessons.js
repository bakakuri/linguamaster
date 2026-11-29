import {img,escapeHTML,languages} from '../core/data.js';
import {renderMistakePractice} from './mistake-practice.js';
import {selectedLanguage,completedLesson,levelCompletedCount,levelUnlocked} from '../core/store.js';
import {demoLessonTitles,demoWordCount} from '../data/lesson-catalog.js';
import {hasGermanLevel,germanLesson,germanLessonCount,germanCurriculum} from '../data/german-course.js';
import {lessonCount} from '../data/curriculum-totals.js';

const levelNames={A1:'საწყისი',A2:'საშუალო',B1:'საშუალო+',B2:'მაღალი',C1:'პროფესიული',C2:'დაუფლება'};
const tool=(filename,text,subtitle,section)=>`<button class="lesson-tool" type="button" data-section="${section}">
 ${img(filename,text)}<strong>${text}</strong><small>${subtitle}</small></button>`;

export function renderLessons({level='A1'}={}){
 const current=languages.find(x=>x.code===selectedLanguage())||languages[0];
 const total=current.code==='de'?germanLessonCount(level):20;
 const completeCount=levelCompletedCount(level),p=Math.min(100,Math.round(completeCount/total*100));
 const curriculum=current.code==='de'?germanCurriculum(level):null;
 const courseModules=curriculum?.modules||[];
 const lessonTitles=current.code==='de'&&hasGermanLevel(level)?Array.from({length:total},(_,i)=>germanLesson(level,i+1)?.title||`ლექსიკური პრაქტიკა ${i+1}`):demoLessonTitles[level]||demoLessonTitles.A1;
 const cityBackdrop=`lesson-city-full-${current.code}.jpg`;
 const activeLevel=level;
 const levels=Object.entries(levelNames).map(([key,label],index)=>{
  const locked=!levelUnlocked(key);
  const active=key===activeLevel;
  return `<button type="button" class="cefr-level ${active?'is-current':''} ${locked?'is-locked':''}"
     data-level="${key}" aria-pressed="${active}" aria-label="დონე ${key} — ${label}${locked?' — დაბლოკილია':''}">
    ${active?'<span class="level-star" aria-hidden="true">★</span>':''}
    ${locked?img('lessons-status-locked.png','','level-lock'):''}
    <strong>${key}</strong><small>${label}</small>
    ${active?img('lessons-status-complete.png','','level-check'):''}
  </button>`;
 }).join('');
 const lessonStates=lessonTitles.map((title,i)=>{
  const state=completedLesson(i+1,level)?'done':(i===0||completedLesson(i,level)?'ongoing':'locked');
  const clickable=state!=='locked';
  const lessonNumber=i+1;
  const bar=state==='done'?100:0;
  const details=current.code==='de'?germanLesson(level,lessonNumber)?.curriculum:null;
  const module=courseModules.find(m=>m.fromLesson===lessonNumber);
  return `${module?`<div class="lm-v16-module-heading"><strong>📚 ${escapeHTML(module.title)}</strong><small>${module.fromLesson}–${module.toLesson} გაკვეთილი · ${escapeHTML(module.stage)}</small></div>`:''}<div class="lesson-timeline-item ${state}">
    <span class="timeline-dot" aria-hidden="true"></span>
    <button class="lesson-row ${state}" type="button" data-action="open-lesson" data-lesson="${lessonNumber}" data-locked="${clickable?'false':'true'}"
      aria-label="გაკვეთილი ${lessonNumber}: ${escapeHTML(title)}${clickable?'':' — დაბლოკილია'}">
      <span class="lesson-number">${lessonNumber}</span>
      <span class="lesson-row-copy"><strong>გაკვეთილი ${lessonNumber} – ${escapeHTML(title)}</strong>
        ${details?`<small class="lm-v16-lesson-goal">🎯 ${escapeHTML(details.focus)}</small>`:''}
        <span class="lesson-meta"><span>${img('lessons-open-book.png','','')} ლექსიკა: ${current.code==='de'?(germanLesson(level,i+1)?.wordIds?.length||15):demoWordCount(i)}</span><i></i><span>${img('listen.png','','')} აუდიო</span><i></i><span>${img('games.png','','')} ვარჯიში</span></span>
        ${state==='ongoing'?`<span class="lesson-inline-progress"><span><b style="width:${bar}%"></b></span><em>${bar}%</em></span>`:''}
      </span>
      ${img(state==='done'?'lessons-status-complete.png':state==='ongoing'?'lessons-status-play.png':'lessons-status-locked.png','', 'lesson-status')}
    </button>
  </div>`;
 }).join('');
 const syllabusRows=lessonTitles.map((title,i)=>{
  const locked=!completedLesson(i+1,level)&&i!==0&&!completedLesson(i,level);
  const module=courseModules.find(m=>m.fromLesson===i+1);
  return `${module?`<div class="lm-v16-syllabus-module">${escapeHTML(module.title)}</div>`:''}<button type="button" class="syllabus-row" data-action="open-lesson" data-lesson="${i+1}" data-locked="${locked}" aria-label="გაკვეთილი ${i+1}: ${escapeHTML(title)}${locked?' — დაბლოკილია':''}">
  <span>${i+1}</span><b>${escapeHTML(title)}</b>${locked?'🔒':'›'}</button>`;
 }).join('');
 return `<div class="lessons-page">
  <section class="lesson-banner" aria-label="გაკვეთილების გვერდი">
    ${img(cityBackdrop,`${current.label} ენის ქალაქის ილუსტრაცია`,'lesson-banner-city')}
    ${img('lesson-banner-flag-'+current.code+'.png',current.label+' დროშა','lesson-banner-corner-flag')}
    <div class="lesson-banner-glass" aria-hidden="true"></div>
    <div class="lesson-banner-copy">
      ${img('lessons-open-book.png','','lesson-heading-book')}
      <div><h1>გაკვეთილები</h1><p>კურსები ეტაპების მიხედვით</p></div>
    </div>
    ${img('lessons-mascot.png','მოსწავლე ყვითელი ყურსასმენებით და ლურჯი წიგნით','lesson-banner-girl')}
  </section>
  <section class="cefr-grid" aria-label="სასწავლო დონეები">${levels}</section>
  ${curriculum?`<section class="lm-v16-course-overview" aria-label="${level} დონის სასწავლო მიზნები">
    <div class="lm-v16-course-heading"><span>🎯 ${level} · ${escapeHTML(curriculum.label)}</span><small>${courseModules.length} მოდული</small></div>
    <p>${escapeHTML(curriculum.summary)}</p>
    <details><summary>რის გაკეთებას შევძლებ ამ დონეზე?</summary><ul>${Object.entries(curriculum.canDo).map(([skill,description])=>`<li><strong>${escapeHTML(({listening:'მოსმენა',reading:'კითხვა',interaction:'ურთიერთობა',speaking:'მეტყველება',writing:'წერა',mediation:'ინფორმაციის გადაცემა'})[skill]||skill)}:</strong> ${escapeHTML(description)}</li>`).join('')}</ul>
    <p class="lm-v16-disclaimer">ეს სილაბუსი CEFR-ის პრინციპებზეა ორიენტირებული, მაგრამ ოფიციალური აკრედიტაცია ან დონის დადასტურება არ არის.</p></details>
  </section>`:''}
  <section class="lesson-progress-card" aria-label="${level} კურსის რეალური პროგრესი">
   <div class="lesson-progress-donut" style="--percent:${p}"><span>${p}%</span></div>
   <div class="lesson-progress-copy"><strong>${activeLevel} დონის პროგრესი</strong>
      <small>დასრულებული: ${completeCount} / ${total} გაკვეთილი</small>
      <div class="lesson-progress-track"><i style="width:${p}%"></i></div>
   </div>
   <div class="lesson-trophy">${img('lessons-reward-trophy.png','','')}
     <span>${completeCount}/${total}</span></div>
  </section>
  ${current.code==='de'?renderMistakePractice(level):''}
  <section class="lesson-list" role="region" tabindex="0" aria-label="გაკვეთილების სია — ${lessonTitles.length} გაკვეთილი, დამოუკიდებელი სქროლი">${lessonStates}</section>
  <div class="lesson-actions"><button class="gold-button lesson-first-button" type="button" data-action="open-lesson" data-lesson="1" data-locked="false">
     პირველი გაკვეთილი <span aria-hidden="true">➜</span></button>
     <button class="lesson-syllabus-button" type="button" data-action="syllabus">${img('lessons-calendar.png','','')}<span>სილაბუსი</span></button>
  </div>
  <section class="lesson-tools-section"><h2><span aria-hidden="true">✦</span> სასწავლო ფუნქციები</h2>
   <div class="lesson-tools">
    ${tool('games.png','ვარჯიშები','განმტკიცება','games')}
    ${tool('listen.png','მოსმენა','აუდიო გაკვეთილები','listen')}
    ${tool('speak.png','საუბარი','გამოთქმა','speak')}
    ${tool('lessons-target.png','ქვიზები','ცოდნის შემოწმება','quiz')}
   </div>
  </section>
  <p class="lesson-data-note">${current.code==='de'?`${total} გაკვეთილი ${level} დონეზე · თითო გაკვეთილში 13–15 სიტყვა და 5 შეკითხვა. ყველა ${level} სიტყვა განაწილებულია გაკვეთილებში; პირველი 20 გაკვეთილის ID უცვლელია. CEFR კლასიფიკაცია ოფიციალურად არ არის დადასტურებული; სილაბუსის მიზნები სარედაქციოა.`:'ამ ენისთვის გაკვეთილების სრული ბაზა ჯერ არ არის დამატებული.'}</p>
  <div class="syllabus-modal" id="lessons-syllabus" hidden>
   <div class="syllabus-backdrop" data-action="close-syllabus"></div>
   <section class="syllabus-dialog" role="dialog" aria-modal="true" aria-labelledby="syllabus-title">
     <button type="button" class="syllabus-close" data-action="close-syllabus" aria-label="დახურვა">×</button>
     <h2 id="syllabus-title">${level} დონის სილაბუსი</h2>
     <p>სასწავლო მოდულები და კონკრეტული ლექსიკური ჯგუფები · თითო გაკვეთილში 13–15 სიტყვა. გაკვეთილების ნომრები და პროგრესი შენარჩუნებულია.</p>
     <div class="syllabus-rows" tabindex="0" aria-label="გაკვეთილების სრული სილაბუსი">${syllabusRows}</div>
   </section>
  </div>
 </div>`;
}
