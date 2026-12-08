import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const ctx=vm.createContext({window:{},module:{exports:{}},URL,URLSearchParams});
for(const p of ['assets/atlas-conservation.js','assets/atlas-profiles.js','assets/atlas-images.js','species-detail.js'])vm.runInContext(fs.readFileSync(new URL('map/'+p,root),'utf8'),ctx);
const {catalogPhoto,recordFor,referenceAllowed}=ctx.module.exports;
const [cons,images,profiles]=vm.runInContext('[ATLAS_CONSERVATION,window.ATLAS_IMAGES,ATLAS_PROFILES]',ctx);
const data=JSON.parse(fs.readFileSync(new URL('map/assets/inaturalist-photos.json',root)));
test('La cobertura cuenta las 468 fichas reales, sin resolver nombres ambiguos ni retenidos',()=>{
 assert.equal(data.entries.length,468);assert.equal(new Set(data.entries.map(e=>e.key)).size,468);
 let covered=0;
 for(const e of data.entries){
  const r=recordFor(new URLSearchParams({page:e.page,kind:e.kind,index:e.index}),cons,images,profiles);
  assert.ok(r);assert.equal(e.scientific,r.species.scientific);assert.equal(e.common,r.species.common);
  assert.equal(e.eligible,referenceAllowed(r));const photo=catalogPhoto(r,data);
  if(e.status==='selected'){assert.ok(photo,e.key);covered++;}else assert.equal(photo,null,e.key);
 }
 assert.ok(covered>0);assert.equal(data.entries.filter(e=>!e.eligible).length,55);
});
test('Todas las referencias preservan observación, autor, licencia, dimensiones y taxón exacto',()=>{
 for(const [name,t]of Object.entries(data.taxa)){
  if(t.status!=='selected')continue;
  const p=t.photo;assert.equal(p.scientific,name);assert.equal(p.taxonId,t.taxonId);
  assert.equal(p.qualityGrade,'research');assert.ok(p.author&&p.credit&&p.verifiedAt);
  assert.ok(['cc0','cc-by','cc-by-sa'].includes(p.licenseCode));
  assert.ok(Math.max(p.width,p.height)>=800&&Math.min(p.width,p.height)>=450);
  assert.ok(Math.max(p.originalWidth,p.originalHeight)>=800&&Math.min(p.originalWidth,p.originalHeight)>=450);
  assert.equal(p.observation,'https://www.inaturalist.org/observations/'+p.observationId);
  assert.equal(p.source,'https://www.inaturalist.org/photos/'+p.photoId);
  assert.equal(t.attempts[0].scope,'continental_ecuador');
 }
});
test('La ficha rechaza un catálogo incoherente aunque una entrada figure como cubierta',()=>{
 const e=data.entries.find(e=>e.status==='selected');const r=recordFor(new URLSearchParams({page:e.page,kind:e.kind,index:e.index}),cons,images,profiles);
 for(const patch of [{licenseCode:'cc-by-nc'},{width:64,height:64},{scientific:'Otra especie'},{taxonId:-1},{observation:'https://example.org/1'},{url:'https://example.org/photo.jpg'},{qualityGrade:'needs_id'}]){
  const copy=structuredClone(data);Object.assign(copy.taxa[e.scientific].photo,patch);assert.equal(catalogPhoto(r,copy),null);
 }
 const review={...r,nameReview:true};assert.equal(catalogPhoto(review,data),null);
});
