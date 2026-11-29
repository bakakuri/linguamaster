import assert from 'node:assert/strict';
import fs from 'node:fs/promises';import vm from 'node:vm';
let actor={id:'11111111-1111-4111-8111-111111111111'},owner=true,updated=null;
const doc={documentElement:{dataset:{},style:{setProperty(){}}},querySelectorAll(){return []},querySelector(){return null}};
const context=vm.createContext({console,Promise,Map,Set,Date,structuredClone,document:doc});
const make=o=>new vm.SyntheticModule(Object.keys(o),function(){for(const [k,v] of Object.entries(o))this.setExport(k,v)},{context});
const supa=make({remoteUser:()=>actor,adminQuery:async(name,opts={})=>{
 if(name!=='lm_site_settings')throw Error('Unexpected table: '+name);
 if(opts.method==='PATCH'){updated=opts.body;return [{id:'main',...opts.body}]}
 return [{config:{brand_name:'LinguaOS',accent:'#ffcc27',motion:'calm',features:{words:false}}}];
}});
const admin=make({isOwner:()=>owner});
const mod=new vm.SourceTextModule(await fs.readFile(new URL('../js/core/site-control-v175.js',import.meta.url),'utf8'),{context});
await mod.link(spec=>spec==='./supabase.js'?supa:admin);await mod.evaluate();const api=mod.namespace;
const config=api.normalizeSiteConfig({brand_name:'<script>hello</script>',tagline:'test',announcement:'<b>alert</b>',accent:'red',motion:'insane',features:{words:false,speak:true}});
assert(!config.brand_name.includes('<'));
assert.equal(config.accent,'#ffcc27');assert.equal(config.motion,'full');assert.equal(config.features.words,false);assert.equal(config.features.lessons,true);
await api.loadSiteConfig();assert.equal(api.isFeatureEnabled('words'),false);assert.equal(doc.documentElement.dataset.motion,'calm');
await api.saveSiteConfig({brand_name:'Peera Lingua',accent:'#f5c633',motion:'full',features:{words:true}});
assert.equal(updated.config.brand_name,'Peera Lingua');assert.equal(updated.updated_by,actor.id);assert.equal(api.siteConfig().accent,'#f5c633');
owner=false;await assert.rejects(api.saveSiteConfig({brand_name:'Nope'}),/owner/);
actor=null;await api.loadSiteConfig();assert.equal(api.siteConfig().brand_name,'LinguaOS');
console.log('PASS site config validation, owner-only write, session reset and safe feature toggles');
