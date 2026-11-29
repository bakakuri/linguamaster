/* V17.0: adapt existing dictionary examples to listening/speaking.
   Each entry comes from the selected level dictionary; no new translations invented. */
import {germanLevel} from './german-course.js';
import {vocabularyFor} from './vocabulary-catalog.js';
import {exampleQuality} from '../core/example-quality-v16-4.js';
import {phrases,speechWords} from '../pages/study-content.js';
export const practiceLevel=(lang)=>lang==='de'?germanLevel():'DEMO';
export function practiceDeck(lang='de',mode='listening'){
 if(lang==='de'){
  const words=vocabularyFor('de');
  const entries=words.filter(w=>w?.id&&w?.term&&w?.translation&&
   exampleQuality(w).usable && typeof w.exampleKa==='string' && w.exampleKa.trim());
  const chosen=[];
  for(const word of entries){
   const source=mode==='listening'?word.example:word.term;
   if(!source||source.length>115||chosen.some(x=>x.text===source))continue;
   if(mode==='listening'&&(source.split(/\s+/).length<3||source.split(/\s+/).length>16))continue;
   chosen.push({id:word.id,text:source,translation:mode==='listening'?word.exampleKa:word.translation,
    phonetic:mode==='speaking'?(word.phoneticKa||word.phonetic||''):'',sentence:word.example||'',sentenceKa:word.exampleKa||''});
  }
  if(chosen.length>=3){
   const count=Math.min(48,chosen.length);
   return Array.from({length:count},(_,i)=>chosen[Math.floor(i*chosen.length/count)]);
  }
 }
 if(mode==='speaking')return (speechWords[lang]||speechWords.de).map((text,i)=>({id:'demo-s-'+i,text,translation:'',phonetic:'',sentence:''}));
 return (phrases[lang]||phrases.de).map(([text,translation],i)=>({id:'demo-l-'+i,text,translation,phonetic:''}));
}
export function listeningChoices(deck,index){
 const current=deck[index%deck.length];
 const incorrect=deck.filter(x=>x.translation&&x.translation!==current.translation);
 const options=[current.translation];
 for(let i=0;i<incorrect.length&&options.length<3;i++){
  const v=incorrect[(index*7+i)%incorrect.length].translation;
  if(!options.includes(v))options.push(v);
 }
 const shift=index%options.length;return options.slice(shift).concat(options.slice(0,shift));
}
