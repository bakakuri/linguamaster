import {logStudyEvent} from '../core/supabase.js';
import {h,icon,heading,card,studyLang,read,save,motionClass} from './study-shared.js';
import {pronouns} from './study-content.js';
const base={topic:'verbs',index:0,answer:''};
const get=()=>read('grammar',base);
const topics=[['articles','არტიკლები','der · die · das','books','violet'],['verbs','ზმნები','უღლება და დროები','book-aa','peach'],['wordorder','წინადადებები','სიტყვების რიგი','notepad','cyan'],['cases','ბრუნვები','Nominativ, Akkusativ','target','yellow']];
const cases={de:[['Nominativ','der Mann','ვინ? რა?'],['Akkusativ','den Mann','ვის? რას?'],['Dativ','dem Mann','ვისთვის?']],en:[['Subject','I see you.','ქვემდებარე'],['Object','You see me.','დამატება']],es:[['Sujeto','Yo estudio.','ქვემდებარე'],['Objeto','Me ves.','დამატება']],fr:[['Sujet','Je parle.','ქვემდებარე'],['Objet','Tu me vois.','დამატება']],it:[['Soggetto','Io parlo.','ქვემდებარე'],['Oggetto','Mi vedi.','დამატება']]};
const articles={de:[['der','მამრობითი','der Tisch'],['die','მდედრობითი','die Lampe'],['das','საშუალო','das Buch']],en:[['a','განუსაზღვრელი','a book'],['an','ხმოვნით დაწყებული','an apple'],['the','განსაზღვრული','the book']],es:[['el','მამრობითი','el libro'],['la','მდედრობითი','la casa'],['los / las','მრავლობითი','los libros']],fr:[['le','მამრობითი','le livre'],['la','მდედრობითი','la maison'],['les','მრავლობითი','les livres']],it:[['il','მამრობითი','il libro'],['la','მდედრობითი','la casa'],['i / le','მრავლობითი','i libri']]};
const sentences={de:[['Ich lerne Deutsch.','მე გერმანულს ვსწავლობ'],['Wir wohnen hier.','ჩვენ აქ ვცხოვრობთ']],en:[['I learn English.','მე ინგლისურს ვსწავლობ'],['We live here.','ჩვენ აქ ვცხოვრობთ']],es:[['Aprendo español.','მე ესპანურს ვსწავლობ'],['Vivimos aquí.','ჩვენ აქ ვცხოვრობთ']],fr:[['J’apprends le français.','მე ფრანგულს ვსწავლობ'],['Nous vivons ici.','ჩვენ აქ ვცხოვრობთ']],it:[['Studio italiano.','მე იტალიურს ვსწავლობ'],['Viviamo qui.','ჩვენ აქ ვცხოვრობთ']]};
function data(){const lang=studyLang(),s=get(),p=pronouns[lang]||pronouns.de;
 if(s.topic==='articles')return {title:'არტიკლები — ძირითადი ფორმები',desc:'არტიკლი შეიძლება დამოკიდებული იყოს სქესსა და რიცხვზე.',rows:articles[lang]||articles.de};
 if(s.topic==='wordorder')return {title:'მარტივი წინადადების წყობა',desc:'დააკვირდი სიტყვების რიგს და თარგმანს.',rows:(sentences[lang]||sentences.de).map(([a,b])=>[a,'→',b])};
 if(s.topic==='cases')return {title:'წინადადების ნაწილები და ბრუნვები',desc:'ამ ეტაპზე მოცემულია ძირითადი მაგალითები.',rows:cases[lang]||cases.de};
 return {title:`ზმნა „${p.name}“ — უღლება`,desc:`${p.desc} · აწმყო დრო`,rows:p.rows};
}
function question(){
 const lang=studyLang(),s=get(),p=pronouns[lang]||pronouns.de;
 if(s.topic==='articles'){
  const rows=articles[lang]||articles.de,row=rows[s.index%rows.length];
  const choices=[...new Set(rows.map(x=>x[0]))].slice(0,3);
  return {text:row[2].replace(row[0],'____'),correct:row[0],options:choices};
 }
 if(s.topic==='cases'){
  const rows=cases[lang]||cases.de,row=rows[s.index%rows.length];
  const choices=[...new Set(rows.map(x=>x[0]))];
  while(choices.length<3)choices.push(['სუბიექტი','ობიექტი','სხვა'][choices.length]);
  return {text:`რა გრამატიკული როლია: ${row[1]}?`,correct:row[0],options:choices.slice(0,3)};
 }
 if(s.topic==='wordorder'){
  const rows=sentences[lang]||sentences.de,row=rows[s.index%rows.length];
  return {text:`რას ნიშნავს: ${row[0]}?`,correct:row[1],options:[row[1],'ნახვამდის!','დიდი მადლობა!']};
 }
 const r=p.rows[s.index%p.rows.length];
 const options=[...new Set([r[1],...p.rows.map(x=>x[1])])].slice(0,4);
 const wrong=options.filter(x=>x!==r[1]);while(wrong.length<2)wrong.push(['ist','sind','bin','am','are'][wrong.length]);
 const picks=s.index%2?[wrong[0],r[1],wrong[1]]:[r[1],wrong[0],wrong[1]];
 return {text:`${r[0]} ____ Anna.`,correct:r[1],options:picks};
}
function workspace(){const s=get(),info=data(),q=question();
 return `${heading('გრამატიკის გაკვეთილი','A1 · მარტივი წინადადებები','book-aa')}
 ${card(`<h3>${h(info.title)}</h3><p class="study-note">${h(info.desc)}</p><div class="grammar-rows">${info.rows.map(([x,y,z])=>`<div><strong>${h(x)}</strong><b>${h(y)}</b><small>${h(z)}</small></div>`).join('')}</div>`,'grammar-table')}
 ${card(`<div class="study-card-title"><h3>შეავსე გამოტოვებული სიტყვა</h3><span>${s.index+1} / 10</span></div><div class="grammar-question">${h(q.text)}</div><div class="grammar-options">${q.options.map(option=>`<button type="button" data-action="study-grammar-answer" data-value="${h(option)}" class="${s.answer?(option===q.correct?'correct':option===s.answer?'wrong':''):''}" ${s.answer?'disabled':''}>${h(option)}</button>`).join('')}</div><p class="grammar-feedback" role="status">${s.answer?(s.answer===q.correct?'სწორია! ✓':`სწორი პასუხი: ${h(q.correct)}`):'აირჩიე შესაბამისი ფორმა.'}</p><button class="study-primary grammar-next" data-action="study-grammar-next" ${s.answer?'':'disabled'}>შემდეგი კითხვა →</button>`,'grammar-exercise')}
 <h3 class="study-section-title">გრამატიკის თემები</h3><div class="grammar-topics">${topics.map(([id,title,desc,ico,color])=>`<button data-action="study-grammar-topic" data-topic="${id}" class="study-tile ${color} ${s.topic===id?'selected':''}">${icon(ico)}<span><b>${title}</b><small>${desc}</small></span></button>`).join('')}</div>`;
}
export function renderGrammarCenter(){return `<div class="study-pane study-grammar ${motionClass()}">${workspace()}</div>`}
export function grammarAction(action,d,root){const pane=root.querySelector('.study-grammar');if(!pane)return false;const s=get();
 if(action==='study-grammar-answer'){if(s.answer)return true;const q=question();s.answer=d.value;logStudyEvent('exercise_completed',studyLang(),s.answer===q.correct?100:0,{mode:'grammar',topic:s.topic,source:'grammar-center'}).catch(console.warn);}
 else if(action==='study-grammar-next'){if(!s.answer)return true;s.index=(s.index+1)%10;s.answer='';}
 else if(action==='study-grammar-topic'){s.topic=d.topic;s.answer='';}
 else return false;
 save('grammar',s);pane.innerHTML=workspace();return true;
}
