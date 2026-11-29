/* Optional real speech service integration. NOT functional until Supabase Edge Function
 * and Azure Speech assessment subscription are configured. No local phoneme guesses. */
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './supabase.js';
export function normalizePhonemeResult(payload){const item=payload?.NBest?.[0]||{};
 const assessment=item.PronunciationAssessment||{};
 const score=Number(assessment.AccuracyScore);
 if(!Number.isFinite(score)||score<0||score>100)throw Error('Provider did not supply a valid accuracy score');
 const words=(item.Words||[]).slice(0,40).map(w=>({word:String(w.Word||'').slice(0,70),score:Number(w.PronunciationAssessment?.AccuracyScore)||0,
  phonemes:(w.Phonemes||[]).slice(0,35).map(p=>({phoneme:String(p.Phoneme||'').slice(0,20),score:Math.max(0,Math.min(100,Number(p.PronunciationAssessment?.AccuracyScore)||0))}))}));
 return {provider:'azure',accuracy:score,fluency:Number(assessment.FluencyScore)||null,completeness:Number(assessment.CompletenessScore)||null,
  words,recognition:String(item.Display||'').slice(0,320),notice:'აკუსტიკური AI შეფასებაა, არა ლინგვისტური სერტიფიკაცია.'};
}
export function makePcmWav(samples,inputRate,target=16000){if(!Number.isFinite(inputRate)||inputRate<8000||target!==16000)throw Error('Unsupported audio sample rate');
 const outLength=Math.floor(samples.length*target/inputRate);if(outLength<1600||outLength>target*20)throw Error('Capture must last 0.1–20 seconds');
 const buffer=new ArrayBuffer(44+outLength*2),view=new DataView(buffer);
 const text=(off,v)=>{for(let i=0;i<v.length;i++)view.setUint8(off+i,v.charCodeAt(i))};
 text(0,'RIFF');view.setUint32(4,36+outLength*2,true);text(8,'WAVE');text(12,'fmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
 view.setUint32(24,target,true);view.setUint32(28,target*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
 text(36,'data');view.setUint32(40,outLength*2,true);
 for(let i=0;i<outLength;i++){
  const pos=i*inputRate/target,a=Math.floor(pos),frac=pos-a;
  const sample=(samples[a]||0)*(1-frac)+(samples[Math.min(a+1,samples.length-1)]||0)*frac;
  view.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,sample))*(sample<0?32768:32767)),true);
 }
 return new Blob([buffer],{type:'audio/wav'});
}
let recorder=null,stream=null,stopWatch=null,recorded=null,rawPromise=null;
export async function beginProviderCapture(){if(recorder)throw Error('Already recording');
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Browser recording not available');
 const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false},video:false});
 try{const r=new MediaRecorder(s),parts=[];stream=s;recorder=r;recorded=null;
  rawPromise=new Promise((resolve,reject)=>{
   r.addEventListener('dataavailable',e=>{if(e.data?.size)parts.push(e.data)});
   r.addEventListener('stop',()=>{recorded=new Blob(parts,{type:r.mimeType||'audio/webm'});s.getTracks().forEach(t=>t.stop());resolve(recorded)},{once:true});
   r.addEventListener('error',()=>reject(Error('Recorder error')),{once:true});
  });r.start();stopWatch=setTimeout(()=>{if(recorder===r&&r.state!=='inactive')r.stop()},15000);
  return true;
 }catch(e){s.getTracks().forEach(t=>t.stop());recorder=null;stream=null;throw e}
}
export async function endProviderCapture(){if(!recorder)return null;
 const r=recorder;clearTimeout(stopWatch);
 if(r.state!=='inactive')r.stop();
 try{const blob=await rawPromise;const raw=await blob.arrayBuffer();
  const Ctx=window.AudioContext||window.webkitAudioContext;
  const ac=new Ctx();try{const audio=await ac.decodeAudioData(raw);const length=audio.length;
   const mono=new Float32Array(length);for(let c=0;c<audio.numberOfChannels;c++){
    const src=audio.getChannelData(c);for(let i=0;i<length;i++)mono[i]+=src[i]/audio.numberOfChannels;
   }return makePcmWav(mono,audio.sampleRate);
  }finally{await ac.close().catch(()=>{})}
 }finally{stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;rawPromise=null;recorded=null}
}
export function cancelProviderCapture(){if(recorder){try{if(recorder.state!=='inactive')recorder.stop()}catch{}}stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;clearTimeout(stopWatch);rawPromise?.catch(()=>{});rawPromise=null;recorded=null}
export async function scorePronunciation({wav,reference,accessToken}){
 if(!(wav instanceof Blob)||wav.size>700000||wav.size<1000)throw Error('Invalid WAV payload');
 if(!accessToken||typeof reference!=='string'||reference.length<2||reference.length>160)throw Error('Invalid session or reference');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),17000);
 try{const result=await fetch(`${SUPABASE_URL}/functions/v1/lm-pronunciation-v186`,{method:'POST',signal:controller.signal,
  headers:{'Content-Type':'audio/wav','Authorization':`Bearer ${accessToken}`,'apikey':SUPABASE_PUBLISHABLE_KEY,'X-LM-Reference':encodeURIComponent(reference)},body:wav});
  if(!result.ok){if(result.status===503)throw Error('ფონემური სერვისი ჯერ არ არის გააქტიურებული');
   throw Error(`Speech service unavailable (${result.status})`)}
  return normalizePhonemeResult(await result.json());
 }finally{clearTimeout(timeout)}
}

if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelProviderCapture()});
