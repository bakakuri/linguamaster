import {updateOutboxStatus,pendingOperations,flushOutbox} from './core/supabase.js';
import {ensureGermanLevel,setGermanLevel,germanLevel} from './data/german-course.js';
import {lessonPlayerAction,canCompleteLesson,rememberGrammarDraft} from './pages/lesson-player.js';
import {mistakePracticeAction} from './pages/mistake-practice.js';
import {productionAction,productionDraft,productionRubric} from './pages/lesson-production.js';
import {advancedTopicAction} from './pages/lesson-topic-v15-1.js';
import {listeningAction} from './pages/study-listening.js';
import {speakingAction} from './pages/study-speaking.js';
import {quizAction} from './pages/study-quiz.js';
import {grammarAction} from './pages/study-grammar.js';
import {settingsAction,settingsLevelChange,settingsDailyGoalChange} from './pages/study-settings.js';
import {exerciseAction} from './pages/exercises.js';
import {achievementAction} from './pages/achievements.js';
import {initProgressDashboard,changeProgressRange} from './pages/progress.js';
import {vocabAction,filterVocabularyThemes,syncVocabularyRemote} from './pages/vocabulary.js';
import {landing} from './pages/landing.js';
import {authPage} from './pages/auth.js';
import {dashboardShell,homeDashboard} from './pages/dashboard.js';
import {renderModule} from './pages/modules.js';
import {features,languages} from './core/data.js';
import {registerUser,loginUser,initStore,currentUser,logout,selectedLanguage,setLanguage,progress,markLessonComplete,completedLesson,levelUnlocked} from './core/store.js';
import {sendRecoveryEmail,finishPasswordRecovery,isRecoveryMode,remoteUser} from './core/supabase.js';
import {syncProgress,progressSnapshot} from './core/progress-sync.js';
import {remoteProfile} from './core/supabase.js';

const app=document.querySelector('#app');
const toastEl=document.querySelector('#toast');
const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let sidebarHidden=false;
let flip=false;
let quizAnswer='';
let preferredEmail='';
let toastTimeout;
let recording=null;
let activeRoute='';
let activeSection='';
let lessonLevel='A1';
let lessonNumber=1;
const moduleOptions=()=>({level:lessonLevel,lessonNumber});

