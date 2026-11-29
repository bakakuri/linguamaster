/* Browser-only acoustic characteristics; NOT a phoneme/accent or CEFR score. */
export function summarizeAudio(samples,sampleRate=16000){
 const frames=samples instanceof Float32Array?samples:Float32Array.from(samples||[]);
 if(!frames.length||sampleRate<=0)return {duration:0,voicedRatio:0,pauses:0,rms:0,clipping:0};
 const windowSize=Math.max(64,Math.round(sampleRate*.025));let framesCount=0,voiced=0,pauses=0,previousActive=false,sum=0,clip=0;
 for(let j=0;j<frames.length;j+=windowSize){let local=0,count=0;
  for(let i=j;i<Math.min(frames.length,j+windowSize);i++){const v=frames[i];local+=v*v;sum+=v*v;if(Math.abs(v)>.98)clip++;count++;}
  if(!count)continue;framesCount++;const active=Math.sqrt(local/count)>.018;
  if(active)voiced++;else if(previousActive)pauses++;previousActive=active;
 }
 return {duration:Number((frames.length/sampleRate).toFixed(2)),voicedRatio:Math.round(100*voiced/Math.max(1,framesCount)),
  pauses:Math.max(0,pauses-1),rms:Number(Math.sqrt(sum/frames.length).toFixed(4)),clipping:Math.round(100*clip/frames.length)};
}
export function acousticFeedback(report){
 if(report.duration<.4)return 'ჩანაწერი ძალიან მოკლეა; სცადე მთელი ფრაზა.';
 if(report.clipping>2)return 'მიკროფონი გადაიტვირთა — ოდნავ მოშორდი.';
 if(report.voicedRatio<15)return 'ხმა სუსტად დაფიქსირდა; უფრო მკაფიოდ წარმოთქვი.';
 if(report.pauses>6)return 'ხშირი პაუზებია — სცადე თანმიმდევრული რიტმი.';
 return 'ხმა დაფიქსირდა. ახლა შეადარე წარმოთქმული ტექსტი ნიმუშს.';
}
let stream=null,ctx=null,source=null,processor=null,frames=[],rate=16000,owner=null,startAt=0,stopTimer=null;
export function isRecording(){return !!stream}
export async function startAcousticCapture(sessionKey){
 if(stream)throw Error('ჩაწერა უკვე მიმდინარეობს');
 if(!navigator.mediaDevices?.getUserMedia)throw Error('მიკროფონი ამ ბრაუზერში მიუწვდომელია');
 const newStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Web Audio API მიუწვდომელია');
  const context=new Audio();await context.resume();ctx=context;stream=newStream;rate=context.sampleRate;owner=sessionKey;frames=[];startAt=Date.now();
  source=context.createMediaStreamSource(newStream);processor=context.createScriptProcessor(2048,1,1);
  processor.onaudioprocess=e=>{if(frames.length>=160)return;frames.push(new Float32Array(e.inputBuffer.getChannelData(0)));};
  source.connect(processor);processor.connect(context.destination);
  // Privacy guard: never leave the microphone active indefinitely.
  stopTimer=setTimeout(async()=>{if(owner!==sessionKey)return;
   const report=await stopAcousticCapture(sessionKey);
   if(typeof document!=='undefined')document.dispatchEvent(new CustomEvent('linguaos-acoustic-timeout',{detail:{sessionKey,report}}));
  },15000);
 }catch(error){newStream.getTracks().forEach(t=>t.stop());stream=null;if(ctx)await ctx.close().catch(()=>{});ctx=null;throw error}
 return {recording:true};
}
export async function stopAcousticCapture(sessionKey){
 if(!stream)return null;
 if(stopTimer){clearTimeout(stopTimer);stopTimer=null;}
 const active=owner===sessionKey,parts=frames;const sr=rate;frames=[];owner=null;
 processor?.disconnect();source?.disconnect();stream.getTracks().forEach(t=>t.stop());stream=null;
 if(ctx)await ctx.close().catch(()=>{});ctx=null;processor=null;source=null;
 if(!active)return null;
 const total=parts.reduce((n,x)=>n+x.length,0),samples=new Float32Array(total);let offset=0;
 for(const p of parts){samples.set(p,offset);offset+=p.length}
 const result=summarizeAudio(samples,sr);return {...result,feedback:acousticFeedback(result)};
}
export async function cancelAcousticCapture(){return stopAcousticCapture('cancel')}
