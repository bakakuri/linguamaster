/* LinguaOS V19.1 — static first-visit shell, cache visited images/level JSON.
   Auth, progress and Supabase REST writes are NEVER handled by this worker.
   V19.1: network-first requests give up after a short timeout and use the cache,
   so a weak mobile signal ("connected" but no data) no longer freezes the app. */
const CACHE='linguaos-v192-design-1';
const NAVIGATION_TIMEOUT=4000;
const ASSET_TIMEOUT=3000;
const CORE=["./","./index.html","./manifest.json","./data/german/A1.json","./data/german/lessons-A1.json","./data/german/placement-v18.json","./assets/brand-mark.png","./assets/app-icon-192.png","./assets/app-icon-512.png","./css/animations.css","./css/auth.css","./css/base.css","./css/dashboard.css","./css/landing.css","./css/v10-exercises-cards.css","./css/v10-vocabulary-visual.css","./css/v11-achievements.css","./css/v11-vocabulary-card.css","./css/v12-progress.css","./css/v13-audio-pages.css","./css/v13-quiz-grammar.css","./css/v13-settings.css","./css/v13-study-base.css","./css/v14-2-learning.css","./css/v14-3-offline.css","./css/v14-5-diagnostics.css","./css/v14-6-conflicts.css","./css/v14-6-lesson-dialogues.css","./css/v14-7-grammar-curriculum.css","./css/v14-8-a2-assessment.css","./css/v3-enhancements.css","./css/v4-navigation.css","./css/v5-hero-sticky.css","./css/v6-2-banner.css","./css/v6-3-lessons.css","./css/v6-header.css","./css/v6-lessons-mobile.css","./css/v6-lessons.css","./css/v7-vocabulary.css","./css/v8-enhancements.css","./css/v9-flip-categories.css","./js/app.js","./js/core/data.js","./js/core/device-diagnostics.js","./js/core/offline-outbox.js","./js/core/progress-sync.js","./js/core/srs.js","./js/core/store.js","./js/core/supabase.js","./js/data/german-course.js","./js/data/lesson-dialogues.js","./js/data/lesson-grammar-a1.js","./js/data/lesson-grammar-a2.js","./js/data/lesson-catalog.js","./js/data/vocabulary-catalog.js","./js/data/vocabulary-extra.js","./js/pages/achievements.js","./js/pages/auth.js","./js/pages/dashboard.js","./js/pages/exercises.js","./js/pages/internal-banner.js","./js/pages/landing.js","./js/pages/lesson-player.js","./js/pages/lessons.js","./js/pages/modules.js","./js/pages/progress.js","./js/pages/study-content.js","./js/pages/study-grammar.js","./js/pages/study-listening.js","./js/pages/study-quiz.js","./js/pages/study-settings.js","./js/pages/study-shared.js","./js/pages/study-speaking.js","./js/pages/vocabulary.js","./assets/de.png","./assets/lessons-mascot.png","./assets/lesson-banner-flag-de.png","./assets/lesson-city-full-de.jpg","./assets/hero-city-de.jpg","./css/v14-9-learning.css","./js/core/learning-mistakes.js","./js/data/lesson-grammar-b1.js","./js/data/curriculum-totals.js","./js/pages/mistake-practice.js","./data/german/curriculum-summary.json","./css/v15-advanced.css","./css/v15-1-advanced-topics.css","./js/data/lesson-grammar-advanced.js","./js/pages/lesson-production.js","./js/pages/lesson-topic-v15-1.js","./js/data/lesson-topics-v15-1.js","./js/core/assessment-contract-v15-1.js","./data/german/advanced-topics-v15-1.json","./css/v15-3-grammar-speech.css","./css/v15-4-grammar-feedback.css","./css/v16-curriculum.css","./css/v16-2-pronunciation.css","./css/v16-3-pronunciation.css","./js/core/pronunciation-v16-3.js","./js/core/example-quality-v16-4.js","./js/core/pronunciation-quality-v16-7.js","./css/v16-7-pronunciation.css","./js/data/pronunciation-guide-v16-7.js","./css/v16-4-editorial.css","./css/v17-practice.css","./css/v17-1-gamification-admin.css","./css/v17-3-mobile-fixes.css","./css/v17-4-clean-content.css","./js/core/gamification-v171.js","./js/core/admin-api-v171.js","./js/pages/admin-v171.js","./js/core/practice-engine-v17.js","./js/data/practice-deck-v17.js","./data/german/curriculum-v16.json","./css/v17-5-admin.css","./css/v17-5-motion.css","./js/core/owner-console-v175.js","./js/core/site-control-v175.js","./js/core/motion-v175.js","./js/core/adaptive-learning-v176.js","./js/core/offline-learning-v180.js","./js/core/speech-acoustics-v179.js","./js/core/secure-backup-v181.js","./js/pages/learning-coach-v182.js","./css/v18-2-learning-hub.css","./js/core/mock-exam-v187.js","./js/pages/mock-exams-v187.js","./js/core/phoneme-assessment-v186.js","./css/v18-7-exams.css","./css/v18-8-admin-studio.css","./js/pages/admin-studio-v188.js","./js/pages/studio-learning-v188.js","./js/core/studio-data-v188.js","./js/core/studio-service-v188.js","./js/core/owner-operations-v190.js","./css/v19-0-ultimate-admin.css","./css/v19-2-design.css","./js/pages/support-v188.js","./js/config.js","./js/core/learner-time.js"];
const url=path=>new URL(path,self.registration.scope).href;
const keepAlive=(event,promise)=>{try{event.waitUntil(promise)}catch{promise.catch(()=>{})}};
function withTimeout(promise,ms){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('network-timeout')),ms);
  promise.then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)});
 });
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(url));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('linguaos-v')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const target=new URL(request.url);
 if(target.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   const network=fetch(request);
   try{return await withTimeout(network,NAVIGATION_TIMEOUT)}catch(error){
    const cached=await caches.match(url('./index.html'));
    if(cached){network.catch(()=>{});return cached;}
    return network;
   }
  })());
  return;
 }
 if(!/\.(?:css|js|json|png|jpe?g|webp|svg|woff2?)$/i.test(target.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=request.cache==='reload'||request.cache==='no-store'?null:await cache.match(request)||await caches.match(request);
  if(/\.(?:js|css)$/i.test(target.pathname) && navigator.onLine!==false){
   // Code stays network-first (one consistent version after a deploy), but never waits forever.
   const network=fetch(request).then(fresh=>{
    if(fresh.ok&&fresh.type==='basic')keepAlive(event,cache.put(request,fresh.clone()));
    return fresh;
   });
   if(cached){
    try{return await withTimeout(network,ASSET_TIMEOUT)}catch{network.catch(()=>{});return cached}
   }
   try{return await network}catch(error){/* no cached copy: fall through to the final fetch */}
  }
  if(cached){
   // Refresh the cached resource in the background, but keep the current view usable offline.
   keepAlive(event,fetch(request).then(r=>{if(r.ok&&r.type==='basic')return cache.put(request,r.clone())}).catch(()=>{}));
   return cached;
  }
  const response=await fetch(request);
  if(response.ok&&response.type==='basic')keepAlive(event,cache.put(request,response.clone()));
  return response;
 })());
});
