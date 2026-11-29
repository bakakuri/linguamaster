import {isRecoveryMode} from '../core/supabase.js';
import {img} from '../core/data.js';
const pictograms={user:'user',email:'email',pass:'lock'};
function inputField(id,label,type,placeholder,auto){
 const icon=pictograms[id==='name'?'user':id==='email'?'email':'pass'];const pass=type==='password';
 return `<label class="field"><span class="field-label">${label}</span><span class="input-wrap"><span class="field-pictogram" aria-hidden="true">${img(icon+'.png','')}</span><input name="${id}" type="${type}" autocomplete="${auto}" placeholder="${placeholder}" required ${pass?'minlength="8"':''}>${pass?`<button class="reveal" type="button" data-reveal="${id}" aria-label="პაროლის ჩვენება" title="პაროლის ჩვენება">${img('eye.png','')}</button>`:''}</span></label>`;
}
export function authPage(mode='login',email=''){
 const isReg=mode==='register',reset=mode==='reset',showTitle=isReg||reset;
 const recovering=reset&&isRecoveryMode();
 let fields=isReg?inputField('name','მომხმარებლის სახელი','text','შენი სახელი','name'):'';
 if(!recovering)fields+=inputField('email','ელფოსტა','email','ელ.ფოსტა','email');
 if(!reset||recovering)fields+=inputField('password','პაროლი','password','მინიმუმ 8 სიმბოლო',isReg||recovering?'new-password':'current-password');
 if(isReg||recovering)fields+=inputField('confirm','გაიმეორე პაროლი','password','გაიმეორე პაროლი','new-password');
 let title=isReg?'რეგისტრაცია':reset?'პაროლის აღდგენა':'',btn=isReg?'რეგისტრაცია':reset?(recovering?'პაროლის შეცვლა':'აღდგენის წერილის გაგზავნა'):'შესვლა';
 return `<main class="screen soft-page auth-screen ${isReg?'reg-screen':''} ${reset?'reset-screen':''}">
 ${img((isReg?'hero3':reset?'hero3':'hero2')+'.png','LinguaOS — ენების შემსწავლელი პლატფორმა',`auth-hero ${isReg||reset?'reg-hero':'login-hero'}`)}<a href="#dashboard/home" class="auth-brand-link" aria-label="LinguaOS — მთავარი გვერდი"></a>
 <section class="auth-panel">${showTitle?`<h1 class="auth-page-title">${title}</h1>`:''}
 ${reset?`<p class="auth-description">${recovering?'შეიყვანე ახალი პაროლი.':'ელფოსტაზე გამოგიგზავნით პაროლის აღდგენის ბმულს.'}</p>`:''}
 <form id="auth-form" data-mode="${mode}">${fields}<p class="auth-message" role="alert" id="auth-message"></p><button class="gold-button auth-submit" type="submit">${btn} <span class="arrow" aria-hidden="true">➜</span></button></form>
 <div class="auth-links">${mode==='login'?'<button class="plain-link" data-go="reset">პაროლის აღდგენა?</button><div class="auth-or">ან</div><button class="plain-link" data-go="register">რეგისტრაცია</button>':`<button class="plain-link" data-go="login">უკან შესვლაზე</button>`}</div>
 <p class="auth-demo-note">ანგარიში დაცულია Supabase Auth-ით. შესაძლოა საჭირო იყოს ელფოსტის დადასტურება.</p></section><div class="auth-corner-leaves"></div></main>`;
}
