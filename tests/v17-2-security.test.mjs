/** V17.2 deterministic frontend authorization regression tests. No live writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const ctx=vm.createContext({console, Date, Promise, Map, Set});
let actor={id:'11111111-1111-4111-8111-111111111111'},role='owner';
const calls=[];
const supa=new vm.SyntheticModule(['remoteUser','adminQuery'],function(){
 this.setExport('remoteUser',()=>actor);
 this.setExport('adminQuery',async(table,opt)=>{
  if(table==='lm_admin_roles')return role?[{role}]:[];
  calls.push([table,opt]);return [];
 });
},{context:ctx});
const admin=new vm.SourceTextModule(await fs.readFile(new URL('../js/core/admin-api-v171.js',import.meta.url),'utf8'),{context:ctx});
await admin.link(()=>supa);await admin.evaluate();const api=admin.namespace;
assert.equal(await api.loadAdminRole(),true);assert(api.isOwner());
await api.getProfiles();await api.updateProfile(actor.id,{daily_goal:12});
assert.equal(calls.at(-1)[0],'lm_profiles');
role='editor';await api.loadAdminRole();assert(api.isAdmin());assert.equal(api.isOwner(),false);
await assert.rejects(api.getProfiles(),/owner/);
await assert.rejects(api.updateProfile(actor.id,{daily_goal:12}));
const edit=api.validateOverride('word','A1','de-abc',{translation:'სიტყვა'});
assert.equal(edit.translation,'სიტყვა');
await api.writeOverride('word','A1','de-abc',{translation:'ახალი'},true);
assert.equal(calls.at(-1)[0],'lm_content_overrides');
assert.throws(()=>api.validateOverride('word','A1','bad id',{term:'Test'}));
assert.throws(()=>api.validateOverride('word','A1','<img>',{term:'Test'}));
role='owner';await api.loadAdminRole();assert(api.isOwner());
actor={id:'22222222-2222-4222-8222-222222222222'};
assert(!api.isOwner());assert(!api.isAdmin());
api.resetAdmin();assert(!api.isAdmin());
console.log('PASS V17.2 owner-only profile management, editor content access, identity isolation, server ID validation');
const sql=await fs.readFile(new URL('../supabase/005_v17_2_owner_access_and_timestamps.sql',import.meta.url),'utf8');
assert(sql.includes("a.role='owner'"));
assert(sql.includes('lm_content_updated_at_v172'));
assert(!/INSERT INTO public\.lm_admin_roles\s*\(/i.test(sql));
assert.match(await fs.readFile(new URL('../sw.js',import.meta.url),'utf8'), /const CACHE='linguaos-v17(?:2|3|4|5)[^']*'/);
console.log('PASS V17.2 additive schema hardening and PWA version');