function page(){
 const [route,section='home']=decodeURIComponent(location.hash.slice(1)||'welcome').split('/');
 return [route,section];
}
function nav(target,{scroll=true}={}){
 const hash='#'+target;
 if(location.hash!==hash){location.hash=hash;}
 else if(!activeRoute){renderRoute();}
 if(scroll && target.startsWith('dashboard/') && !prefersReducedMotion.matches){
  window.scrollTo({top:0,behavior:'instant'});
 }else if(scroll && target.startsWith('dashboard/')){
  window.scrollTo({top:0,behavior:'auto'});
 }
}
function toast(message){
 toastEl.textContent=message;
 toastEl.classList.add('show');
 clearTimeout(toastTimeout);
 toastTimeout=setTimeout(()=>toastEl.classList.remove('show'),3000);
}
function actualSection(section){
 return features.some(f=>f.id===section)||section==='home'||section==='lesson-detail'?section:'home';
}
function highlightNavigation(section){
 const selected=section==='lesson-detail'?'lessons':section;
 for(const button of app.querySelectorAll('.sidebar .nav-item')){
  const active=button.dataset.section===selected;
  const newlySelected=active&&!button.classList.contains('active');
  button.classList.toggle('active',active);
  button.classList.toggle('nav-selected',newlySelected);
  button.setAttribute('aria-current',active?'page':'false');
 }
}
function swapDashboardContent(section){
 const container=app.querySelector('#dashboard-content');
 if(!container)return;
 const previous=activeSection;
 activeSection=section;
 flip=false;quizAnswer='';
 // Replace only the view. The header, navigation, language menu and sidebar
 // keep the exact same DOM nodes, and never replay their mount animations.
 container.innerHTML=section==='home'?homeDashboard():renderModule(section,false,'',moduleOptions());
 container.classList.remove('view-transition');
 void container.offsetWidth;
 container.classList.add('view-transition');
 container.dataset.section=section;
 highlightNavigation(section);
 if(section==='progress')initProgressDashboard(container);
 if(section==='words')updateOutboxStatus();
 if(section==='progress'||section==='trophy'||section==='goal')syncProgress(selectedLanguage(),{force:true}).catch(e=>console.warn('Progress refresh:',e.message));
 if(previous!==section)closeLanguageMenu();
}
function renderRoute(){
 const [route,rawSection]=page();
 if(route==='dashboard'&&!currentUser()){
  if(location.hash!=='#login')nav('login',{scroll:false});
  return;
 }
 if(route==='dashboard'){
  const section=actualSection(rawSection);
  if(!app.querySelector('.dashboard-screen')){
   // Dashboard layout mounts exactly once on entering the authenticated area.
   app.innerHTML=dashboardShell(section,sidebarHidden);
   activeSection=section;
   if(section!=='home')app.querySelector('#dashboard-content').innerHTML=renderModule(section,false,'',moduleOptions());
   app.querySelector('#dashboard-content').dataset.section=section;
   highlightNavigation(section);
   if(section==='progress')initProgressDashboard(app);
   if(section==='words')updateOutboxStatus();
   if(section==='progress'||section==='trophy'||section==='goal')syncProgress(selectedLanguage(),{force:true}).catch(e=>console.warn('Progress refresh:',e.message));
  }else if(activeSection!==section){
   swapDashboardContent(section);
  }
  activeRoute='dashboard';
 }else if(['welcome','login','register','reset'].includes(route)){
  if(activeRoute!==route){
   app.innerHTML=route==='welcome'?landing():authPage(route);
   activeRoute=route;
   activeSection='';
   if(route==='login'&&preferredEmail){
    const email=app.querySelector('input[name="email"]');
    if(email)email.value=preferredEmail;
   }
  }
 }else{
  nav('welcome',{scroll:false});return;
 }
 document.title=`LinguaOS — ${route==='welcome'?'ისწავლე უცხო ენები':route==='login'?'შესვლა':route==='register'?'რეგისტრაცია':route==='reset'?'პაროლის აღდგენა':sectionTitle(activeSection)}`;
}
function sectionTitle(section){
 return section==='home'?'მთავარი':section==='lesson-detail'?'გაკვეთილი '+lessonNumber:features.find(x=>x.id===section)?.label||'მთავარი';
}
function openSection(section){nav('dashboard/'+section);}
function language(){return languages.find(x=>x.code===selectedLanguage())||languages[0];}

