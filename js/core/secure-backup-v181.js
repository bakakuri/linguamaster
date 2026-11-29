/* Encrypted learner export. Does not expose server-side or other-user data.
   Import only restores this module's private IndexedDB snapshot; never replays remote mutations. */
const encoder=new TextEncoder(),decoder=new TextDecoder();
const b64=bytes=>btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''));
const unb64=text=>Uint8Array.from(atob(text),x=>x.charCodeAt(0));
export async function encryptBackup(content,passphrase){
 if(typeof passphrase!=='string'||passphrase.length<12)throw Error('სარეზერვო პაროლი მინიმუმ 12 სიმბოლო უნდა იყოს');
 if(!crypto?.subtle)throw Error('HTTPS აუცილებელია უსაფრთხო ექსპორტისთვის');
 const raw=JSON.stringify(content);if(raw.length>2_000_000)throw Error('Backup too large');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const root=await crypto.subtle.importKey('raw',encoder.encode(passphrase),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},root,{name:'AES-GCM',length:256},false,['encrypt']);
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(raw));
 return {format:'linguaos-encrypted-learner-backup',version:1,kdf:'PBKDF2-SHA256',iterations:250000,cipher:'AES-256-GCM',salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(cipher))};
}
export async function decryptBackup(archive,passphrase){
 if(!archive||archive.format!=='linguaos-encrypted-learner-backup'||archive.version!==1||archive.iterations!==250000)throw Error('ეს არ არის მხარდაჭერილი LinguaOS Backup');
 const salt=unb64(archive.salt),iv=unb64(archive.iv),data=unb64(archive.data);
 if(salt.length!==16||iv.length!==12||data.length>3_000_000)throw Error('არქივის ფორმატი არასწორია');
 const root=await crypto.subtle.importKey('raw',encoder.encode(passphrase),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:archive.iterations,hash:'SHA-256'},root,{name:'AES-GCM',length:256},false,['decrypt']);
 let bytes;try{bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data)}catch{throw Error('პაროლი არასწორია ან ფაილი დაზიანებულია')}
 const result=JSON.parse(decoder.decode(bytes));
 if(result?.schema!=='linguaos-learning-snapshot-v182'||typeof result.owner!=='string'||!result.language)throw Error('სასწავლო არქივის სტრუქტურა არასწორია');
 if(result.plan && (!Array.isArray(result.plan.review)||!Array.isArray(result.plan.newWords)||!['A1','A2','B1','B2','C1','C2'].includes(result.plan.level)))throw Error('Backup-ის სასწავლო გეგმა დაზიანებულია');
 return result;
}
export function triggerEncryptedDownload(archive){
 const blob=new Blob([JSON.stringify(archive)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;
 a.download='linguaos-learning-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
