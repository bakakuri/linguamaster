import {features,languages,img,escapeHTML} from '../core/data.js';
import {selectedLanguage} from '../core/store.js';

const captions={
 games:'ივარჯიშე და განიმტკიცე ცოდნა',
 trophy:'შენი ჯილდოები და მიღწევები',
 progress:'თვალი ადევნე შენს განვითარებას',
 listen:'მოისმინე სიტყვები და წინადადებები',
 speak:'ივარჯიშე სწორ გამოთქმაში',
 grammar:'შეისწავლე ენის წესები',
 quiz:'შეამოწმე შენი ცოდნა',
 goal:'შეასრულე დღიური სასწავლო მიზანი',
 settings:'მართე ანგარიში და პარამეტრები',
 'lesson-detail':'გააგრძელე სწავლა და შეამოწმე ცოდნა',
 words:'ყველა სიტყვა A1-დან C2-მდე'
};
export function internalBanner(section,{lessonNumber=1}={}){
 const lang=languages.find(x=>x.code===selectedLanguage())||languages[0];
 const feature=features.find(x=>x.id===section);
 const title=section==='lesson-detail'?`გაკვეთილი ${Number(lessonNumber)||1}`:section==='words'?'ლექსიკონი':(feature?.label||'სწავლა');
 const subtitle=captions[section]||'ისწავლე და ივარჯიშე ყოველ დღე';
 const icon=section==='lesson-detail'?'lessons.png':`${feature?.icon||'lessons'}.png`;
 return `<section class="lesson-banner internal-banner" aria-label="${escapeHTML(title)} — ბანერი">
    ${img(`lesson-city-full-${lang.code}.jpg`,`${lang.label} ენის ქალაქი`,'lesson-banner-city')}
    ${img(`lesson-banner-flag-${lang.code}.png`,`${lang.label} ენის დროშა`,'lesson-banner-corner-flag')}
    <div class="lesson-banner-glass" aria-hidden="true"></div>
    <div class="lesson-banner-copy">${img(icon,'','lesson-heading-book')}
      <div><h1>${escapeHTML(title)}</h1><p>${escapeHTML(subtitle)}</p></div>
    </div>
    ${img('lessons-mascot.png','მოსწავლე წიგნით','lesson-banner-girl')}
 </section>`;
}