function syncLanguageHeader(){
 const l=language();
 const trigger=app.querySelector('.language-trigger');
 if(!trigger)return;
 trigger.querySelector('img').src='assets/'+l.code+'.png';
 trigger.setAttribute('aria-label','სასწავლო ენის არჩევა — '+l.label);
 for(const option of app.querySelectorAll('.language-choice')){
  const selected=option.dataset.lang===l.code;
  option.classList.toggle('is-selected',selected);
  option.setAttribute('aria-checked',String(selected));
  const check=option.querySelector('.choice-check');
  if(check)check.textContent=selected?'✓':'';
 }
}
function animateSubsection(node){
 if(!node||prefersReducedMotion.matches)return;
 node.classList.remove('content-refresh');
 void node.offsetWidth;
 node.classList.add('content-refresh');
}
function updateHomeLanguage(){
 const l=language();
 const heroFlag=app.querySelector('.dash-hero .float-flag');
 if(heroFlag)heroFlag.src='assets/'+l.code+'.png';
 const hero=app.querySelector('.dash-hero');
 const heroCity=hero?.querySelector('.hero-city-photo');
 if(heroCity&&hero?.dataset.heroLang!==l.code){
  heroCity.src='assets/hero-city-'+l.code+'.jpg';
  heroCity.alt=l.label+' — ქალაქის ფონი';
  hero.dataset.heroLang=l.code;
  animateSubsection(heroCity);
 }
 const carousel=app.querySelector('.course-carousel');
 if(!carousel)return;
 carousel.dataset.carouselLang=l.code;
 const city=carousel.querySelector('.course-city');
 const flag=carousel.querySelector('.course-flag');
 const heading=carousel.querySelector('.carousel-inner h2');
 if(city){city.src='assets/'+l.city;city.alt=l.label+' ენის ილუსტრაცია';}
 if(flag)flag.src='assets/'+l.code+'.png';
 if(heading)heading.textContent=l.label+' ენა';
 for(const dot of carousel.querySelectorAll('.dot')){
  dot.classList.toggle('active',dot.dataset.lang===l.code);
  dot.setAttribute('aria-current',dot.dataset.lang===l.code?'true':'false');
 }
 animateSubsection(carousel.querySelector('.carousel-inner'));
 animateSubsection(city);
}
function changeLanguage(code,{closeMenu=true}={}){
 const next=languages.find(l=>l.code===code);
 if(!next||selectedLanguage()===code){if(closeMenu)closeLanguageMenu();return;}
 setLanguage(next.code);
 Promise.all([syncVocabularyRemote(next.code,app),next.code==='de'?ensureGermanLevel(germanLevel()):Promise.resolve()]).then(()=>{
  if(activeSection==='words'&&selectedLanguage()===next.code){const content=app.querySelector('#dashboard-content');
   if(content)content.innerHTML=renderModule('words',false,'',moduleOptions());}
 }).catch(e=>toast('სასწავლო ბაზის ჩატვირთვა ვერ მოხერხდა: '+e.message));
 syncLanguageHeader();
 if(app.querySelector('.dashboard-screen')){
  if(activeSection==='home')updateHomeLanguage();
  else{
   // Update only the page content; the shell never remounts.
   flip=false;quizAnswer='';
   const content=app.querySelector('#dashboard-content');
   content.innerHTML=renderModule(activeSection,false,'',moduleOptions());
   animateSubsection(content.firstElementChild);
   if(activeSection==='progress')initProgressDashboard(content);
  }
 }
 if(closeMenu)closeLanguageMenu();
 toast('არჩეული ენა: '+next.label);
}
function advanceCarousel(delta){
 const i=languages.findIndex(l=>l.code===selectedLanguage());
 const next=languages[(i+delta+languages.length)%languages.length];
 changeLanguage(next.code,{closeMenu:false});
}
function closeLanguageMenu(){
 const pop=app.querySelector('#language-popover');
 if(pop&&!pop.hidden){
  pop.hidden=true;
  app.querySelector('[data-action="language-menu"]')?.setAttribute('aria-expanded','false');
 }
}
function flipCard(){
 const card=app.querySelector('#dashboard-content .flashcard');
 if(!card)return;
 flip=!flip;
 const l=language();
 const term=card.querySelector('.term'),sentence=card.querySelector('p'),hint=card.querySelector('small');
 if(term)term.textContent=flip?l.translation:l.word;
 if(sentence)sentence.textContent=flip?l.phraseKa:l.phrase;
 if(hint)hint.textContent=(flip?'ქართული':'უცხო ენა')+' ↻';
 card.classList.toggle('is-flipped',flip);
 card.setAttribute('aria-pressed',String(flip));
}
function selectQuizAnswer(button){
 const answer=button.dataset.answer;
 quizAnswer=answer;
 for(const option of app.querySelectorAll('.quiz-option')){
  option.classList.remove('correct','wrong');
  if(option===button)option.classList.add(answer==='გამარჯობა'?'correct':'wrong');
 }
 const feedback=app.querySelector('#quiz-feedback');
 if(feedback)feedback.textContent=answer==='გამარჯობა'?'სწორია! 🎉':'სცადე კიდევ ერთხელ.';
}
function speak(phrase){
 if(!('speechSynthesis'in window)){toast('მეტყველების სინთეზი ამ ბრაუზერში არ არის ხელმისაწვდომი');return;}
 const l=language();
 const utterance=new SpeechSynthesisUtterance(phrase==='word'?l.word:l.phrase);
 utterance.lang={de:'de-DE',en:'en-US',es:'es-ES',fr:'fr-FR',it:'it-IT'}[l.code];
 utterance.rate=.85;
 speechSynthesis.cancel();speechSynthesis.speak(utterance);
}
function startRecognition(){
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!API){toast('ხმის ამოცნობა ამ ბრაუზერში არ არის მხარდაჭერილი');return;}
 const l=language();
 try{
  recording=new API();
  recording.lang={de:'de-DE',en:'en-US',es:'es-ES',fr:'fr-FR',it:'it-IT'}[l.code];
  recording.interimResults=false;
  recording.onresult=e=>toast('ამოვიცანი: '+e.results[0][0].transcript);
  recording.onerror=e=>toast('ხმის ამოცნობა ვერ მოხერხდა: '+e.error);
  recording.start();
  toast('მიკროფონი ჩართულია — წარმოთქვი სიტყვა');
 }catch{toast('მიკროფონი ვერ ჩაირთო');}
}

