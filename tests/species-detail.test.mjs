import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const dir=new URL('../map/',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,dir),'utf8');
const ctx=vm.createContext({module:{exports:{}},URL,URLSearchParams,window:{}});
vm.runInContext(read('assets/atlas-profiles.js'),ctx);
vm.runInContext(read('assets/atlas-conservation.js'),ctx);
vm.runInContext(read('assets/atlas-images.js'),ctx);
vm.runInContext(read('assets/species-study.js'),ctx);
vm.runInContext(read('species-detail.js'),ctx);
const {recordFor,exactTaxon,gbifMatch,openPhoto,wikiPage}=ctx.module.exports;
const [catalog,images,profiles]=vm.runInContext('[ATLAS_CONSERVATION,window.ATLAS_IMAGES,ATLAS_PROFILES]',ctx);
test('Cada una de las 468 entradas abre su ficha individual, con el área y página correctas',()=>{
 let n=0,held=0;
 for(const [page,entry] of Object.entries(catalog))for(const kind of ['flora','fauna'])for(const [index,v] of entry[kind].entries()){
  const r=recordFor(new URLSearchParams({page,kind,index:String(index)}),catalog,images,profiles);
  assert.ok(r);assert.equal(r.species.common,v.common);assert.equal(r.species.scientific,v.scientific);assert.equal(r.profile.page,Number(page));assert.equal(r.photo.kind,kind);
  if(r.photo.status==='withheld')held++;n++;
 }
 assert.equal(n,468);assert.equal(held,2);
 for(const p of ['page=21&kind=flora&index=-1','page=21&kind=flora&index=99','page=99&kind=fauna&index=0','page=21&kind=hero&index=0'])assert.equal(recordFor(new URLSearchParams(p),catalog,images,profiles),null);
});
test('Coincidencias exactas: no se sustituyen nombres dudosos ni se aceptan aproximaciones',()=>{
 const a={id:1,name:'Chuquiraga jussieui',rank:'species',is_active:true};
 assert.equal(exactTaxon([a],'Chuquiraga jussieui'),a);
 assert.equal(exactTaxon([{...a,name:'Chuquiraga spinosa'}],'Chuquiraga jussieui'),null);
 assert.equal(exactTaxon([{...a,is_active:false}],'Chuquiraga jussieui'),null);
 assert.equal(exactTaxon([a,a],'Chuquiraga jussieui'),null);
 const g={usageKey:123,matchType:'EXACT',rank:'SPECIES',canonicalName:'Chuquiraga jussieui'};
 assert.equal(gbifMatch(g,a.name),g);assert.equal(gbifMatch({...g,matchType:'FUZZY'},a.name),null);
 assert.equal(gbifMatch({...g,canonicalName:'Chuquiraga spinosa'},a.name),null);
});
test('Fotografías externas: licencia abierta y origen coherente, sin inferir permisos',()=>{
 const p={id:4,attribution:'Autor, CC BY',license_code:'cc-by',url:'https://inaturalist-open-data.s3.amazonaws.com/photos/4/square.jpg'};
 assert.match(openPhoto({default_photo:p}).url,/large\.jpg$/);
 for(const x of [{...p,license_code:'cc-by-nc'}, {...p,license_code:null},{...p,attribution:''},{...p,url:'https://example.com/photos/4/square.jpg'},{...p,url:'https://inaturalist-open-data.s3.amazonaws.com/photos/5/square.jpg'}])assert.equal(openPhoto({default_photo:x}),null);
});
test('Resumen complementario: rechaza desambiguaciones y taxones distintos',()=>{
 const a={title:'Chuquiraga jussieui',ns:0,pageid:1,extract:'Chuquiraga jussieui es una planta.'};
 const response=p=>({query:{pages:[p]}});
 assert.ok(wikiPage(response(a),a.title));
 assert.equal(wikiPage(response({...a,pageprops:{disambiguation:''}}),a.title),null);
 assert.equal(wikiPage(response({...a,title:'Otra planta',extract:'Otra planta.'}),a.title),null);
});
test('La ficha conserva fuentes, foto en revisión, datos no disponibles y navegación de retorno',()=>{
 const h=read('especie.html'),s=read('species-detail.js'),bridge=read('mapbiomas-history.js');
 assert.match(h,/id="sp-back"/);assert.match(h,/assets\/species-study.js/);assert.match(h,/species-detail.css/);
 for(const name of ['Descripción e identificación','Hábitat','Distribución','Función ecológica','Conservación y amenazas','Clasificación taxonómica y fuentes externas'])assert.ok(s.includes(name));
 assert.ok(s.includes("photo?.status==='withheld'"));assert.ok(s.includes('Información específica no disponible'));assert.ok(s.includes('textContent'));assert.doesNotMatch(s,/innerHTML/);
 assert.ok(!bridge.includes('mapbiomas-entry'));assert.ok(bridge.includes('window.location.replace'));
 const curated=ctx.window.BIOSIG_SPECIES_STUDY;assert.equal(Object.keys(curated).length,6);
 for(const p of Object.values(curated))assert.ok(p.sources.length>=2&&p.description&&p.habitat&&p.distribution&&p.role&&p.conservation);
});


test('Las fichas individuales no repiten la descripción del área protegida',()=>{
 const s=read('species-detail.js');
 assert.doesNotMatch(s,/Relación con el área protegida|profile\.description/);
 assert.match(s,/Especie o grupo destacado en:/);
 assert.match(s,/Atlas SNAP 2026, página/);
 assert.match(s,/Información biológica/);
 assert.match(s,/Fotografía del registro/);
});
