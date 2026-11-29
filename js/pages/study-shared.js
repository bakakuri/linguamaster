import {selectedLanguage,currentUser} from '../core/store.js';
import {escapeHTML} from '../core/data.js';
import {vocabularyFor} from '../data/vocabulary-catalog.js';

export const h=escapeHTML;
export const icon=(name,className='')=>`<img class="${className}" src="assets/study/${name}.png" alt="" loading="lazy">`;
export const languageCodes={de:'de-DE',en:'en-GB',es:'es-ES',fr:'fr-FR',it:'it-IT'};
export const studyLang=()=>selectedLanguage();
const owner=()=>currentUser()?.email||'guest';
export const key=(section)=>`linguaos-study-v13:${owner()}:${selectedLanguage()}:${section}`;
export function read(section,fallback){try{return {...fallback,...JSON.parse(sessionStorage.getItem(key(section))||'{}')}}catch{return {...fallback}}}
export function save(section,value){try{sessionStorage.setItem(key(section),JSON.stringify(value))}catch{}}
export function normalize(text){return String(text||'').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.!?¡¿,;:„“]/g,'').replace(/\s+/g,' ').trim()}
export function say(text,{rate=1,onStart=()=>{},onEnd=()=>{}}={}){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return false;
 try{speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(text);
  voice.lang=languageCodes[selectedLanguage()]||'de-DE';voice.rate=rate;
  voice.onstart=onStart;voice.onend=onEnd;voice.onerror=onEnd;
  speechSynthesis.speak(voice);return true;
 }catch{return false}
}
export function lexicon(){return vocabularyFor(selectedLanguage());}
export const badge=(text)=>`<span class="study-badge">${h(text)}</span>`;
export const heading=(name,subtitle,iconName,chip='')=>`<div class="study-heading"><div class="study-heading-left">${icon(iconName,'study-heading-icon')}<div><h2>${h(name)}</h2><p>${h(subtitle)}</p></div></div>${chip?badge(chip):''}</div>`;
export const card=(body,classes='')=>`<section class="study-card ${classes}">${body}</section>`;
export {currentUser};

export const motionClass=()=>read('settings',{animations:true}).animations===false?'study-no-motion':'';