app.addEventListener('click',async event=>{
 const button=event.target.closest('button');
 if(!button)return;
 const d=button.dataset;
 if(d.go){nav(d.go);return;}
 if(d.section){openSection(d.section);return;}
 if(d.lang){changeLanguage(d.lang);return;}
 if(d.level){
  if(!levelUnlocked(d.level)){toast('დონე ჯერ ჩაკეტილია — ჯერ დაასრულე წინა დონე');return;}
  if(d.level===lessonLevel)return;
  if(selectedLanguage()==='de'){try{await ensureGermanLevel(d.level)}catch(e){toast('დონის მასალა ვერ ჩაიტვირთა: '+e.message);return}}
  lessonLevel=d.level;
  const content=app.querySelector('#dashboard-content');
  if(content&&activeSection==='lessons'){
   content.innerHTML=renderModule('lessons',false,'',moduleOptions());
   animateSubsection(content.firstElementChild);
  }
  return;
 }
 if(d.slide){advanceCarousel(Number(d.slide));return;}
 if(d.action==='lesson-topic-answer'){advancedTopicAction(d,app,lessonLevel,lessonNumber);return;}
 if(d.action?.startsWith('lesson-prod-')){productionAction(d.action,app,lessonLevel,lessonNumber);return;}
 if(d.action?.startsWith('lesson-error-')){mistakePracticeAction(d.action,d,app,lessonLevel);return;}
 if(d.action?.startsWith('study-listen-')){listeningAction(d.action,d,app);return;}
 if(d.action?.startsWith('study-speak-')){speakingAction(d.action,d,app);return;}
 if(d.action?.startsWith('study-quiz-')){quizAction(d.action,d,app);return;}
 if(d.action?.startsWith('study-grammar-')){grammarAction(d.action,d,app);return;}
 if(d.action?.startsWith('study-settings-')){settingsAction(d.action,d,app);return;}
 if(d.action?.startsWith('vocab-')){const res=vocabAction(d.action,d.category,app);if(res.message)toast(res.message);return;}
 if(['lesson-answer','lesson-retry','lesson-grammar-answer','lesson-grammar-retry','lesson-grammar-token','lesson-grammar-undo','lesson-grammar-check'].includes(d.action)){lessonPlayerAction(d.action,d,app,lessonLevel,lessonNumber);return;}
 if(d.action?.startsWith('exercise-')){const res=exerciseAction(d.action,d,app);if(res.message)toast(res.message);return;}
 if(d.action?.startsWith('achievement-')){achievementAction(d.action,d.award,app);return;}
 if(d.answer){selectQuizAnswer(button);return;}
 if(d.reveal){
  const input=app.querySelector(`[name="${d.reveal}"]`);
  if(!input)return;
  input.type=input.type==='password'?'text':'password';
  const visible=input.type==='text';
  button.classList.toggle('is-visible',visible);
  button.setAttribute('aria-label',visible?'პაროლის დამალვა':'პაროლის ჩვენება');
  button.setAttribute('title',visible?'პაროლის დამალვა':'პაროლის ჩვენება');
  button.setAttribute('aria-pressed',String(visible));
  return;
 }
 switch(d.action){
  case 'language-menu':{
   const pop=app.querySelector('#language-popover');
   if(!pop)return;
   const opening=pop.hidden;
   pop.hidden=!opening;
   button.setAttribute('aria-expanded',String(opening));
   if(opening)pop.querySelector('.language-choice.is-selected')?.focus({preventScroll:true});
   break;
  }
  case 'menu':{
   sidebarHidden=!sidebarHidden;
   app.querySelector('.dash-grid')?.classList.toggle('nav-hidden',sidebarHidden);
   button.setAttribute('aria-expanded',String(!sidebarHidden));
   break;
  }
  case 'notifications':toast('ახალი შეტყობინებები ჯერ არ არის');break;
  case 'syllabus':{
   const modal=app.querySelector('#lessons-syllabus');
   if(modal){modal.hidden=false;modal.querySelector('.syllabus-close')?.focus({preventScroll:true});}
   break;
  }
  case 'close-syllabus':{
   const modal=app.querySelector('#lessons-syllabus');
   if(modal){modal.hidden=true;app.querySelector('[data-action="syllabus"]')?.focus({preventScroll:true});}
   break;
  }
  case 'open-lesson':{
   if(d.locked==='true'){toast('ეს გაკვეთილი ჯერ დაბლოკილია');break;}
   lessonNumber=Number(d.lesson)||1;
   if(selectedLanguage()==='de'){
    button.disabled=true;
    try{await ensureGermanLevel(lessonLevel)}
    catch(e){toast('გაკვეთილის მონაცემები ვერ ჩაიტვირთა: '+e.message);button.disabled=false;break;}
    button.disabled=false;
   }
   openSection('lesson-detail');
   break;
  }
  case 'flip-card':flipCard();break;
  case 'next-word':toast('სიტყვების სრული ბაზა დაემატება JSON-ის დაკავშირების შემდეგ');break;
  case 'speak-example':speak('phrase');break;
  case 'lesson-speak':{if(!('speechSynthesis'in window)){toast('აუდიო მიუწვდომელია');break;}const u=new SpeechSynthesisUtterance(d.term||'');u.lang='de-DE';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);break;}
  case 'speak-word':speak('word');break;
  case 'record':startRecognition();break;
  case 'complete-lesson':{
   if(!canCompleteLesson(lessonLevel,lessonNumber)){toast('საჭიროა ლექსიკის მინ. 4/5 და გრამატიკის ყველა სწორი პასუხი (A1: 2/2, A2: 3/3, B1–C2: 4/4)');break;}
   if(completedLesson(lessonNumber,lessonLevel)){toast('ეს გაკვეთილი უკვე დასრულებულია');openSection('lessons');break;}
   button.disabled=true;
   try{await markLessonComplete(lessonLevel,lessonNumber);toast('გაკვეთილი შენახულია; სინქრონიზაცია გაგრძელდება ავტომატურად ✓');openSection('lessons');}
   catch(e){button.disabled=false;toast('გაკვეთილი ვერ შეინახა: '+e.message);}
   break;
  }
  case 'logout':await logout();nav('welcome');break;
  default:if(d.action?.startsWith('lesson-'))openSection('lesson-detail');
 }
});

