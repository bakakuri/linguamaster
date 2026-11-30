import {features,languages,img,logo} from '../core/data.js';
import {selectedLanguage} from '../core/store.js';
import {progressSnapshot,localDay} from '../core/progress-sync.js';
import {remoteProfile,remoteUser} from '../core/supabase.js';
import {gameSnapshot} from '../core/gamification-v171.js';
import {isAdmin} from '../core/admin-api-v171.js';
import {isFeatureEnabled} from '../core/site-control-v175.js';
import {avatarMarkup} from '../core/people.js';
import {leaderboardSlot} from './leaderboard.js';
const badge=f=>f.id==='chat'?'<i class="unread-badge" data-unread hidden>0</i>':'';
const item=(f,current,index)=>`<button style="--stagger:${index}" class="nav-item ${f.id===current?'active':''}" aria-current="${f.id===current?'page':'false'}" data-section="${f.id}" title="${f.label}">${img((f.icon||f.id)+'.png','')}<span>${f.label}</span>${badge(f)}</button>`;
const BOTTOM=['home','lessons','words','games','chat'];
const SHORT={lessons:'კურსი',games:'ვარჯიში'};
function bottomNav(section,menu){
 const current=['lesson-detail','studio-course'].includes(section)?'lessons':section;
 const items=BOTTOM.map(id=>menu.find(x=>x.id===id)).filter(Boolean);
 const inMore=!items.some(x=>x.id===current);
 return `<nav class="bottom-nav" aria-label="სწრაფი მენიუ">${items.map(f=>`<button type="button" class="bnav-item ${f.id===current?'active':''}" data-section="${f.id}" aria-current="${f.id===current?'page':'false'}">${img((f.icon||f.id)+'.png','')}<span>${SHORT[f.id]||f.label}</span>${badge(f)}</button>`).join('')}<button type="button" class="bnav-item bnav-more ${inMore?'active':''}" data-action="menu" aria-label="ყველა განყოფილება" aria-expanded="false"><span class="bnav-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>მეტი</span></button></nav>`;
}
export function dashboardShell(section='home',hidden=false){
 const menu=[{id:'home',label:'მთავარი',icon:'home'},...(isFeatureEnabled('lessons')?[{id:'lessons',label:'გაკვეთილები',icon:'graduation-tight'}]:[]),...features.filter(x=>!['lessons','goal'].includes(x.id)&&isFeatureEnabled(x.id)),...(isAdmin()?[{id:'admin',label:'ადმინისტრაცია',icon:'settings'}]:[])];
 return `<main class="screen dashboard-screen"><div class="dashboard-frame"><header class="dash-header">
 <button class="icon-round" data-action="menu" aria-label="მენიუს ჩვენება ან დამალვა" aria-expanded="${!hidden}"><span class="hamburger"><i></i><i></i><i></i></span></button>
 ${logo()}<div class="dash-head-tools"><div class="language-switcher"><button class="language-trigger" type="button" data-action="language-menu" aria-label="სასწავლო ენის არჩევა — ${(languages.find(x=>x.code===selectedLanguage())||languages[0]).label}" aria-expanded="false" aria-haspopup="true">${img(selectedLanguage()+'.png','არჩეული ენის დროშა')}<span class="language-caret" aria-hidden="true">⌄</span></button><div class="language-popover" id="language-popover" role="menu" aria-label="აირჩიე სასწავლო ენა" hidden><span class="language-popover-label">სასწავლო ენა</span>${languages.map(x=>`<button class="language-choice ${x.code===selectedLanguage()?'is-selected':''}" type="button" role="menuitemradio" aria-checked="${x.code===selectedLanguage()}" data-lang="${x.code}">${img(x.code+'.png','')}<span>${x.label}</span><span class="choice-check" aria-hidden="true">${x.code===selectedLanguage()?'✓':''}</span></button>`).join('')}</div></div><button class="icon-round" data-action="notifications" aria-label="შეტყობინებები"><span class="bell-symbol">${img('bell.png','')}<i class="bell-dot"></i></span></button><button class="avatar" data-section="profile" aria-label="ჩემი პროფილი">${remoteUser()?avatarMarkup(remoteUser().id,44,"head-ava"):""}</button></div>
 </header><div class="dash-grid ${hidden?'nav-hidden':''}"><nav class="sidebar" aria-label="ძირითადი მენიუ">${menu.map((f,i)=>item(f,section,i)).join('')}</nav>
 <div class="dashboard-content" id="dashboard-content">${section==='home'?homeDashboard():''}</div><button class="nav-backdrop" type="button" data-action="menu-close" aria-label="მენიუს დახურვა" tabindex="-1"></button></div>
 ${bottomNav(section,menu)}</div></main>`;
}
export function homeDashboard(){const g=gameSnapshot(remoteUser()?.id,selectedLanguage());const lang=languages.find(x=>x.code===selectedLanguage())||languages[0],day=localDay(),today=progressSnapshot().days.find(x=>x.date===day)?.count||0,goal=remoteProfile()?.daily_goal||15,p=Math.min(100,Math.round(today/goal*100));return `
 <section class="dash-hero" data-hero-lang="${lang.code}">${img(`hero-city-${lang.code}.jpg`,`${lang.label} — ქალაქის ფონი`,'hero-city-photo')}${img('girl.png','LinguaOS პერსონაჟი ყვითელი ყურსასმენებით','girl-art')}
 <div class="hero-copy"><h1>ისწავლე <span>უცხო ენები</span></h1><p>ინტერაქტიული, სახალისო და ეფექტური გზა!</p></div>${img(lang.code+'.png','','float-flag')}</section>
 <div class="searchbox"><i class="search-lens" aria-hidden="true"></i><input id="home-search" aria-label="ძებნა" type="search" placeholder="ძებნა: გაკვეთილი, სიტყვა..."><button class="mic-button" data-section="speak" aria-label="საუბრის გახსნა">${img('mic-gold.png','')}</button></div><div id="search-results" hidden></div>
 <div class="feature-grid">${features.filter(f=>isFeatureEnabled(f.id)).slice(0,5).map((f,i)=>`<button style="--stagger:${i}" class="feature-card" data-section="${f.id}">${img(f.icon+'.png','')}<span>${f.label}</span></button>`).join('')}</div>
 <section class="course-carousel" aria-label="ენების კარუსელი" data-carousel-lang="${lang.code}">${img(lang.city,lang.label+' ენის ილუსტრაცია','course-city')}${img(lang.code+'.png','','course-flag')}
 <button class="carousel-arrow prev" data-slide="-1" aria-label="წინა ენა">‹</button><div class="carousel-inner"><h2>${lang.label} ენა</h2><p>A1 – C2 · სრული კურსის სტრუქტურა</p><button class="gold-button course-start" data-section="lessons">დაწყება <span aria-hidden="true">➜</span></button></div>
 <button class="carousel-arrow next" data-slide="1" aria-label="შემდეგი ენა">›</button><div class="course-dots">${languages.map(x=>`<button class="dot ${x.code===lang.code?'active':''}" data-lang="${x.code}" aria-label="${x.label}"></button>`).join('')}</div></section>
 <button class="v171-home-game" type="button" data-section="trophy"><strong>⭐ დონე ${g.rank.level} · ${g.rank.xp} XP</strong><span>🔥 ${g.streak} დღე · 🎯 ${g.earned}/${g.missions.length} დღიური მისია</span><span>მიღწევების ნახვა →</span></button>
 ${leaderboardSlot()}
 <div class="section-heading"><h2>${img('calendar.png','','heading-icon')} შენი დღიური გეგმა</h2><small>${today} / ${goal} აქტივობა დღეს</small></div>
 <section class="daily-card"><div class="ring" style="--progress:${p}"><span>${p}%</span></div><div class="daily-copy"><h3>დღის სასწავლო მიზანი</h3><p>დააგროვე აქტივობები გაკვეთილებითა და სავარჯიშოებით</p></div><button class="gold-button play-lesson" data-section="lessons" aria-label="გაკვეთილის დაწყება">▶</button></section>

 ${img('world-landmarks.jpg','','wide-ribbon')}<p class="small-note">გერმანულის A1–C2 სიტყვები და პირველი სასწავლო გაკვეთილები უკვე დაკავშირებულია. სხვა ენების კონტენტი ჯერ დემოა.</p>`}
