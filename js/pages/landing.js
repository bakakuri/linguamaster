import {img} from '../core/data.js';
const landingTiles=[['lessons','კურსები'],['listen','აუდიო'],['games','ვარჯიშები'],['progress','პროგრესი']];
export function landing(){return `<main class="screen soft-page landing-screen">
 <div class="landing-hero">${img('hero1.png','LinguaOS — გოგონა და მსოფლიოს ღირსშესანიშნაობები')}<a href="#dashboard/home" class="hero-brand-link" aria-label="LinguaOS — მთავარი გვერდი"></a></div>
 <div class="welcome-body"><div class="welcome-headline"><h1>ისწავლე <span>უცხო ენები</span></h1><p>გახდი უფრო განათლებული!</p></div>
 <div class="landing-tiles">${landingTiles.map(([icon,name])=>`<button class="landing-tile" data-go="login" aria-label="${name} — დაწყება">${img(icon+'.png','')}<span>${name}</span></button>`).join('')}</div>
 <button class="gold-button landing-start" data-go="login">დაწყება <span class="arrow" aria-hidden="true">➜</span></button></div>
 </main>`}