app.addEventListener('change',async event=>{
 if(event.target?.id==='vocab-level-select'){
  const select=event.target,level=select.value;select.disabled=true;
  try{
   await ensureGermanLevel(level);setGermanLevel(level);
   if(activeSection==='words'&&selectedLanguage()==='de'){
    const content=app.querySelector('#dashboard-content');content.innerHTML=renderModule('words',false,'',moduleOptions());
    await syncVocabularyRemote('de',app);
   }
  }catch(e){toast('დონის ჩატვირთვა ვერ მოხერხდა: '+e.message);select.value=germanLevel();}
  finally{select.disabled=false;}
  return;
 }
 if(event.target?.id==='pg-period')changeProgressRange(event.target.value,app);
 if(event.target?.id==='study-settings-language')changeLanguage(event.target.value);
 if(event.target?.id==='study-settings-level')settingsLevelChange(event.target.value,app);
 if(event.target?.id==='study-settings-daily-goal')settingsDailyGoalChange(event.target.value).catch(e=>toast('მიზანი ვერ შეინახა: '+e.message));
});
app.addEventListener('input',event=>{
 if(event.target.matches('input[data-prod-rubric]')){productionRubric(lessonLevel,lessonNumber,event.target.dataset.prodRubric,event.target.checked);return;}
 if(event.target.id==='lm-writing-draft'||event.target.id==='lm-speaking-transcript'){
  productionDraft(lessonLevel,lessonNumber,event.target.id==='lm-writing-draft'?'writing':'speaking',event.target.value);return;
 }
 if(event.target.id?.startsWith('a2-blank-')){rememberGrammarDraft(lessonLevel,lessonNumber,Number(event.target.id.slice(9)),event.target.value);return;}
 if(event.target.id==='vocab-theme-search'){filterVocabularyThemes(event.target.value,app);return;}
 if(event.target.id!=='home-search')return;
 const value=event.target.value.toLowerCase().trim();
 const output=app.querySelector('#search-results');
 if(!output)return;
 if(!value){output.hidden=true;output.innerHTML='';return;}
 const options=features.filter(f=>f.label.toLowerCase().includes(value));
 output.hidden=false;
 output.className='search-results';
 output.innerHTML=options.length
  ?options.map(f=>`<button data-section="${f.id}">${f.label} ›</button>`).join('')
  :'<p class="small-note">შედეგი ვერ მოიძებნა</p>';
});
app.addEventListener('submit',async event=>{
 if(event.target.id!=='auth-form')return;
 event.preventDefault();
 const form=event.target,mode=form.dataset.mode,v=Object.fromEntries(new FormData(form));
 const message=app.querySelector('#auth-message');
 const submit=form.querySelector('button[type="submit"]');
 message.textContent='';
 if(mode==='reset'){
  submit.disabled=true;
  try{
   if(isRecoveryMode()){
    if(v.password!==v.confirm)throw Error('პაროლები არ ემთხვევა');
    if(v.password?.length<8)throw Error('პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს');
    await finishPasswordRecovery(v.password);
    message.textContent='პაროლი შეიცვალა. ახლა შედი ანგარიშში.';
    nav('login');
   }else{
    await sendRecoveryEmail(v.email);
    message.textContent='თუ ანგარიში არსებობს, აღდგენის ბმულს ელფოსტაზე მიიღებ. შეამოწმე სპამიც.';
   }
  }catch(e){message.textContent=e.message||'აღდგენა ვერ შესრულდა';}
  finally{submit.disabled=false}
  return;
 }
 if(mode==='register'&&v.password!==v.confirm){message.textContent='პაროლები ერთმანეთს არ ემთხვევა';return;}
 if(mode==='register'&&v.password.length<8){message.textContent='პაროლი უნდა შედგებოდეს მინიმუმ 8 სიმბოლოსგან';return;}
 submit.disabled=true;
 try{
  if(mode==='register'){
   const result=await registerUser(v.name.trim(),v.email,v.password);
   preferredEmail=v.email;
   toast(result.needsConfirmation?'გააქტიურების ბმული გამოგზავნილია ელფოსტაზე':'ანგარიში შექმნილია! ახლა შედი');
   nav('login');
  }else{
   await loginUser(v.email,v.password);
   if(selectedLanguage()==='de')await ensureGermanLevel(germanLevel());
   await syncVocabularyRemote(selectedLanguage(),app).catch(e=>console.warn('Word sync:',e.message));
   nav('dashboard/home');
  }
 }catch(error){message.textContent=error?.message||'დაფიქსირდა შეცდომა. სცადე თავიდან';}
 finally{submit.disabled=false;}
});

