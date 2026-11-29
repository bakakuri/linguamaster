// LinguaOS V18.8 · pure, testable no-code content model.
export const CEFR=['A1','A2','B1','B2','C1','C2'];
export const LESSON_TYPES=['heading','text','vocabulary','dialogue','media'];
export const QUESTION_TYPES=['choice','fill','order','correct','multi','boolean','match','dictation'];
export const safeText=(v,max=2500)=>String(v??'').trim().replace(/[<>\u0000-\u001f]/g,'').slice(0,max);
export const newBlock=(type='text')=>({id:crypto.randomUUID(),type:LESSON_TYPES.includes(type)?type:'text',title:'',text:'',media_id:''});
export const newQuestion=(type='choice')=>({id:crypto.randomUUID(),type:QUESTION_TYPES.includes(type)?type:'choice',prompt:'',answer:'',options:['','','',''],explanation:''});
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function normalizeDocument(doc){
 const kind=doc.kind==='exercise'?'exercise':'lesson';
 if(!CEFR.includes(doc.level))throw Error('აირჩიე სწორი CEFR დონე');
 const title=safeText(doc.title,160);
 if(title.length<3)throw Error('სათაური მინიმუმ 3 სიმბოლოს უნდა შეიცავდეს');
 const raw=doc.body||{},description=safeText(raw.description,900);
 const slotAfter=raw.slot_after===''||raw.slot_after===null||raw.slot_after===undefined?null:Number(raw.slot_after);
 if(slotAfter!==null&&(!Number.isInteger(slotAfter)||slotAfter<0||slotAfter>1000))throw Error('გაკვეთილთან მიბმა უნდა იყოს 0–1000');
 const items=kind==='lesson'?raw.blocks:raw.questions;
 if(!Array.isArray(items)||!items.length||items.length>40)throw Error('საჭიროა 1–40 ელემენტი');
 let body;
 if(kind==='lesson'){
  const blocks=items.map(b=>{
   if(!obj(b)||!LESSON_TYPES.includes(b.type))throw Error('ბლოკის ტიპი არასწორია');
   const value={id:String(b.id||crypto.randomUUID()),type:b.type,title:safeText(b.title,180),text:safeText(b.text,2500),media_id:safeText(b.media_id,36)};
   if(!value.title&&!value.text&&!value.media_id)throw Error('ცარიელი სასწავლო ბლოკი');
   return value;
  });body={description,blocks,slot_after:slotAfter};
 }else{
  const questions=items.map(q=>{
   if(!obj(q)||!QUESTION_TYPES.includes(q.type))throw Error('შეკითხვის ტიპი არასწორია');
   const entry={id:String(q.id||crypto.randomUUID()),type:q.type,prompt:safeText(q.prompt,500),answer:safeText(q.answer,300),explanation:safeText(q.explanation,500),alternatives:safeText(q.alternatives||'',500)};
   if(entry.prompt.length<3||(!entry.answer&&q.type!=='match'))throw Error('კითხვას სჭირდება პირობა და პასუხი');
   entry.options=['choice','multi','match'].includes(q.type)?(Array.isArray(q.options)?q.options:[]).slice(0,10).map(s=>safeText(s,300)).filter(Boolean):[];
   if(q.type==='boolean'&&!['richtig','falsch'].includes(normalizedAnswer(entry.answer)))throw Error('სწორია/არასწორია: პასუხია richtig ან falsch');
   if(q.type==='multi'&&(!entry.options.length||!entry.answer.split('|').every(x=>entry.options.includes(x.trim()))))throw Error('მრავალპასუხიანი კითხვა: პასუხები | ნიშნით გამოყავი და ვარიანტებში მიუთითე');
   if(q.type==='match'&&(entry.options.length<2||entry.options.some(x=>x.split('::').length!==2||x.split('::').some(y=>!y.trim()))))throw Error('შესაბამისობა: ვარიანტები ჩაწერე როგორც Haus::სახლი');
   if(q.type==='choice'&&(entry.options.length<2||!entry.options.includes(entry.answer)))throw Error('არჩევით კითხვაში სწორი პასუხი ვარიანტებში უნდა იყოს');
   return entry;
  });body={description,questions,slot_after:slotAfter};
 }
 const output={kind,language:'de',level:doc.level,title,body,status:doc.status==='published'?'published':'draft'};
 if(JSON.stringify(output).length>40000)throw Error('დოკუმენტი ზედმეტად დიდია');
 return output;
}
export const normalizedAnswer=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ').replace(/[.!?]+$/g,'').toLocaleLowerCase('de-DE');
export function gradeQuestion(question,submission){
 if(!question||!QUESTION_TYPES.includes(question.type))return {correct:false,reason:'invalid_question'};
 const normalize=normalizedAnswer;
 const correctParts=String(question.answer||'').split('|').map(normalize).filter(Boolean);
 const options=(question.options||[]).map(String);
 let correct=false;
 if(question.type==='match'){
  const pairs=options.map(x=>x.split('::').map(normalize));
  correct=pairs.length>=2&&pairs.every(([left,right])=>right&&normalize(submission?.[left])===right);
 }else if(question.type==='multi'){
  const actual=(Array.isArray(submission)?submission:String(submission||'').split('|')).map(normalize).filter(Boolean);
  correct=actual.length===correctParts.length&&new Set(actual).size===actual.length&&actual.every(x=>correctParts.includes(x));
 }else{
  const actual=normalize(Array.isArray(submission)?submission.join(' '):submission);
  correct=[...correctParts,...String(question.alternatives||'').split('|').map(normalize).filter(Boolean)].includes(actual);
 }
 return {correct,expected:question.type==='match'?'სწორი შესაბამისობების შერჩევა':question.answer,explanation:question.explanation||''};
}
export function csvParse(input){
 // RFC4180 field/quote/newline parsing, bounded size. No CSV execution.
 if(String(input).length>3_000_000)throw Error('CSV ზომის ლიმიტს აღემატება');
 const rows=[];let fields=[],part='',inside=false;
 for(let i=0;i<input.length;i++){
  const ch=input[i];if(ch==='"'){if(inside&&input[i+1]==='"'){part+='"';i++}else inside=!inside}
  else if(!inside&&ch===','){fields.push(part);part=''}
  else if(!inside&&(ch==='\n'||ch==='\r')){if(ch==='\r'&&input[i+1]==='\n')i++;fields.push(part);if(fields.some(x=>x!==''))rows.push(fields);fields=[];part=''}
  else part+=ch;
 }
 if(inside)throw Error('CSV ბრჭყალები არასწორია');fields.push(part);if(fields.some(x=>x!==''))rows.push(fields);
 if(rows.length>3501)throw Error('ერთ იმპორტში მაქსიმუმ 3500 ჩანაწერი');return rows;
}
export function validateWordImport(row){
 if(!obj(row)||!CEFR.includes(row.level))throw Error('დონის მნიშვნელობა არასწორია');
 const id=safeText(row.id,150),term=safeText(row.term,250),translation=safeText(row.translation,400);
 if(!id||/[\s<>"']/.test(id)||!term||!translation)throw Error('ID, სიტყვა ან თარგმანი არასწორია');
 return {kind:'word',language:'de',level:row.level,content_id:id,payload:{term,translation,example:safeText(row.example,1200),exampleKa:safeText(row.exampleKa,1200)},is_published:false};
}
export function classifyMedia(file){
 const types={'image/png':8,'image/jpeg':8,'image/webp':8,'audio/mpeg':20,'audio/wav':20,'audio/ogg':20,'audio/mp4':20,'video/mp4':30,'video/webm':30};
 if(!file||!Object.hasOwn(types,file.type)||file.size<1||file.size>types[file.type]*1024*1024)throw Error('დაშვებულია PNG/JPG/WebP (8MB), აუდიო (20MB) ან MP4/WebM (30MB)');
 return {mime:file.type,bytes:file.size,extension:{'image/png':'png','image/jpeg':'jpg','image/webp':'webp','audio/mpeg':'mp3','audio/wav':'wav','audio/ogg':'ogg','audio/mp4':'m4a','video/mp4':'mp4','video/webm':'webm'}[file.type]};
}
export function normalizeTheme(raw){
 const isHex=s=>/^#[0-9a-fA-F]{6}$/.test(s||'');
 const number=(key,fallback,min,max)=>{const n=Number(raw?.[key]);return Math.max(min,Math.min(max,raw?.[key]!==undefined&&raw?.[key]!==null&&raw[key]!==''&&Number.isFinite(n)?n:fallback));};
 return {background:isHex(raw?.background)?raw.background:'#fffaf0',surface:isHex(raw?.surface)?raw.surface:'#ffffff',text:isHex(raw?.text)?raw.text:'#362418',radius:number('radius',18,6,36),shadow:number('shadow',16,0,40),motion_speed:number('motion_speed',1,.4,2.2),font_scale:number('font_scale',1,.85,1.25),spacing:number('spacing',1,.75,1.4),
  header_background:isHex(raw?.header_background)?raw.header_background:'#fffdf5',button_background:isHex(raw?.button_background)?raw.button_background:'#ffcc27',
  banner_radius:number('banner_radius',24,8,45),button_radius:number('button_radius',18,6,34),card_padding:number('card_padding',16,8,30),hover_lift:number('hover_lift',3,0,12),nav_scale:number('nav_scale',1,.85,1.18)};
}

export function themeContrastRatio(a,b){
 const light=x=>{const parts=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*parts[0]+.7152*parts[1]+.0722*parts[2]};
 const x=light(a),y=light(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
