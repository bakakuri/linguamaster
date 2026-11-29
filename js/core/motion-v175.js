// Progressive-enhancement motion: dynamic SPA content, low-end mobile-friendly.
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const motionAllowed=()=>!reduced()&&document.documentElement.dataset.motion!=='off';
let observer=null,mutation=null,host=null;
const selector='.v171-admin .v175-panel, .dash-hero, .feature-card, .course-carousel, .lesson-card, .vocab-category, .flashcard, .daily-card, .v171-level-panel, .v171-mission, .v171-accuracy, .v171-progress-xp, .v171-user-row, .practice-card, .v175-stat, .v175-audit-row, .v175-control-card';
function mark(root){
 if(!motionAllowed())return;
 const list=(root.matches?.(selector)?[root]:[]).concat([...root.querySelectorAll?.(selector)||[]]);
 for(const item of list){
  if(item.dataset.revealBound)return;
  item.dataset.revealBound='1';
  if(observer){item.classList.add('motion-pending');observer.observe(item)}
 }
}
export function startSiteMotion(root=document.querySelector('#app')){
 if(!root||host===root)return;
 host=root;
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{
  for(const ent of entries)if(ent.isIntersecting){ent.target.classList.add('motion-visible');observer.unobserve(ent.target)}
 },{rootMargin:'0px 0px 70px 0px',threshold:0.04})}
 mark(root);
 mutation=new MutationObserver(items=>{
  if(!motionAllowed())return;
  for(const change of items)for(const node of change.addedNodes)if(node.nodeType===1)mark(node);
 });
 mutation.observe(root,{childList:true,subtree:true});
 root.addEventListener('pointerdown',event=>{
  if(!motionAllowed())return;
  const el=event.target.closest('button,.feature-card,.vocab-category');
  if(!el||el.disabled)return;
  el.classList.remove('motion-tap');void el.offsetWidth;el.classList.add('motion-tap');
 },{passive:true});
 root.addEventListener('animationend',event=>{if(event.target.classList?.contains('motion-tap'))event.target.classList.remove('motion-tap')});
}