document.addEventListener('click',event=>{
 if(!event.target.closest('.language-switcher'))closeLanguageMenu();
});
app.addEventListener('keydown',event=>{
 if(event.key==='Enter'&&event.target?.id?.startsWith('a2-blank-')){
  event.preventDefault();
  const i=event.target.id.slice(9);
  app.querySelector(`button[data-action=\"lesson-grammar-check\"][data-question=\"${i}\"]`)?.click();
 }
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  const awardModal=app.querySelector('.awards-modal');
  if(awardModal&&!awardModal.hidden){achievementAction('achievement-close',null,app);return;}
  const modal=app.querySelector('#lessons-syllabus');
  if(modal&&!modal.hidden){modal.hidden=true;app.querySelector('[data-action="syllabus"]')?.focus({preventScroll:true});return;}
  closeLanguageMenu();return;
 }
 const pop=app.querySelector('#language-popover');
 if(!pop||pop.hidden||!['ArrowDown','ArrowUp'].includes(event.key))return;
 const items=[...pop.querySelectorAll('.language-choice')];
 let index=items.indexOf(document.activeElement);
 index=(index+(event.key==='ArrowDown'?1:-1)+items.length)%items.length;
 items[index].focus();event.preventDefault();
});

// Localized tactile feedback only: never re-mount the application or shell.
app.addEventListener('pointerdown',event=>{
 const button=event.target.closest('button');
 if(!button||prefersReducedMotion.matches)return;
 if(!button.matches('.nav-item,.feature-card,.gold-button,.carousel-arrow,.module-entry,.language-choice,.icon-round,.text-button,.language-trigger,.quiz-option'))return;
 const rect=button.getBoundingClientRect();
 const ripple=document.createElement('i');
 ripple.className='tap-ripple';
 ripple.setAttribute('aria-hidden','true');
 ripple.style.left=(event.clientX-rect.left)+'px';
 ripple.style.top=(event.clientY-rect.top)+'px';
 button.appendChild(ripple);
 ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
},{passive:true});

