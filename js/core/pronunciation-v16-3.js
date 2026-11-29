/* LinguaOS V16.3 — accessible German TTS. This does not verify written IPA. */
const locales={de:'de-DE',en:'en-US',es:'es-ES',fr:'fr-FR',it:'it-IT'};

/** Return a non-throwing capability report without requesting microphone access. */
export function speechCapability(lang='de'){
 if(typeof window==='undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance==='undefined')
  return {supported:false,hasMatchingVoice:false,voicesLoaded:false,message:'აუდიო ამ ბრაუზერში მიუწვდომელია'};
 let voices=[];
 try{voices=window.speechSynthesis.getVoices?.()||[]}catch{}
 const code=String(lang).toLowerCase().slice(0,2);
 const matches=voices.filter(v=>String(v?.lang||'').toLowerCase().startsWith(code));
 return {supported:true,hasMatchingVoice:matches.length>0,voicesLoaded:voices.length>0,
  message:matches.length?'ენა შესაბამისი ხმა მოძიებულია':voices.length?'მოწყობილობაზე სასურველი ენის ხმა ვერ მოიძებნა':'ხმის სია შეიძლება მოგვიანებით ჩაიტვირთოს'};
}

export function speakPractice(text,{lang='de',slow=false}={}){
 const input=String(text||'').trim();
 if(!input)return {ok:false,message:'გასახმოვანებელი ტექსტი არ არის'};
 const cap=speechCapability(lang);
 if(!cap.supported)return {ok:false,message:cap.message};
 try{
  const synth=window.speechSynthesis;
  const utterance=new SpeechSynthesisUtterance(input);
  utterance.lang=locales[lang]||'de-DE';
  utterance.rate=slow?0.7:0.88;
  utterance.pitch=1;
  const choices=synth.getVoices?.()||[];
  const matching=choices.filter(v=>String(v?.lang||'').toLowerCase().startsWith(lang.toLowerCase()+'-') || String(v?.lang||'').toLowerCase()===lang.toLowerCase());
  const selected=matching.find(v=>v.localService)||matching[0];
  if(selected)utterance.voice=selected;
  synth.cancel();
  synth.speak(utterance);
  return {ok:true,voiceFound:Boolean(selected),slow,mode:'browser_tts_not_recorded_native_audio'};
 }catch{
  return {ok:false,message:'გამოთქმის ჩართვა ვერ მოხერხდა — გადაამოწმე მოწყობილობის ხმის პარამეტრები'};
 }
}
