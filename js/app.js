/* LinguaMaster — single-page app, no backend. Progress is saved in localStorage. */
(function () {
  'use strict';
  const D = window.LM_DATA;
  const $app = document.getElementById('app');
  const $tab = document.getElementById('tabbar');
  const KEY = 'linguamaster.v1';

  /* ---------- state ---------- */
  const today = () => new Date().toISOString().slice(0, 10);
  const defaults = () => ({
    onboarded: false, user: null, lang: 'de', level: 'A1',
    lessonsDone: [], steps: {}, learned: [], hard: [], srs: {},
    xp: 0, streak: 0, lastDay: null, days: {}, bestTest: 0, lastTest: null,
    spoken: 0, listened: 0, tests: 0, answers: { right: 0, total: 0 },
    settings: { sound: true, notifications: true, dailyGoal: 10, rate: 0.9 }
  });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { S = defaults(); }
  S.settings = Object.assign(defaults().settings, S.settings);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } };

  function day(d = today()) {
    if (!S.days[d]) S.days[d] = { xp: 0, words: 0, exercises: 0, listens: 0, minutes: 0 };
    return S.days[d];
  }
  function touchStreak() {
    const t = today();
    if (S.lastDay === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak = S.lastDay === y ? S.streak + 1 : 1;
    S.lastDay = t;
  }
  function addXp(n) { touchStreak(); S.xp += n; day().xp += n; checkAchievements(); save(); }

  // count active minutes while the page is visible
  setInterval(() => { if (document.visibilityState === 'visible' && S.user) { day().minutes += 1; save(); } }, 60000);

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = () => D.LANGS[S.lang];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lesson = id => D.LESSONS.find(l => l.id === +id) || D.LESSONS[0];
  const wkey = (lid, i) => `${S.lang}:${lid}:${i}`;
  const allWords = () => D.LESSONS.flatMap(l => l.words.map((w, i) => ({ ...w, lid: l.id, i, key: wkey(l.id, i) })));
  const isUnlocked = id => id === 1 || S.lessonsDone.includes(`${S.lang}:${id - 1}`);
  const isDone = id => S.lessonsDone.includes(`${S.lang}:${id}`);
  const langLessonsDone = () => S.lessonsDone.filter(k => k.startsWith(S.lang + ':')).length;
  const langLearned = () => S.learned.filter(k => k.startsWith(S.lang + ':')).length;
  const totalWords = () => D.LESSONS.reduce((n, l) => n + l.words.length, 0);
  const pct = () => Math.round((langLessonsDone() / D.LESSONS.length) * 100);
  const wordImg = w => (w.ka === 'ვაშლი' ? 'img/apple.png' : w.ka === 'კაფე' ? 'img/cafe.png' : w.ka === 'სტუდენტი' ? 'img/student_hero.png' : null);

  const ICON = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    speaker: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    google: '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.5-5.2l-6.2-5.3A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H24v8h11.3a12 12 0 0 1-4 5.5l6.2 5.3C41.4 35.8 44 30.4 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>',
    apple: '<svg viewBox="0 0 24 24"><path fill="#000" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9s-2-.9-3.4-.9A5 5 0 0 0 3.3 9.3c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6s1.8-.8 3.3-.8 2 .8 3.3.8 2.2-1.3 3-2.5a10 10 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.4-4.2zM13.9 5c.7-.9 1.2-2 1-3.2-1 .1-2.2.7-2.9 1.5-.7.7-1.2 1.9-1.1 3.1 1.1.1 2.3-.6 3-1.4z"/></svg>'
  };

  function topbar(title, back = 'history', right = '') {
    const b = back ? `<button class="back" data-back="${back}" aria-label="უკან">${ICON.back}</button>` : '';
    return `<header class="topbar">${b}<h1>${title}</h1>${right}</header>`;
  }
  function toast(msg) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }
  function confetti() {
    const c = document.createElement('div'); c.className = 'confetti';
    const colors = ['#fcd34d', '#7c3aed', '#22c55e', '#f472b6', '#60a5fa'];
    for (let i = 0; i < 60; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.5 + 's';
      c.appendChild(p);
    }
    document.body.appendChild(c); setTimeout(() => c.remove(), 2400);
  }
  function speak(text, lang = L().tts, onend) {
    if (!('speechSynthesis' in window)) { toast('ბრაუზერს ხმის ფუნქცია არ აქვს'); onend && onend(); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/^(der|die|das|le|la|l'|el|il|lo) /i, m => m));
    u.lang = lang; u.rate = S.settings.rate;
    const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  function ring(p, label = '') {
    const r = 62, c = 2 * Math.PI * r;
    return `<div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="${r}" fill="none" stroke="#ede9fe" stroke-width="14"/>
      <circle cx="75" cy="75" r="${r}" fill="none" stroke="url(#g)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}"/>
      <defs><linearGradient id="g"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#16a34a"/></linearGradient></defs></svg>
      <div class="val"><div>${p}%${label ? `<small>${label}</small>` : ''}</div></div></div>`;
  }

  /* ---------- SRS (Leitner boxes) ---------- */
  const BOX_DAYS = [0, 1, 3, 7, 14, 30];
  function grade(key, ok) {
    const it = S.srs[key] || { box: 0 };
    it.box = ok ? Math.min(it.box + 1, BOX_DAYS.length - 1) : 1;
    it.due = new Date(Date.now() + BOX_DAYS[it.box] * 864e5).toISOString().slice(0, 10);
    S.srs[key] = it;
  }
  const dueWords = () => allWords().filter(w => S.srs[w.key] && S.srs[w.key].due <= today());

  /* ---------- achievements ---------- */
  function checkAchievements() {
    S.unlocked = S.unlocked || [];
    const snap = { ...S, learned: S.learned };
    D.ACHIEVEMENTS.forEach(a => {
      if (!S.unlocked.includes(a.id) && a.test(snap)) {
        S.unlocked.push(a.id);
        setTimeout(() => { toast('🏆 ახალი მიღწევა: ' + a.title); confetti(); }, 300);
      }
    });
  }

  /* ---------- quiz engine (shared by exercise, test, review) ---------- */
  function vocabQ(w, reverse) {
    const pool = allWords().filter(x => x.key !== w.key && x.pos === w.pos);
    const others = shuffle(pool.length >= 2 ? pool : allWords().filter(x => x.key !== w.key)).slice(0, 2);
    if (reverse) return { cat: 'reading', prompt: `როგორ იქნება „${w.ka}“?`, a: w[S.lang], opts: shuffle([w[S.lang], ...others.map(o => o[S.lang])]), key: w.key };
    return { cat: 'vocab', prompt: `რას ნიშნავს „${w[S.lang]}“?`, a: w.ka, opts: shuffle([w.ka, ...others.map(o => o.ka)]), key: w.key, say: w[S.lang] };
  }
  function gapQ(g) { return { cat: 'grammar', prompt: 'შეავსე გამოტოვებული ადგილი:', sentence: g[0], a: g[1], opts: shuffle(g[2]) }; }
  function listenQ(w) {
    const others = shuffle(allWords().filter(x => x.key !== w.key)).slice(0, 2);
    return { cat: 'listening', prompt: 'მოუსმინე და აირჩიე თარგმანი:', listen: w[S.lang], a: w.ka, opts: shuffle([w.ka, ...others.map(o => o.ka)]), key: w.key };
  }

  function runQuiz({ title, questions, onFinish, backTo }) {
    let i = 0, right = 0;
    const cats = {};
    function show() {
      const q = questions[i];
      $app.innerHTML = `<section class="screen">
        ${topbar(`${title} · ${i + 1}/${questions.length}`, backTo)}
        <div class="bar yellow"><i style="width:${(i / questions.length) * 100}%"></i></div>
        <div class="muted">${q.prompt}</div>
        ${q.sentence ? `<div class="prompt">${esc(q.sentence).replace('___', '<span style="color:var(--purple-600)">_____</span>')}</div>` : ''}
        ${q.listen ? `<div class="card center"><button class="mic" id="qplay" aria-label="მოსმენა" style="width:80px;height:80px">${ICON.speaker.replace('<svg', '<svg style="fill:#fff;width:36px"')}</button><div class="small muted" style="margin-top:8px">დააჭირე მოსასმენად</div></div>` : ''}
        ${q.say ? `<div class="row"><div class="prompt grow">${esc(q.say)}</div><button class="say" id="qsay" aria-label="მოსმენა">${ICON.speaker}</button></div>` : ''}
        <div class="list" id="opts">${q.opts.map(o => `<button class="answer" data-o="${esc(o)}"><span class="radio"></span>${esc(o)}</button>`).join('')}</div>
        <div id="fb"></div><div class="spacer"></div>
        <button class="btn" id="next" disabled>შემდეგი <span class="arrow">→</span></button>
      </section>`;
      if (q.listen) { const p = () => speak(q.listen); document.getElementById('qplay').onclick = p; setTimeout(p, 300); }
      if (q.say) document.getElementById('qsay').onclick = () => speak(q.say);
      let answered = false;
      document.getElementById('opts').onclick = e => {
        const b = e.target.closest('.answer'); if (!b || answered) return;
        answered = true;
        const ok = b.dataset.o === q.a;
        cats[q.cat] = cats[q.cat] || { right: 0, total: 0 };
        cats[q.cat].total++; S.answers.total++;
        if (ok) { right++; cats[q.cat].right++; S.answers.right++; }
        if (q.key) grade(q.key, ok);
        document.querySelectorAll('.answer').forEach(x => { if (x.dataset.o === q.a) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        document.getElementById('fb').innerHTML = ok
          ? `<div class="feedback ok"><b>სწორია!</b> +5 XP</div>`
          : `<div class="feedback bad"><b>არასწორია.</b> სწორი პასუხი: ${esc(q.a)}</div>`;
        if (ok && S.settings.sound) beep(true); else if (S.settings.sound) beep(false);
        addXp(ok ? 5 : 0);
        const n = document.getElementById('next'); n.disabled = false;
        if (i === questions.length - 1) n.innerHTML = 'დასრულება ✓';
      };
      document.getElementById('next').onclick = () => { i++; i < questions.length ? show() : onFinish({ right, total: questions.length, cats }); };
    }
    show();
  }

  let actx;
  function beep(ok) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = ok ? 880 : 220;
      g.gain.setValueAtTime(0.08, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.25);
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.25);
      if (ok) { const o2 = actx.createOscillator(); o2.frequency.value = 1320; o2.connect(g); o2.start(actx.currentTime + 0.08); o2.stop(actx.currentTime + 0.25); }
    } catch (e) { /* audio blocked */ }
  }

  function markStep(lid, step) {
    if (!lid) return;
    const k = `${S.lang}:${lid}`;
    S.steps[k] = S.steps[k] || [];
    if (!S.steps[k].includes(step)) S.steps[k].push(step);
    if (['words', 'grammar', 'exercise', 'listening'].every(s => S.steps[k].includes(s)) && !S.lessonsDone.includes(k)) {
      S.lessonsDone.push(k); addXp(50); confetti(); toast('🎉 გაკვეთილი დასრულებულია! +50 XP');
    }
    save();
  }
  const stepDone = (lid, step) => (S.steps[`${S.lang}:${lid}`] || []).includes(step);

  /* ---------- screens ---------- */
  const R = {};

  R.welcome = () => `<section class="screen welcome" style="position:relative">
      <div><img class="logo" src="img/open_book.png" alt=""><h1>LinguaMaster</h1>
      <p class="lead">ისწავლე უცხოური ენები<br>მარტივად და ეფექტურად</p></div>
      <div style="position:relative"><img class="hero" src="img/student_hero.png" alt="სტუდენტი"><img class="flag-float" src="img/flags/de.png" alt=""></div>
      <div class="list"><a class="btn" href="#/onboarding/1">დაიწყე ახლა <span class="arrow">→</span></a>
      <a class="link" href="#/login">უკვე გაქვს ანგარიში? შესვლა</a></div>
    </section>`;

  R.onboarding = n => {
    const pages = [
      { img: 'img/target.png', title: 'ისწავლე ენები შენი ტემპით', items: ['ინტერაქტიული გაკვეთილები', 'ლექსიკა და გრამატიკა', 'სავარჯიშოები და ტესტები'] },
      { img: 'img/trophy.png', title: 'მიაღწიე რეალურ შედეგებს', items: ['CEFR დონეები (A1 – C2)', 'პროგრესი და მიღწევები', 'ყოველდღიური სერია და XP'] }
    ];
    const p = pages[(+n || 1) - 1];
    const next = +n === 1 ? '#/onboarding/2' : '#/language';
    return `<section class="screen onb">
      <div class="row between"><span></span><a class="link" href="#/language">გამოტოვება</a></div>
      <div><img class="art" src="${p.img}" alt=""><h2>${p.title}</h2></div>
      <div class="checks">${p.items.map(t => `<div>${t}</div>`).join('')}</div>
      <div class="dots"><i class="${+n === 1 ? 'on' : ''}"></i><i class="${+n === 2 ? 'on' : ''}"></i><i></i></div>
      <a class="btn" href="${next}">შემდეგი <span class="arrow">→</span></a>
    </section>`;
  };

  R.language = () => {
    const first = !S.user;
    return `<section class="screen">
      ${topbar('აირჩიე სასწავლო ენა', first ? '#/onboarding/2' : 'history')}
      <p class="muted" style="margin:0">ყველა კურსი ქართულ ენაზეა ახსნილი.</p>
      <div class="list" id="langs">${Object.entries(D.LANGS).map(([k, l]) => `
        <button class="opt ${S.lang === k ? 'sel' : ''}" data-l="${k}"><img class="flag" src="${l.flag}" alt=""><div class="grow"><div class="t">${l.name}</div><div class="s">${l.native}</div></div><span class="radio"></span></button>`).join('')}</div>
      <div class="spacer"></div>
      <button class="btn" id="go">გაგრძელება <span class="arrow">→</span></button>
    </section>`;
  };
  R.language.mount = () => {
    document.getElementById('langs').onclick = e => {
      const b = e.target.closest('.opt'); if (!b) return;
      document.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b));
      S.lang = b.dataset.l; save();
    };
    document.getElementById('go').onclick = () => { S.onboarded = true; save(); go(S.user ? '#/home' : '#/login'); };
  };

  R.login = mode => {
    const reg = mode === 'register';
    return `<section class="screen">
      ${topbar(reg ? 'რეგისტრაცია' : 'შესვლა', 'history')}
      <div class="center"><img src="img/open_book.png" alt="" style="width:64px;margin:0 auto"></div>
      <form class="list" id="f" novalidate>
        ${reg ? `<label class="field">${ICON.user}<input name="name" placeholder="სრული სახელი" autocomplete="name" required></label>` : ''}
        <label class="field">${ICON.mail}<input name="email" type="email" placeholder="ელ. ფოსტა" autocomplete="email" required></label>
        <label class="field">${ICON.lock}<input name="pass" type="password" placeholder="პაროლი" autocomplete="${reg ? 'new-password' : 'current-password'}" required minlength="6"><button type="button" id="eye" aria-label="პაროლის ჩვენება">${ICON.eye}</button></label>
        <div class="row between small"><label class="check-row"><input type="checkbox" checked> დამიმახსოვრე</label>${reg ? '' : '<a class="link small" href="#/login" id="forgot">დაგავიწყდა პაროლი?</a>'}</div>
        <div class="error" id="err"></div>
        <button class="btn">${reg ? 'რეგისტრაცია' : 'შესვლა'}</button>
      </form>
      <div class="divider">ან შედი სწრაფად</div>
      <button class="social" data-guest>${ICON.google} Google-ით შესვლა</button>
      <button class="social" data-guest>${ICON.apple} Apple-ით შესვლა</button>
      <a class="link" href="${reg ? '#/login' : '#/login/register'}">${reg ? 'უკვე გაქვს ანგარიში? შესვლა' : 'არ გაქვს ანგარიში? რეგისტრაცია'}</a>
      <p class="small muted center" style="margin:0">სერვერი არ გამოიყენება: ანგარიში და პროგრესი ინახება მხოლოდ ამ ბრაუზერში.</p>
    </section>`;
  };
  R.login.mount = mode => {
    const f = document.getElementById('f');
    document.getElementById('eye').onclick = () => { const p = f.pass; p.type = p.type === 'password' ? 'text' : 'password'; };
    const forgot = document.getElementById('forgot');
    if (forgot) forgot.onclick = e => { e.preventDefault(); toast('პაროლი ამ ბრაუზერშია: შეიყვანე ნებისმიერი 6+ სიმბოლო'); };
    f.onsubmit = e => {
      e.preventDefault();
      const email = f.email.value.trim(), pass = f.pass.value;
      const err = document.getElementById('err');
      if (mode === 'register' && !f.name.value.trim()) return (err.textContent = 'შეიყვანე სახელი');
      if (!/^\S+@\S+\.\S+$/.test(email)) return (err.textContent = 'ელ. ფოსტა არასწორია');
      if (pass.length < 6) return (err.textContent = 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო');
      const name = mode === 'register' ? f.name.value.trim() : (S.user && S.user.email === email ? S.user.name : email.split('@')[0]);
      S.user = { name, email, since: (S.user && S.user.since) || today() };
      touchStreak(); save(); go('#/home');
    };
    document.querySelectorAll('[data-guest]').forEach(b => b.onclick = () => {
      S.user = S.user || { name: 'სტუმარი', email: '', since: today() };
      touchStreak(); save(); toast('შეხვედი როგორც ' + S.user.name); go('#/home');
    });
  };

  function dailyTasks() {
    const d = day(), goal = S.settings.dailyGoal;
    return [
      { t: `ისწავლე ${goal} სიტყვა`, done: d.words >= goal, p: `${Math.min(d.words, goal)}/${goal}`, href: '#/vocab/' + nextLesson() },
      { t: 'გააკეთე 1 სავარჯიშო', done: d.exercises >= 1, p: `${Math.min(d.exercises, 1)}/1`, href: '#/exercise/0' },
      { t: 'მოისმინე აუდიო', done: d.listens >= 1, p: `${Math.min(d.listens, 1)}/1`, href: '#/listening/0' }
    ];
  }
  const nextLesson = () => (D.LESSONS.find(l => !isDone(l.id)) || D.LESSONS[D.LESSONS.length - 1]).id;

  R.home = () => {
    const nl = lesson(nextLesson());
    const tasks = dailyTasks();
    const firstName = esc((S.user && S.user.name || 'მეგობარო').split(' ')[0]);
    return `<section class="screen">
      <header class="topbar"><div class="brand grow"><img src="img/open_book.png" alt="">LinguaMaster</div>
        <a class="icon-btn" href="#/achievements" aria-label="მიღწევები">${ICON.bell}${tasks.every(t => t.done) ? '' : '<span class="dot"></span>'}</a></header>
      <div class="row between"><div class="h2" style="font-size:21px">გამარჯობა, ${firstName}! 👋</div><span class="pill">🔥 ${S.streak} დღე</span></div>
      <a class="card purple course-card" href="#/map"><img class="flag" src="${L().flag}" alt=""><div class="grow"><b>${L().name} (${L().native})</b><div class="small" style="opacity:.85">${S.level} დონე</div></div><span style="font-size:24px">›</span></a>
      <div class="card"><div class="row between small"><b>კურსის პროგრესი</b><b style="color:var(--purple-600)">${pct()}%</b></div><div class="bar" style="margin-top:8px"><i style="width:${pct()}%"></i></div></div>
      <a class="card continue" href="#/lesson/${nl.id}"><img class="thumb" src="${nl.img}" alt=""><div class="grow"><div class="small muted">გააგრძელე გაკვეთილი</div><b>გაკვეთილი ${nl.id}</b><div class="small">„${nl.title}“</div></div><span class="play">${ICON.play}</span></a>
      <div class="h2">დღის ამოცანები</div>
      <div class="card" style="padding:4px 14px">${tasks.map(t => `<a class="task ${t.done ? 'done' : ''}" href="${t.href}" style="text-decoration:none;color:inherit"><span class="grow">${t.t}</span><span class="small muted">${t.p}</span><span class="tick"></span></a>`).join('')}</div>
      <div class="grid3">
        <a class="tile" href="#/review"><img src="img/flashcards.png" alt="">გამეორება<b>${dueWords().length}</b></a>
        <a class="tile" href="#/speaking/0"><img src="img/microphone.png" alt="">საუბარი</a>
        <a class="tile" href="#/dialogue/0"><img src="img/dialogue_characters.png" alt="">დიალოგი</a>
      </div>
    </section>`;
  };

  R.courses = () => `<section class="screen">
      ${topbar('კურსები', null)}
      <div class="list">${Object.entries(D.LANGS).map(([k, l]) => {
        const done = S.lessonsDone.filter(x => x.startsWith(k + ':')).length;
        return `<a class="lang-card ${S.lang === k ? 'active' : ''}" href="#/pick/${k}"><div class="banner"><img src="${l.flag}" alt=""></div>
        <div class="grow"><b>${l.name}</b><div class="small muted">${l.native}</div><div class="small muted">A1 – C2 · ${D.LESSONS.length} გაკვეთილი</div>
        <div class="bar" style="margin-top:6px;height:6px"><i style="width:${Math.round(done / D.LESSONS.length * 100)}%"></i></div></div><span class="chev">›</span></a>`;
      }).join('')}</div>
    </section>`;

  R.pick = k => { if (D.LANGS[k]) { S.lang = k; save(); } go('#/map', true); return ''; };

  R.map = () => {
    const nodes = D.LESSONS.map((l, idx) => {
      const done = isDone(l.id), open = isUnlocked(l.id);
      const cls = done ? 'done' : open ? '' : 'locked';
      return `<a class="node ${idx % 2 ? 'r' : 'l'} ${cls}" href="${open ? '#/lesson/' + l.id : '#/map'}" data-locked="${!open}">
        <span class="circle">${done ? '✓' : open ? l.id : '<img src="img/padlock.png" alt="დაბლოკილი">'}</span><span class="lbl">${l.id}. ${l.title}</span></a>`;
    }).join('');
    return `<section class="screen">
      ${topbar(`${L().name} · კურსის რუკა`, '#/courses')}
      <div class="levels" id="levels">${D.LEVELS.map(lv => `<button class="${lv.id === 'A1' ? 'on' : 'lock'}" data-lv="${lv.id}" title="${lv.name}">${lv.id}</button>`).join('')}</div>
      <div class="map"><svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M30 4 C 90 14, 90 18, 70 22 S 10 34, 30 40 S 90 54, 70 60 S 10 74, 30 80 S 90 92, 70 98" fill="none" stroke="#d6c9f5" stroke-width="5" stroke-dasharray="1 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${nodes}</div>
      <div class="card yellow row"><img src="img/trophy.png" alt="" style="width:44px"><div class="grow small"><b>A1 დონე: ${langLessonsDone()}/${D.LESSONS.length}</b><br>დაასრულე ყველა გაკვეთილი და ჩააბარე საბოლოო ტესტი.</div><a class="btn small" href="#/test">ტესტი</a></div>
    </section>`;
  };
  R.map.mount = () => {
    document.getElementById('levels').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.lv !== 'A1') toast(`${b.dataset.lv} დონე მალე დაემატება — ჯერ A1 დაასრულე`); };
    document.querySelectorAll('.node[data-locked="true"]').forEach(n => n.onclick = e => { e.preventDefault(); toast('ჯერ წინა გაკვეთილი დაასრულე'); });
  };

  R.lesson = id => {
    const l = lesson(id);
    if (!isUnlocked(l.id)) { setTimeout(() => toast('ეს გაკვეთილი ჯერ დაბლოკილია'), 50); return R.map(); }
    const steps = [
      ['words', `ახალი სიტყვები (${l.words.length})`, 'img/flashcards.png', '#/vocab/' + l.id],
      ['grammar', `გრამატიკა (${D.GRAMMAR[S.lang].title.split(' – ')[0]})`, 'img/open_book.png', '#/grammar/' + l.id],
      ['exercise', 'სავარჯიშოები (5)', 'img/test_clipboard.png', '#/exercise/' + l.id],
      ['listening', 'აუდიო მოსმენა', 'img/headphones.png', '#/listening/' + l.id]
    ];
    const next = steps.find(s => !stepDone(l.id, s[0])) || steps[0];
    return `<section class="screen">
      ${topbar(`${S.level} · გაკვეთილი ${l.id}`, '#/map')}
      <div class="lesson-hero"><img src="${l.img}" alt=""></div>
      <div class="h2" style="font-size:21px">${l.title}</div>
      <div class="muted small">გაკვეთილის შინაარსი</div>
      <div class="list">${steps.map(s => `<a class="step ${stepDone(l.id, s[0]) ? 'done' : ''}" href="${s[3]}"><span class="ic"><img src="${s[2]}" alt=""></span><span class="grow">${s[1]}</span>${stepDone(l.id, s[0]) ? '<span style="color:var(--green);font-weight:900">✓</span>' : '<span class="chev">›</span>'}</a>`).join('')}</div>
      <div class="spacer"></div>
      <a class="btn" href="${next[3]}">${isDone(l.id) ? 'გაიმეორე' : 'დაწყება'} ▶</a>
    </section>`;
  };

  R.vocab = id => `<section class="screen" id="vs"></section>`;
  R.vocab.mount = id => {
    const l = lesson(id);
    const words = l.words.map((w, i) => ({ ...w, key: wkey(l.id, i) }));
    flashSession({ title: 'ლექსიკა', words, back: '#/lesson/' + l.id, onDone: () => { markStep(l.id, 'words'); go('#/lesson/' + l.id); } });
  };

  function flashSession({ title, words, back, onDone }) {
    let i = 0;
    const host = document.querySelector('.screen');
    function show() {
      const w = words[i], img = wordImg(w);
      const tgt = w[S.lang];
      host.innerHTML = `${topbar(`${title} · ${i + 1}/${words.length}`, back)}
        <div class="bar"><i style="width:${(i / words.length) * 100}%"></i></div>
        <div class="flash" id="card"><div class="flash-inner">
          <div class="face">${img ? `<img class="art" src="${img}" alt="">` : `<div class="big-letter">${esc(tgt.replace(/^(der|die|das|le|la|l'|el|il|lo) /i, '').charAt(0).toUpperCase())}</div>`}
            <div class="word">${esc(tgt)}</div><button class="say" data-say aria-label="მოსმენა">${ICON.speaker}</button><span class="tag">${w.pos}</span><span class="hint">შეეხე ბარათს თარგმანის სანახავად</span></div>
          <div class="face rear">${img ? `<img class="art" src="${img}" alt="" style="width:110px;height:110px">` : ''}<div class="tr">${esc(w.ka)}</div>
            <div class="example"><div class="small muted">სიტყვა:</div><b>${esc(tgt)}</b> — ${esc(w.ka)}<div class="small muted" style="margin-top:4px">${w.pos} · CEFR: ${S.level}</div></div><span class="hint">შეეხე ისევ დასაბრუნებლად</span></div>
        </div></div>
        <div class="round-actions">
          <button class="rbtn no" id="hard" aria-label="ჯერ არ ვიცი">✕</button>
          <button class="rbtn audio" data-say aria-label="მოსმენა">${ICON.speaker}</button>
          <button class="rbtn yes" id="know" aria-label="ვიცი">✓</button>
        </div>
        <div class="row small muted" style="justify-content:space-around"><span>ვერ ვიცი</span><span>მოსმენა</span><span>ვიცი</span></div>`;
      const card = document.getElementById('card');
      card.onclick = e => { if (!e.target.closest('[data-say]')) card.classList.toggle('flipped'); };
      host.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); speak(tgt); });
      if (S.settings.sound) setTimeout(() => speak(tgt), 250);
      const next = ok => {
        grade(w.key, ok);
        if (ok) { if (!S.learned.includes(w.key)) { S.learned.push(w.key); day().words++; } S.hard = S.hard.filter(k => k !== w.key); }
        else if (!S.hard.includes(w.key)) S.hard.push(w.key);
        addXp(ok ? 2 : 1);
        i++; i < words.length ? show() : onDone();
      };
      document.getElementById('know').onclick = () => next(true);
      document.getElementById('hard').onclick = () => next(false);
    }
    show();
  }

  R.grammar = id => {
    const g = D.GRAMMAR[S.lang];
    return `<section class="screen">
      ${topbar('გრამატიკა', +id ? '#/lesson/' + id : 'history')}
      <div class="h2" style="font-size:20px">${g.title}</div>
      <p class="muted" style="margin:0">${g.intro}</p>
      <div class="small muted"><b>აწმყო დრო</b> — შეეხე ფორმას მოსასმენად</div>
      <table class="gtable" id="gt">${g.rows.map(r => `<tr data-say="${esc(r[0].split(' / ')[0] + ' ' + r[1])}"><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table>
      <div class="card yellow"><div class="small muted">მაგალითი:</div><div class="row"><b class="grow">${esc(g.example[0])}</b><button class="say" id="ex" aria-label="მოსმენა">${ICON.speaker}</button></div><div class="small">${g.example[1]}</div></div>
      <div class="spacer"></div>
      <button class="btn" id="ok">${+id ? 'გასაგებია, შემდეგი' : 'გასაგებია'} <span class="arrow">→</span></button>
    </section>`;
  };
  R.grammar.mount = id => {
    const g = D.GRAMMAR[S.lang];
    document.getElementById('gt').onclick = e => { const tr = e.target.closest('tr'); if (tr) speak(tr.dataset.say); };
    document.getElementById('ex').onclick = () => speak(g.example[0]);
    document.getElementById('ok').onclick = () => { if (+id) { markStep(+id, 'grammar'); addXp(5); go('#/exercise/' + id); } else history.back(); };
  };

  R.exercise = () => '<section class="screen"></section>';
  R.exercise.mount = id => {
    const lid = +id;
    const words = lid ? lesson(lid).words.map((w, i) => ({ ...w, key: wkey(lid, i) })) : allWords();
    const qs = [...shuffle(words).slice(0, 3).map(w => vocabQ(w, Math.random() < 0.5)), ...shuffle(D.GAPS[S.lang]).slice(0, 2).map(gapQ)];
    runQuiz({
      title: 'სავარჯიშო', questions: shuffle(qs), backTo: lid ? '#/lesson/' + lid : '#/home',
      onFinish: r => { day().exercises++; if (lid) markStep(lid, 'exercise'); save(); resultCard(r, lid ? '#/listening/' + lid : '#/home', lid ? 'შემდეგი: მოსმენა' : 'მთავარზე'); }
    });
  };

  function resultCard(r, href, label) {
    const p = Math.round((r.right / r.total) * 100);
    if (p >= 80) confetti();
    $app.innerHTML = `<section class="screen center">
      ${topbar('შედეგი', null)}
      <img class="big-art" src="${p >= 80 ? 'img/trophy.png' : p >= 50 ? 'img/star_badge.png' : 'img/target.png'}" alt="">
      <div class="h2" style="font-size:24px">${p >= 80 ? 'შესანიშნავია!' : p >= 50 ? 'კარგია!' : 'სცადე კიდევ ერთხელ'}</div>
      <div class="muted">${r.right} / ${r.total} სწორი პასუხი</div>
      ${ring(p)}
      <div class="spacer"></div>
      <a class="btn" href="${href}">${label} <span class="arrow">→</span></a>
    </section>`;
  }

  R.listening = () => '<section class="screen"></section>';
  R.listening.mount = id => {
    const lid = +id;
    const items = D.LISTEN[S.lang];
    let i = 0, right = 0;
    const host = document.querySelector('.screen');
    function show() {
      const it = items[i];
      host.innerHTML = `${topbar(`მოსმენა · ${i + 1}/${items.length}`, lid ? '#/lesson/' + lid : '#/home')}
        <div class="bar"><i style="width:${(i / items.length) * 100}%"></i></div>
        <img class="big-art" src="img/headphones.png" alt="">
        <div class="card player"><button class="pbtn" id="pp" aria-label="დაკვრა">${ICON.play}</button><div class="wave" id="wave">${'<i></i>'.repeat(26)}</div></div>
        <div class="row between small"><span class="muted">სიჩქარე</span><div class="seg" id="rate" style="width:170px"><button data-r="0.7" class="${S.settings.rate < 0.8 ? 'on' : ''}">ნელა</button><button data-r="0.9" class="${S.settings.rate >= 0.8 ? 'on' : ''}">ჩვეულებრივ</button></div></div>
        <div class="h2">${it.q}</div>
        <div class="list" id="opts">${it.opts.map(o => `<button class="answer" data-o="${esc(o)}"><span class="radio"></span>${esc(o)}</button>`).join('')}</div>
        <div id="fb"></div><div class="spacer"></div>
        <button class="btn" id="next" disabled>შემდეგი <span class="arrow">→</span></button>`;
      const wave = document.getElementById('wave');
      wave.querySelectorAll('i').forEach((x, k) => x.style.animationDelay = (k % 7) * 0.08 + 's');
      const pp = document.getElementById('pp');
      const play = () => { wave.classList.add('on'); pp.innerHTML = ICON.pause; speak(it.say, L().tts, () => { wave.classList.remove('on'); pp.innerHTML = ICON.play; }); };
      pp.onclick = play;
      document.getElementById('rate').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.settings.rate = +b.dataset.r; save(); document.querySelectorAll('#rate button').forEach(x => x.classList.toggle('on', x === b)); };
      let done = false;
      document.getElementById('opts').onclick = e => {
        const b = e.target.closest('.answer'); if (!b || done) return; done = true;
        const ok = b.dataset.o === it.a; if (ok) right++;
        S.answers.total++; if (ok) S.answers.right++;
        document.querySelectorAll('.answer').forEach(x => { if (x.dataset.o === it.a) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        if (S.settings.sound) beep(ok);
        document.getElementById('fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? 'სწორია!' : 'არასწორია.'}</b> ტექსტი: „${esc(it.say)}“</div>`;
        addXp(ok ? 5 : 0);
        document.getElementById('next').disabled = false;
      };
      document.getElementById('next').onclick = () => {
        i++;
        if (i < items.length) return show();
        day().listens++; S.listened++; if (lid) markStep(lid, 'listening'); checkAchievements(); save();
        resultCard({ right, total: items.length }, lid ? '#/lesson/' + lid : '#/home', lid ? 'გაკვეთილზე დაბრუნება' : 'მთავარზე');
      };
    }
    show();
  };

  R.speaking = () => '<section class="screen"></section>';
  R.speaking.mount = () => {
    const items = D.SPEAK[S.lang];
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let i = 0;
    const host = document.querySelector('.screen');
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
    function score(said, target) {
      const a = norm(said).split(' '), b = norm(target).split(' ');
      const hit = b.filter(w => a.includes(w)).length;
      return Math.round((hit / b.length) * 100);
    }
    function show() {
      const [t, ka] = items[i];
      host.innerHTML = `${topbar(`საუბარი · ${i + 1}/${items.length}`, 'history')}
        <div class="bar"><i style="width:${(i / items.length) * 100}%"></i></div>
        <img class="big-art" src="img/microphone.png" alt="" style="width:120px;height:120px">
        <div class="muted center">გაიმეორე ფრაზა ხმამაღლა:</div>
        <div class="card yellow center"><div class="row" style="justify-content:center"><b style="font-size:20px">${esc(t)}</b><button class="say" id="hear" aria-label="მოსმენა">${ICON.speaker}</button></div><div class="small muted">${ka}</div></div>
        <button class="mic" id="mic" aria-label="ჩაწერა">${ICON.mic}</button>
        <div class="center small muted" id="st">${SR ? 'დააჭირე მიკროფონს და თქვი ფრაზა' : 'შენი ბრაუზერი ხმის ამოცნობას არ უჭერს მხარს — თქვი ხმამაღლა და შეაფასე თავი'}</div>
        <div id="fb"></div><div class="spacer"></div>
        ${SR ? '' : '<div class="grid2"><button class="btn ghost" id="selfNo">ვერ ვთქვი</button><button class="btn" id="selfYes">ვთქვი სწორად</button></div>'}
        <button class="btn" id="next" ${SR ? 'disabled' : 'hidden'}>შემდეგი <span class="arrow">→</span></button>`;
      document.getElementById('hear').onclick = () => speak(t);
      const nextBtn = document.getElementById('next');
      const finish = ok => {
        S.spoken += ok ? 1 : 0; addXp(ok ? 8 : 2);
        nextBtn.hidden = false; nextBtn.disabled = false;
      };
      nextBtn.onclick = () => { i++; i < items.length ? show() : (checkAchievements(), save(), resultCard({ right: items.length, total: items.length }, '#/home', 'მთავარზე')); };
      if (!SR) {
        document.getElementById('selfYes').onclick = () => { finish(true); nextBtn.click(); };
        document.getElementById('selfNo').onclick = () => { finish(false); speak(t); };
        return;
      }
      const mic = document.getElementById('mic');
      mic.onclick = () => {
        const rec = new SR(); rec.lang = L().tts; rec.interimResults = false; rec.maxAlternatives = 3;
        mic.classList.add('rec'); document.getElementById('st').textContent = 'გისმენ…';
        rec.onresult = e => {
          const alts = Array.from(e.results[0]).map(a => a.transcript);
          const best = Math.max(...alts.map(a => score(a, t)));
          const ok = best >= 70;
          document.getElementById('fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? 'შესანიშნავია!' : 'კიდევ სცადე'}</b> — დამთხვევა ${best}%<br><span class="small">გავიგე: „${esc(alts[0])}“</span></div>`;
          if (S.settings.sound) beep(ok);
          finish(ok);
        };
        rec.onerror = ev => { document.getElementById('st').textContent = ev.error === 'not-allowed' ? 'მიკროფონზე წვდომა არ არის ნებადართული' : 'ვერ გავიგე, სცადე ისევ'; };
        rec.onend = () => mic.classList.remove('rec');
        try { rec.start(); } catch (e) { mic.classList.remove('rec'); }
      };
    }
    show();
  };

  R.dialogue = () => {
    const d = D.DIALOGUE[S.lang];
    return `<section class="screen">
      ${topbar('დიალოგი', 'history')}
      <div class="lesson-hero"><img src="img/cafe.png" alt="" style="height:130px"></div>
      <div class="small muted">შეეხე რეპლიკას მოსასმენად. ნინო და ლუკა კაფეში ხვდებიან.</div>
      <div class="list" id="dlg">${d.map((r, k) => `<div class="bubble ${r[0]}"><span class="av">${r[0] === 'A' ? 'ლ' : 'ნ'}</span><div class="msg" data-k="${k}">${esc(r[1])}<small>${r[2]}</small></div></div>`).join('')}</div>
      <div class="spacer"></div>
      <div class="grid2"><button class="btn purple" id="all">▶ მოსმენა</button><a class="btn" href="#/speaking/0">🎙 საუბარი</a></div>
    </section>`;
  };
  R.dialogue.mount = () => {
    const d = D.DIALOGUE[S.lang];
    document.getElementById('dlg').onclick = e => { const m = e.target.closest('.msg'); if (m) speak(d[+m.dataset.k][1]); };
    document.getElementById('all').onclick = () => {
      let k = 0;
      const msgs = document.querySelectorAll('.msg');
      const nextLine = () => {
        msgs.forEach(m => m.style.outline = '');
        if (k >= d.length) { day().listens++; S.listened++; addXp(5); return; }
        msgs[k].style.outline = '3px solid var(--yellow)';
        speak(d[k][1], L().tts, () => { k++; setTimeout(nextLine, 250); });
      };
      nextLine();
    };
  };

  R.test = () => `<section class="screen">
      ${topbar(`ტესტი – ${S.level}`, 'history')}
      <img class="big-art" src="img/test_clipboard.png" alt="">
      <div class="h2 center" style="font-size:21px">საბოლოო ტესტი</div>
      <div class="card list">
        <div class="row"><span class="pill">20</span><span class="grow">კითხვა</span></div>
        <div class="row"><span class="pill purple">⏱</span><span class="grow">დაახლოებით 10 წუთი</span></div>
        <div class="row"><span class="pill purple">✓</span><span class="grow small">ლექსიკა, გრამატიკა, მოსმენა, კითხვა</span></div>
      </div>
      ${S.lastTest ? `<div class="card yellow small">ბოლო შედეგი: <b>${S.lastTest.p}%</b> · საუკეთესო: <b>${S.bestTest}%</b></div>` : ''}
      <div class="spacer"></div>
      <a class="btn" href="#/testrun">ტესტის დაწყება <span class="arrow">→</span></a>
    </section>`;

  R.testrun = () => '<section class="screen"></section>';
  R.testrun.mount = () => {
    const ws = shuffle(allWords());
    const qs = [
      ...ws.slice(0, 5).map(w => vocabQ(w, false)),
      ...shuffle(D.GAPS[S.lang]).slice(0, 5).map(gapQ),
      ...ws.slice(5, 10).map(listenQ),
      ...ws.slice(10, 15).map(w => vocabQ(w, true))
    ];
    runQuiz({
      title: 'ტესტი', questions: qs, backTo: '#/test',
      onFinish: r => {
        const p = Math.round((r.right / r.total) * 100);
        S.lastTest = { p, right: r.right, total: r.total, cats: r.cats, date: today() };
        S.bestTest = Math.max(S.bestTest, p); S.tests++;
        addXp(20); checkAchievements(); save(); go('#/results');
      }
    });
  };

  R.results = () => {
    const t = S.lastTest;
    if (!t) return R.test();
    const names = { vocab: 'ლექსიკა', grammar: 'გრამატიკა', listening: 'მოსმენა', reading: 'კითხვა' };
    if (t.p >= 70) setTimeout(confetti, 200);
    return `<section class="screen">
      ${topbar('ტესტის შედეგები', '#/home')}
      ${ring(t.p, `${t.right} / ${t.total} სწორი`)}
      <div class="card ${t.p >= 70 ? 'yellow' : ''} center"><b>${t.p >= 70 ? '🎉 შესანიშნავი შედეგი!' : 'კარგი მცდელობაა — გაიმეორე და ისევ სცადე'}</b></div>
      <div class="card">${Object.entries(names).map(([k, n]) => { const c = t.cats[k] || { right: 0, total: 0 }; return `<div class="stat-row"><span>${n}</span><b>${c.right} / ${c.total}</b></div>`; }).join('')}</div>
      <div class="spacer"></div>
      <a class="btn purple" href="#/review">შეცდომების გამეორება</a>
      <a class="btn" href="#/testrun">↻ კიდევ ერთხელ ცდა</a>
    </section>`;
  };

  R.review = () => {
    const due = dueWords(), hard = allWords().filter(w => S.hard.includes(w.key) && !due.includes(w));
    const n = due.length + hard.length;
    return `<section class="screen center">
      ${topbar('გამეორება', 'history')}
      <div class="muted">ინტერვალური გამეორება (Spaced Review)</div>
      <img class="big-art" src="img/flashcards.png" alt="">
      <div class="h2">დღეს გასამეორებელი სიტყვები</div>
      <div style="font-size:44px;font-weight:800;color:var(--purple-700);background:var(--yellow-50);border-radius:18px;padding:6px 24px;margin:0 auto;box-shadow:0 0 0 2px #fde68a inset">${n}</div>
      <p class="muted small">ოპტიმალური გამეორება გახსენებისთვის — რაც უკეთ იცი, მით უფრო იშვიათად გამოჩნდება.</p>
      <div class="card list" style="text-align:left">${[1, 2, 3, 4, 5].map(b => `<div class="row small"><span class="grow">ყუთი ${b} · ${BOX_DAYS[b]} დღეში</span><b>${allWords().filter(w => (S.srs[w.key] || {}).box === b).length}</b></div>`).join('')}</div>
      <div class="spacer"></div>
      ${n ? '<button class="btn" id="start">დაწყება <span class="arrow">→</span></button>' : `<a class="btn" href="#/vocab/${nextLesson()}">ისწავლე ახალი სიტყვები →</a>`}
    </section>`;
  };
  R.review.mount = () => {
    const b = document.getElementById('start'); if (!b) return;
    b.onclick = () => {
      const due = dueWords(), hard = allWords().filter(w => S.hard.includes(w.key) && !due.includes(w));
      flashSession({ title: 'გამეორება', words: [...due, ...hard].slice(0, 20), back: '#/review', onDone: () => { toast('გამეორება დასრულდა! 👏'); go('#/review'); } });
    };
  };

  function weekDays() {
    const out = [];
    for (let k = 6; k >= 0; k--) {
      const d = new Date(Date.now() - k * 864e5);
      const key = d.toISOString().slice(0, 10);
      out.push({ key, label: ['კვ', 'ორ', 'სა', 'ოთ', 'ხუ', 'პა', 'შა'][d.getDay()], ...(S.days[key] || { xp: 0, minutes: 0 }) });
    }
    return out;
  }
  function chart(vals, labels) {
    const max = Math.max(10, ...vals);
    return `<div class="chart">${vals.map((v, k) => `<div><span>${v}</span><i style="height:${Math.max(4, (v / max) * 100)}%"></i>${labels[k]}</div>`).join('')}</div>`;
  }

  R.progress = tab => {
    const week = tab === 'week';
    const wd = weekDays();
    const minutes = Object.values(S.days).reduce((a, d) => a + (d.minutes || 0), 0);
    const acc = S.answers.total ? Math.round((S.answers.right / S.answers.total) * 100) : 0;
    return `<section class="screen">
      ${topbar('პროგრესი', null)}
      <div class="seg" id="seg"><button class="${week ? '' : 'on'}" data-t="">საერთო</button><button class="${week ? 'on' : ''}" data-t="week">ამ კვირაში</button></div>
      ${week ? `<div class="card"><div class="h2" style="margin:0 0 4px">XP ბოლო 7 დღეში</div>${chart(wd.map(d => d.xp), wd.map(d => d.label))}</div>
        <div class="grid2"><div class="tile"><img src="img/streak_flame.png" alt="">სერია<b>${S.streak} დღე</b></div><div class="tile"><img src="img/star_badge.png" alt="">კვირის XP<b>${wd.reduce((a, d) => a + d.xp, 0)}</b></div></div>`
      : `${ring(pct(), 'საერთო პროგრესი')}
        <div class="card list">${D.LEVELS.slice(0, 3).map((lv, k) => { const p = k === 0 ? pct() : 0; return `<div class="row"><b style="width:28px">${lv.id}</b><div class="bar yellow grow"><i style="width:${p}%"></i></div><span class="small muted" style="width:38px;text-align:right">${p}%</span></div>`; }).join('')}</div>
        <div class="grid2">
          <div class="tile"><img src="img/streak_flame.png" alt="">დღის სერია<b>${S.streak}</b></div>
          <div class="tile"><img src="img/flashcards.png" alt="">ნასწავლი სიტყვები<b>${langLearned()} / ${totalWords()}</b></div>
          <div class="tile"><img src="img/target.png" alt="">სიზუსტე<b>${acc}%</b></div>
          <div class="tile"><img src="img/progress_ring.png" alt="">სწავლის დრო<b>${Math.floor(minutes / 60)}სთ ${minutes % 60}წთ</b></div>
        </div>`}
      <a class="btn" href="#/achievements">მიღწევები <span class="arrow">→</span></a>
    </section>`;
  };
  R.progress.mount = () => { document.getElementById('seg').onclick = e => { const b = e.target.closest('button'); if (b) go('#/progress' + (b.dataset.t ? '/' + b.dataset.t : ''), true); }; };

  R.achievements = () => {
    const un = S.unlocked || [];
    const best = D.ACHIEVEMENTS.find(a => un.includes(a.id));
    return `<section class="screen">
      ${topbar('მიღწევები', 'history')}
      <img class="big-art" src="img/trophy.png" alt="">
      <div class="h2 center">შენი მიღწევები · ${un.length}/${D.ACHIEVEMENTS.length}</div>
      ${best ? '' : '<p class="center muted small" style="margin:0">დაასრულე პირველი გაკვეთილი, რომ პირველი ჯილდო მიიღო!</p>'}
      <div class="grid3">${D.ACHIEVEMENTS.map(a => `<div class="badge ${un.includes(a.id) ? '' : 'locked'}"><div class="bi"><img src="${a.img}" alt=""></div>${a.title}</div>`).join('')}</div>
    </section>`;
  };

  R.profile = () => {
    const u = S.user || { name: 'სტუმარი', email: '' };
    const acc = S.answers.total ? Math.round((S.answers.right / S.answers.total) * 100) : 0;
    return `<section class="screen">
      ${topbar('პროფილი', null, '<a class="icon-btn" href="#/settings" aria-label="პარამეტრები">⚙️</a>')}
      <div class="avatar"><img src="img/student_hero.png" alt=""></div>
      <div class="center"><div class="h2" style="font-size:22px" id="nm">${esc(u.name)}</div>${u.email ? `<div class="small muted">${esc(u.email)}</div>` : ''}
        <div style="margin-top:6px"><span class="pill purple">${S.level} · ${L().name}</span></div></div>
      <div class="card">
        <div class="stat-row"><span>დასრულებული გაკვეთილები</span><b>${langLessonsDone()}</b></div>
        <div class="stat-row"><span>ნასწავლი სიტყვები</span><b>${S.learned.length}</b></div>
        <div class="stat-row"><span>საერთო XP</span><b>${S.xp}</b></div>
        <div class="stat-row"><span>ტესტის საუკეთესო შედეგი</span><b>${S.bestTest}%</b></div>
        <div class="stat-row"><span>პასუხების სიზუსტე</span><b>${acc}%</b></div>
      </div>
      <div class="grid2"><button class="btn ghost" id="rename">✎ სახელის შეცვლა</button><a class="btn" href="#/settings">პარამეტრები</a></div>
    </section>`;
  };
  R.profile.mount = () => {
    document.getElementById('rename').onclick = () => {
      const n = prompt('შენი სახელი:', S.user ? S.user.name : '');
      if (n && n.trim()) { S.user = Object.assign(S.user || {}, { name: n.trim().slice(0, 40) }); save(); render(); }
    };
  };

  R.settings = () => `<section class="screen">
      ${topbar('პარამეტრები', 'history')}
      <div class="card" style="padding:2px 14px">
        <a class="setting" href="#/language"><span class="si">🌐</span><span class="grow">სასწავლო ენა</span><span class="muted small">${L().name}</span><span class="chev">›</span></a>
        <label class="setting"><span class="si">🔔</span><span class="grow">შეხსენებები</span><span class="switch"><input type="checkbox" data-s="notifications" ${S.settings.notifications ? 'checked' : ''}><span></span></span></label>
        <label class="setting"><span class="si">🔊</span><span class="grow">ხმა და ეფექტები</span><span class="switch"><input type="checkbox" data-s="sound" ${S.settings.sound ? 'checked' : ''}><span></span></span></label>
        <label class="setting"><span class="si">🎯</span><span class="grow">დღის მიზანი</span><select id="goal">${[5, 10, 15, 20].map(n => `<option ${S.settings.dailyGoal === n ? 'selected' : ''} value="${n}">${n} სიტყვა</option>`).join('')}</select></label>
        <label class="setting"><span class="si">🐢</span><span class="grow">მეტყველების სიჩქარე</span><select id="rate"><option value="0.7" ${S.settings.rate < 0.8 ? 'selected' : ''}>ნელა</option><option value="0.9" ${S.settings.rate >= 0.8 && S.settings.rate < 1 ? 'selected' : ''}>ჩვეულებრივ</option><option value="1.1" ${S.settings.rate >= 1 ? 'selected' : ''}>სწრაფად</option></select></label>
        <a class="setting" href="#/admin"><span class="si">📊</span><span class="grow">ადმინ პანელი</span><span class="chev">›</span></a>
        <button class="setting" id="about"><span class="si">ℹ️</span><span class="grow">აპლიკაციის შესახებ</span><span class="chev">›</span></button>
      </div>
      <div class="card" style="padding:2px 14px"><button class="setting danger" id="logout"><span class="si">⎋</span><span class="grow">გასვლა</span></button></div>
    </section>`;
  R.settings.mount = () => {
    document.querySelectorAll('[data-s]').forEach(i => i.onchange = async () => {
      S.settings[i.dataset.s] = i.checked; save();
      if (i.dataset.s === 'notifications' && i.checked && 'Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) { /* ignore */ } }
    });
    document.getElementById('goal').onchange = e => { S.settings.dailyGoal = +e.target.value; save(); };
    document.getElementById('rate').onchange = e => { S.settings.rate = +e.target.value; save(); speak(D.SPEAK[S.lang][0][0]); };
    document.getElementById('about').onclick = () => toast('LinguaMaster · სტატიკური ვერსია, სერვერის გარეშე');
    document.getElementById('logout').onclick = () => { S.user = null; save(); go('#/welcome'); };
  };

  R.admin = () => {
    const wd = weekDays();
    const langs = Object.keys(D.LANGS).map(k => S.lessonsDone.filter(x => x.startsWith(k + ':')).length);
    return `<section class="screen">
      ${topbar('ადმინ პანელი', 'history')}
      <p class="small muted" style="margin:0">ეს ვერსია სერვერს არ იყენებს — ნაჩვენებია ამ ბრაუზერის მონაცემები.</p>
      <div class="grid2">
        <div class="card"><div class="small muted">საერთო XP</div><b style="font-size:24px">${S.xp}</b></div>
        <div class="card"><div class="small muted">გაკვეთილები სულ</div><b style="font-size:24px">${D.LESSONS.length * 5}</b></div>
        <div class="card"><div class="small muted">სიტყვები ბაზაში</div><b style="font-size:24px">${totalWords() * 5}</b></div>
        <div class="card"><div class="small muted">ჩაბარებული ტესტები</div><b style="font-size:24px">${S.tests}</b></div>
      </div>
      <div class="card"><div class="h2" style="margin:0">აქტივობა (XP) — 7 დღე</div>${chart(wd.map(d => d.xp), wd.map(d => d.label))}</div>
      <div class="card"><div class="h2" style="margin:0">დასრულებული გაკვეთილები ენების მიხედვით</div>${chart(langs, Object.keys(D.LANGS).map(k => k.toUpperCase()))}</div>
      <div class="card" style="padding:2px 14px">
        <button class="setting" id="export"><span class="si">⬇️</span><span class="grow">პროგრესის ექსპორტი (JSON)</span></button>
        <label class="setting"><span class="si">⬆️</span><span class="grow">პროგრესის იმპორტი</span><input type="file" id="import" accept="application/json" hidden></label>
        <button class="setting danger" id="reset"><span class="si">🗑</span><span class="grow">პროგრესის სრული წაშლა</span></button>
      </div>
    </section>`;
  };
  R.admin.mount = () => {
    document.getElementById('export').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
      a.download = `linguamaster-${today()}.json`; a.click(); URL.revokeObjectURL(a.href);
    };
    document.getElementById('import').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { S = Object.assign(defaults(), JSON.parse(t)); save(); toast('იმპორტი დასრულდა'); render(); }).catch(() => toast('ფაილი არ იკითხება'));
    };
    document.getElementById('reset').onclick = () => { if (confirm('წავშალო მთელი პროგრესი ამ ბრაუზერში?')) { localStorage.removeItem(KEY); S = defaults(); go('#/welcome'); } };
  };

  /* ---------- router ---------- */
  const TAB_ROUTES = { home: 'home', courses: 'courses', map: 'courses', progress: 'progress', achievements: 'progress', profile: 'profile', settings: 'profile', admin: 'profile' };
  const PUBLIC = ['welcome', 'onboarding', 'language', 'login'];

  function go(hash, replace) {
    if (replace) { history.replaceState(null, '', hash); render(); }
    else if (location.hash === hash) render();
    else location.hash = hash;
  }

  function render() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    let [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
    if (!name) name = S.user ? 'home' : (S.onboarded ? 'login' : 'welcome');
    if (!R[name]) name = 'home';
    if (!S.user && !PUBLIC.includes(name)) name = S.onboarded ? 'login' : 'welcome';
    const html = R[name](arg);
    if (name === 'pick') return;
    $app.innerHTML = html;
    if (R[name].mount) R[name].mount(arg);
    const tab = TAB_ROUTES[name];
    $tab.hidden = !tab;
    $app.classList.toggle('no-tab', !tab);
    $tab.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-back]'); if (!b) return;
    const to = b.dataset.back;
    if (to === 'history') { history.length > 1 ? history.back() : go('#/home'); } else go(to);
  });
  window.addEventListener('hashchange', render);
  render();
})();