window.addEventListener('hashchange',renderRoute);
window.addEventListener('offline',()=>updateOutboxStatus());
window.addEventListener('online',()=>updateOutboxStatus());
document.addEventListener('linguamaster-sync-error',e=>toast('სინქრონიზაციის შეცდომა: '+e.detail));
document.addEventListener('linguamaster-sync-conflict',()=>{
 toast('სიტყვის რჩეული სხვა მოწყობილობაზე შეიცვალა — იხილე პარამეტრები');
 if(activeSection==='words')syncVocabularyRemote(selectedLanguage(),app).catch(()=>{});
});
document.addEventListener('linguamaster-outbox-status',e=>{
 const box=app.querySelector('[data-lm-sync-state]');if(!box)return;
 const count=e.detail.pending||0,conflicts=e.detail.conflicts||0;
 box.textContent=conflicts?`⚠ ${conflicts} სინქრონიზაციის კონფლიქტი — გადაწყვიტე პარამეტრებში`:
  navigator.onLine===false
  ?`ოფლაინ რეჟიმი · ${count} ჩანაწერი გასაგზავნია`
  :count?`⏳ ${count} სასწავლო ჩანაწერი სინქრონიზაციის მოლოდინშია`
   :'✓ ყველა ცვლილება სინქრონიზებულია';
 if(e.detail.error&&count)box.title='შენახული ცვლილებები გასაგზავნია: '+e.detail.error;else box.removeAttribute('title');
 box.classList.toggle('has-pending',count>0||conflicts>0);
});
// Pull server-authoritative state whenever a mobile tab returns to the foreground.
// Existing shell DOM is never replaced; pending offline writes are overlaid locally.
document.addEventListener('linguamaster-resume-refresh',()=>{
 if(!currentUser())return;
 const lang=selectedLanguage();
 if(activeSection==='words')syncVocabularyRemote(lang,app).catch(e=>console.warn('Word refresh:',e.message));
 if(['lessons','lesson-detail'].includes(activeSection))
  import('./core/store.js').then(m=>m.reloadProgress()).catch(e=>console.warn('Lesson refresh:',e.message));
 if(['progress','trophy','goal','home'].includes(activeSection))
  syncProgress(lang,{force:true}).catch(e=>console.warn('Progress refresh:',e.message));
});
document.addEventListener('linguamaster-progress-updated',e=>{
 if(!currentUser()||e.detail.language!==selectedLanguage())return;
 if(activeSection==='home'){
  const daily=app.querySelector('.daily-card');const label=app.querySelector('.section-heading small');
  const n=progressSnapshot().days.find(x=>x.date===new Date().toISOString().slice(0,10))?.count||0;
  const goal=remoteProfile()?.daily_goal||15,p=Math.min(100,Math.round(n/goal*100));
  if(label)label.textContent=`${n} / ${goal} აქტივობა დღეს (UTC)`;
  const ring=daily?.querySelector('.ring');if(ring){ring.style.setProperty('--progress',p);ring.querySelector('span').textContent=p+'%';}
  return;
 }
 if(!['progress','trophy','goal'].includes(activeSection))return;
 const container=app.querySelector('#dashboard-content');if(!container)return;
 // Repaint only the active content; keep header, sidebar and banner shell.
 container.innerHTML=renderModule(activeSection,false,'',moduleOptions());
 if(activeSection==='progress')initProgressDashboard(container);
});
// External tab logout/login must not leave protected dashboard content visible.
document.addEventListener('linguamaster-external-session-changed',()=>{
 // Cross-tab auth events occur rarely and require a fresh trusted session load.
 location.reload();
});
initStore().then(async user=>{
 if(user){if(selectedLanguage()==='de')await ensureGermanLevel(germanLevel()).catch(e=>console.warn('German content:',e.message));
  await syncVocabularyRemote(selectedLanguage(),app).catch(e=>console.warn('Word sync:',e.message));
  if(['welcome','login'].includes(page()[0]))location.hash='#dashboard/home';}
 renderRoute();
}).catch(e=>{console.warn('Supabase init:',e.message);renderRoute();});

if('serviceWorker' in navigator && (window.isSecureContext||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Offline worker:',e.message)));
}
