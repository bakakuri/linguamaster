// V19.2: find words by id across A1–C2, loading levels only until every id is found.
import {cefrLevels,ensureGermanLevel} from '../data/german-course.js';
import {vocabularyFor} from '../data/vocabulary-catalog.js';
export async function findWords(ids,lang='de'){
 const wanted=new Set(ids),found=new Map();
 if(lang!=='de'){for(const w of vocabularyFor(lang))if(wanted.has(w.id))found.set(w.id,w);return found;}
 for(const level of cefrLevels){
  if(found.size>=wanted.size)break;
  const words=await ensureGermanLevel(level).catch(()=>[]);
  for(const w of words)if(wanted.has(w.id))found.set(w.id,w);
 }
 return found;
}
