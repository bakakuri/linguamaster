import {createHash,createHmac,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
const hash=v=>createHash('sha256').update(v).digest('hex');
const random=()=>randomBytes(32).toString('hex');
const same=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)));
const LEVELS=new Set(['A1','A2','B1','B2','C1','C2']);
const LANGS=new Set(['de','en','fr','it','es']);
const fail=(status,message)=>({status,data:{message}});
const ok=data=>({status:200,data});
const publicAccount=a=>({name:a.name,email:a.email});
const validEmail=v=>typeof v==='string'&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const validPassword=v=>typeof v==='string'&&v.length>=12&&v.length<=128;
const passwordHash=async(password,salt)=>(await derive(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024})).toString('hex');
const now=()=>Date.now();
const newSession=()=>{const token=random();return {token,record:{digest:hash(token),expires:now()+8*60*60*1000}};};
const progress=a=>({completed:Object.values(a.lessons),learned:Object.values(a.words).filter(w=>w.learned).length,words:Object.values(a.words)});

// Invite-only migration pilot, deliberately isolated from the existing accounts.
// No calls to any previous backend. Public sign-up is not enabled.
export function createService(store,{invite,accountKey,clock=now}={}) {
  if(typeof invite!=='string'||invite.length<32||typeof accountKey!=='string'||accountKey.length<32) throw Error('Pilot secrets missing');
  const keyFor=email=>createHmac('sha256',accountKey).update(email).digest('hex');
  async function mutate(key,fn) {
    for(let i=0;i<4;i++){
      const row=await store.read(key);
      const change=await fn(row?.value??null);
      if(!change.write)return change.result;
      if(await store.write(key,change.write,row?.revision??null))return change.result;
    }
    return fail(409,'Concurrent update; retry');
  }
  async function sessionAction(token,action,body) {
    if(typeof token!=='string'||!/^([a-f0-9]{64})\.([a-f0-9]{64})$/.test(token))return fail(401,'Authentication required');
    const [key,secret]=token.split('.');
    return mutate(key,a=>{
      if(!a?.session||a.session.expires<=clock()||!same(a.session.digest,hash(secret)))return {result:fail(401,'Session expired')};
      if(action==='profile')return {result:ok(publicAccount(a))};
      if(action==='progress')return {result:ok(progress(a))};
      if(action==='logout'){a.session=null;return {write:a,result:ok({loggedOut:true})};}
      if(action==='completeLesson'){
        const {language,level,lesson}=body;
        if(!LANGS.has(language)||!LEVELS.has(level)||!Number.isInteger(lesson)||lesson<1||lesson>1000)return {result:fail(400,'Invalid lesson')};
        const id=language+':'+level+':'+lesson;
        if(!a.lessons[id]&&Object.keys(a.lessons).length>=2000)return {result:fail(409,'Pilot lesson limit')};
        a.lessons[id]??={language,level,lesson,completedAt:new Date(clock()).toISOString()};
      }else if(action==='reviewWord'){
        const {language,wordId,learned}=body;
        if(!LANGS.has(language)||typeof wordId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(wordId)||typeof learned!=='boolean')return {result:fail(400,'Invalid word')};
        const id=language+':'+wordId;
        if(!a.words[id]&&Object.keys(a.words).length>=5000)return {result:fail(409,'Pilot word limit')};
        a.words[id]={language,wordId,learned,reviewedAt:new Date(clock()).toISOString()};
      }else return {result:fail(400,'Unknown action')};
      return {write:a,result:ok(progress(a))};
    });
  }
  return async function run(body,token){
    if(!body||typeof body!=='object'||Array.isArray(body))return fail(400,'Invalid request');
    const {action}=body;
    if(action!=='register'&&action!=='login')return sessionAction(token,action,body);
    if(typeof body.invite!=='string'||body.invite.length>512||!same(body.invite,invite))return fail(403,'Pilot access required');
    if(!validEmail(body.email)||!validPassword(body.password))return fail(400,'Valid email and 12–128 character password required');
    const email=body.email.trim().toLowerCase();
    const key=keyFor(email);
    if(action==='register'){
      if(typeof body.name!=='string'||!body.name.trim()||body.name.trim().length>80)return fail(400,'Invalid name');
      const salt=random(), digest=await passwordHash(body.password,salt), session=newSession();
      const a={name:body.name.trim(),email,salt,digest,session:session.record,failed:0,lockedUntil:0,lessons:{},words:{}};
      if(!await store.write(key,a,null))return fail(409,'Account cannot be created');
      return ok({account:publicAccount(a),token:key+'.'+session.token});
    }
    return mutate(key,async a=>{
      if(!a){
        await passwordHash(body.password,hash(key));
        return {result:fail(401,'Invalid credentials')};
      }
      if(a.lockedUntil>clock())return {result:fail(429,'Try again later')};
      if(a.lockedUntil&&a.lockedUntil<=clock()){a.failed=0;a.lockedUntil=0;}
      const digest=await passwordHash(body.password,a.salt);
      if(!same(digest,a.digest)){
        a.failed=(a.failed||0)+1;
        if(a.failed>=5)a.lockedUntil=clock()+15*60*1000;
        return {write:a,result:fail(401,'Invalid credentials')};
      }
      const session=newSession();
      a.session=session.record;a.failed=0;a.lockedUntil=0;
      return {write:a,result:ok({account:publicAccount(a),token:key+'.'+session.token})};
    });
  };
}
