const $=id=>document.getElementById(id);
let token=null,busy=false;
async function request(body){
  const res=await fetch('/api/standalone',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok)throw Error(data.message||'მოთხოვნა ვერ შესრულდა');
  return data;
}
function show(data){$('progress').textContent='დასრულებული გაკვეთილები: '+data.completed.length+' · ნასწავლი სიტყვები: '+data.learned;}
async function task(fn){if(busy)return;busy=true;$('status').textContent='';try{await fn();}catch(e){$('status').textContent=e.message;}finally{busy=false;}}
$('auth').addEventListener('submit',e=>{e.preventDefault();const fields=Object.fromEntries(new FormData(e.target));const action=e.submitter?.value||'login';
 task(async()=>{const data=await request({...fields,action});token=data.token;$('account').textContent=data.account.name; e.target.reset();$('auth').hidden=true;$('dashboard').hidden=false;show(await request({action:'progress'}));});
});
$('lesson').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);task(async()=>show(await request({action:'completeLesson',language:'de',level:f.get('level'),lesson:Number(f.get('lesson'))})));});
$('logout').addEventListener('click',()=>task(async()=>{await request({action:'logout'});token=null;$('dashboard').hidden=true;$('auth').hidden=false;}));
