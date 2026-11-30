export const A='assets/';
export const features=[
 {id:'lessons',label:'გაკვეთილები',icon:'lessons'},
 {id:'coach',label:'ჩემი გეგმა',icon:'lessons-calendar'},
 {id:'words',label:'ლექსიკა',icon:'words'},
 {id:'games',label:'ვარჯიშები',icon:'games'},
 {id:'trophy',label:'მიღწევები',icon:'trophy'},
 {id:'profile',label:'პროფილი',icon:'user'},
 {id:'chat',label:'ჩათი',icon:'chat'},
 {id:'progress',label:'პროგრესი',icon:'progress'},
 {id:'listen',label:'მოსმენა',icon:'listen'},
 {id:'speak',label:'საუბარი',icon:'speak'},
 {id:'grammar',label:'გრამატიკა',icon:'grammar'},
 {id:'quiz',label:'ქვიზი',icon:'quiz'},
 {id:'goal',label:'დღიური მიზანი',icon:'goal'},
 {id:'settings',label:'პარამეტრები',icon:'settings'}
];
export const languages=[
 {code:'de',label:'გერმანული',city:'city-de.jpg',word:'Hallo',translation:'გამარჯობა',phrase:'Guten Morgen!',phraseKa:'დილა მშვიდობისა!',grammar:'Ich bin — მე ვარ'},
 {code:'en',label:'ინგლისური',city:'city-en.jpg',word:'Hello',translation:'გამარჯობა',phrase:'Good morning!',phraseKa:'დილა მშვიდობისა!',grammar:'I am — მე ვარ'},
 {code:'es',label:'ესპანური',city:'city-es.jpg',word:'Hola',translation:'გამარჯობა',phrase:'¡Buenos días!',phraseKa:'დილა მშვიდობისა!',grammar:'Yo soy — მე ვარ'},
 {code:'fr',label:'ფრანგული',city:'city-fr.jpg',word:'Bonjour',translation:'გამარჯობა',phrase:'Bonjour !',phraseKa:'დილა მშვიდობისა!',grammar:'Je suis — მე ვარ'},
 {code:'it',label:'იტალიური',city:'city-it.jpg',word:'Ciao',translation:'გამარჯობა',phrase:'Buongiorno!',phraseKa:'დილა მშვიდობისა!',grammar:'Io sono — მე ვარ'}
];
export const img=(name,alt='',className='')=>`<img src="${A}${name}" alt="${alt}" class="${className}" loading="lazy">`;
export const logo=()=>`<a class="logo-lockup brand-link" href="#dashboard/home" aria-label="LinguaOS — მთავარ გვერდზე გადასვლა">${img('brand-mark.png','ლოგო', '')}<span class="brand-text">Lingua<span>OS</span></span></a>`;
export const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
