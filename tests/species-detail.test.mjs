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
const {recordFor,exactTaxon,gbifMatch,openPhoto,wikiPage,highResolution,referenceAllowed,observationPhotos,catalogPhoto,reviewedPhoto,publishedPhoto,localPhoto}=ctx.module.exports;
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
 const curated=ctx.window.BIOSIG_SPECIES_STUDY;assert.equal(Object.keys(curated).length,187);
 for(const p of Object.values(curated))assert.ok(p.sources.length>=1&&p.description&&p.habitat&&p.distribution&&p.family);
});


test('Las fichas individuales no repiten la descripción del área protegida',()=>{
 const s=read('species-detail.js');
 assert.doesNotMatch(s,/Relación con el área protegida|profile\.description/);
 assert.match(s,/Especie o grupo destacado en:/);
 assert.match(s,/Atlas SNAP 2026, página/);
 assert.match(s,/Información biológica/);
 assert.doesNotMatch(s,/const photos=box\('Fotografía del registro'/);
});


test('La fotografía externa se valida por resolución y las miniaturas originales no se estiran',()=>{
 assert.equal(highResolution(64,64),false);assert.equal(highResolution(800,300),false);
 assert.equal(highResolution(960,640),true);assert.equal(highResolution(600,1000),true);
 const s=read('species-detail.js'),css=read('species-detail.css');
 assert.ok(s.includes("const extra=box('Fotografía de la especie'"));
 assert.match(s,/localPhotoFigure\(rec,original\)/,'La imagen del catálogo se conserva localmente');
 assert.match(s,/highResolution\(img\.naturalWidth,img\.naturalHeight\)/);
 assert.match(css,/sp-original img\{width:auto;max-width:100%;height:auto/);
 assert.match(s,/No se encontró una fotografía de alta resolución/);
});
test('Selección fotográfica automática: taxón exacto, observaciones de investigación y licencia abierta',()=>{
 const taxon={id:1,name:'Lycalopex culpaeus'},p={id:4,attribution:'Autor, CC BY',license_code:'cc-by',url:'https://inaturalist-open-data.s3.amazonaws.com/photos/4/square.jpg',original_dimensions:{width:1200,height:800}};
 const valid={id:12,taxon,quality_grade:'research',captive:false,photos:[p]};
 const bad=[{...valid,id:13,taxon:{id:2}},{...valid,id:14,quality_grade:'needs_id'},{...valid,id:15,captive:true},{...valid,id:16,photos:[{...p,id:5,url:p.url.replace('/4/','/5/'),license_code:'cc-by-nc'}]},{...valid,id:17,photos:[{...p,id:6,url:p.url.replace('/4/','/6/'),original_dimensions:{width:100,height:100}}]}];
 assert.equal(observationPhotos(bad,taxon,true).length,0);
 const selected=observationPhotos([valid,valid,...bad],taxon,true);
 assert.equal(selected.length,1);assert.match(selected[0].url,/large\.jpg$/);assert.match(selected[0].observation,/observations\/12$/);
 assert.match(selected[0].context,/Ecuador continental/);
 assert.equal(referenceAllowed({species:{scientific:taxon.name},photo:{status:'withheld'}}),false);
 assert.equal(referenceAllowed({species:{scientific:taxon.name},nameReview:true}),false);
 assert.equal(referenceAllowed({species:{scientific:''}}),false);
 assert.equal(referenceAllowed({species:{scientific:taxon.name}}),true);
});


test('El jaguar utiliza una referencia fotográfica revisada, sin recurrir a la imagen reportada',()=>{
 let n=0;
 for(const [page,entry] of Object.entries(catalog))for(const kind of ['flora','fauna'])for(const [index,v] of entry[kind].entries()){
  const r=recordFor(new URLSearchParams({page,kind,index}),catalog,images,profiles);
  const p=reviewedPhoto(r);
  if(v.scientific==='Panthera onca'&&referenceAllowed(r)){assert.equal(p.visualStatus,'photograph');assert.equal(p.replacesPhotoId,53458442);assert.equal(p.credit,'Charles J. Sharp');assert.ok(highResolution(p.width,p.height));assert.match(p.licenseURL,/by-sa\/4\.0/);n++;}
  else assert.equal(p,null);
 }
 assert.equal(n,11);
 const s=read('species-detail.js');assert.match(s,/main\.replaceChildren\(intro,extra,layout\)/);
 assert.match(s,/\[1668,4586,4729\]\.includes\(p\.sourceXref\)/);
 assert.match(s,/No se muestra una ilustración ni una miniatura/);
});


test('Los bloques de estudio ocupan todo el ancho sin una columna vacía',()=>{
 const s=read('species-detail.js'),css=read('species-detail.css'),h=read('especie.html');
 assert.match(s,/const layout=el\('div',null,'sp-grid'\);/);
 assert.doesNotMatch(s,/layout\.append\(left,right\)|right\.append\(/);
 for(const section of ['learning','taxonomyBox','wiki','activity'])assert.ok(s.includes('layout.append('+section+');'));
 assert.match(css,/\.sp-grid\{display:grid;grid-template-columns:minmax\(0,1fr\);/);
 assert.match(css,/\.sp-grid>\.sp-box\{width:100%;margin-bottom:0\}/);
 assert.match(h,/species-detail\.css\?v=7/);
 assert.match(h,/species-detail\.js\?v=13/);
 assert.match(s,/main\.replaceChildren\(intro,extra,layout\)/);
});


test('La marca BioSIG se presenta como una sola palabra, sin separación interna',()=>{
 const h=read('especie.html'),css=read('species-detail.css');
 assert.match(h,/<span class="sp-wordmark">BioSIG<\/span>/);
 assert.doesNotMatch(h,/Bio<strong>|Bio SIG/);
 assert.match(css,/\.sp-brand \.sp-wordmark\{white-space:nowrap\}/);
 assert.doesNotMatch(css,/\.sp-brand strong\{/);
});


test('Diez taxones aportados reciben información documentada sin inventar los campos faltantes',()=>{
 const data=ctx.window.BIOSIG_SPECIES_STUDY;
 const names=['Atelopus bomolochos','Atelopus nanay','Hyalinobatrachium mashpi','Hyloscirtus tolkieni','Eriocnemis godini','Chaetocercus berlepschi','Magnolia mashpi','Puya lanata','Humiriastrum procerum','Guzmania dalstroemii'];
 for(const name of names){const p=data[name];assert.ok(p.family&&p.description&&p.habitat&&p.distribution&&p.sources.length>=2&&p.photoNote&&p.photoSources.length);}
 assert.match(data['Eriocnemis godini'].conservation,/posiblemente extinto/);
 assert.match(data['Guzmania dalstroemii'].distribution,/necesita contraste/);
 assert.match(data['Magnolia mashpi'].photoNote,/espécimen preservado/);
 assert.equal(data['Puya lanata'].role,undefined);
 assert.equal(data['Puya lanata'].conservation,undefined);
});
test('La figura fotográfica del holotipo de Hyloscirtus tolkieni procede de la publicación original',()=>{
 const r={species:{scientific:'Hyloscirtus tolkieni'}};
 const p=publishedPhoto(r);assert.equal(p.license,'CC BY 4.0');assert.match(p.source,/90290\.figure2/);assert.match(p.context,/mismo ejemplar vivo/);
 assert.equal(publishedPhoto({...r,nameReview:true}),null);
 assert.equal(publishedPhoto({species:{scientific:'Puya lanata'}}),null);
});


test('Referencias fotográficas adicionales conservan taxón, autor y licencia',()=>{
 for(const name of ['Atelopus bomolochos','Chaetocercus berlepschi','Hyalinobatrachium mashpi']){
  const rec={species:{scientific:name}};
  const p=publishedPhoto(rec);assert.equal(p.scientific,name);assert.ok(p.credit&&p.source&&p.licenseURL);
  for(const a of p.alternatives||[])assert.equal(a.scientific,name);
  assert.equal(publishedPhoto({...rec,nameReview:true}),null);
 }
 assert.equal(publishedPhoto({species:{scientific:'Atelopus nanay'}}),null);
 assert.equal(publishedPhoto({species:{scientific:'Magnolia mashpi'}}),null);
 assert.equal(publishedPhoto({species:{scientific:'Atelopus bomolochos'}}).license,'CC BY-NC-ND 4.0');
 assert.equal(publishedPhoto({species:{scientific:'Chaetocercus berlepschi'}}).alternatives[0].license,'CC BY 4.0');
});

test('Las imágenes locales se recuperan en las fichas sin volver a publicar las cinco retenidas',()=>{
 let restored=0,excluded=0;
 for(const [page,entry] of Object.entries(catalog))for(const kind of ['flora','fauna'])for(const [index,v] of entry[kind].entries()){
  const rec=recordFor(new URLSearchParams({page,kind,index}),catalog,images,profiles);
  const p=localPhoto(rec);
  if(rec.photo.status==='withheld'||[1668,4586,4729].includes(rec.photo.sourceXref)){assert.equal(p,null);excluded++;continue;}
  assert.ok(p,rec.species.common+' '+page);assert.ok(fs.existsSync(new URL(p.src,dir)),p.src);restored++;
 }
 assert.equal(restored,463);assert.equal(excluded,5);
 const fox=recordFor(new URLSearchParams('page=21&kind=fauna&index=0'),catalog,images,profiles);
 assert.equal(localPhoto(fox).src,'assets/atlas-images/p21-species-3.webp');
 assert.equal(publishedPhoto(fox).credit,'Dallas Krentzel');
 assert.equal(publishedPhoto({species:{scientific:'Ucides occidentalis'}}).license,'CC BY-SA 4.0');
 const s=read('species-detail.js');assert.match(s,/loadReference\(rec,remote\)/);assert.match(s,/extra\.append\(local\)/);
});
