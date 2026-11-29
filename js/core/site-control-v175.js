// Owner-managed website presentation. No service keys, cookies or localStorage.
import {adminQuery,remoteUser} from './supabase.js';
import {isOwner} from './admin-api-v171.js';
export const featureKeys=['lessons','words','games','listen','speak','grammar','quiz','trophy'];
export const defaultSiteConfig={brand_name:'LinguaOS',tagline:'ისწავლე უცხო ენები',announcement:'',accent:'#ffcc27',motion:'full',features:Object.fromEntries(featureKeys.map(k=>[k,true]))};
let config=structuredClone(defaultSiteConfig),ownerId='';
const safeText=(x,max)=>String(x??'').trim().slice(0,max).replace(/[<>]/g,'');
export function normalizeSiteConfig(raw){
 const v=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const features={};for(const key of featureKeys)features[key]=typeof v.features?.[key]==='boolean'?v.features[key]:true;
 const accent=/^#[0-9A-Fa-f]{6}$/.test(v.accent||'')?v.accent:defaultSiteConfig.accent;
 const motion=['full','calm','off'].includes(v.motion)?v.motion:'full';
 return {brand_name:safeText(v.brand_name||defaultSiteConfig.brand_name,60)||defaultSiteConfig.brand_name,
  tagline:safeText(v.tagline||defaultSiteConfig.tagline,160),announcement:safeText(v.announcement,320),accent,motion,features};
}
export const siteConfig=()=>structuredClone(config);
export const isFeatureEnabled=key=>config.features[key]!==false;
export function applySiteConfig(root=document){
 if(!root?.querySelectorAll)return;
 document.documentElement.dataset.motion=config.motion;
 document.documentElement.style.setProperty('--site-accent',config.accent);
 for(const elem of root.querySelectorAll('.logo-lockup .brand-text')){
  if(elem.dataset.siteBrand!==config.brand_name){elem.textContent=config.brand_name;elem.dataset.siteBrand=config.brand_name}
 }
 const dash=root.querySelector('.dashboard-screen .dash-hero .hero-copy p');
 if(dash && dash.dataset.siteTagline!==config.tagline){dash.textContent=config.tagline;dash.dataset.siteTagline=config.tagline}
 const header=root.querySelector('.dashboard-screen .dash-header');
 if(header){
  let banner=root.querySelector('.site-notice');
  if(config.announcement){
   if(!banner){banner=document.createElement('div');banner.className='site-notice';banner.setAttribute('role','status');header.insertAdjacentElement('afterend',banner)}
   if(banner.textContent!==config.announcement)banner.textContent=config.announcement;
  }else banner?.remove();
 }
 for(const target of root.querySelectorAll('.dashboard-screen button[data-section]')){
  if(featureKeys.includes(target.dataset.section))target.hidden=!isFeatureEnabled(target.dataset.section);
 }
}
export async function loadSiteConfig(){
 const id=remoteUser()?.id;
 if(!id){ownerId='';config=structuredClone(defaultSiteConfig);applySiteConfig();return config}
 try{
  const list=await adminQuery('lm_site_settings',{filter:'?select=config&id=eq.main&limit=1'});
  if(remoteUser()?.id!==id)return config;
  ownerId=id;config=normalizeSiteConfig(list?.[0]?.config);applySiteConfig();
 }catch(err){console.warn('Site settings unavailable:',err.message)}
 return siteConfig();
}
export async function saveSiteConfig(data){
 if(!isOwner())throw Error('საიტის პარამეტრების შეცვლა მხოლოდ owner როლს შეუძლია');
 const id=remoteUser()?.id;if(!id)throw Error('ავტორიზაცია აუცილებელია');
 const value=normalizeSiteConfig(data);
 const result=await adminQuery('lm_site_settings',{method:'PATCH',filter:'?id=eq.main',prefer:'return=representation',body:{config:value,updated_by:id}});
 if(!Array.isArray(result)||result.length!==1)throw Error('საიტის პარამეტრების შენახვა სერვერმა ვერ დაადასტურა');
 if(remoteUser()?.id!==id)throw Error('მომხმარებელი შეიცვალა. სცადე ხელახლა');
 ownerId=id;config=value;applySiteConfig();return siteConfig();
}
export function clearSiteConfig(){ownerId='';config=structuredClone(defaultSiteConfig);applySiteConfig()}
