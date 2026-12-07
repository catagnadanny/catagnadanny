import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const load=(file,name)=>JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets',file),'utf8')+'\nJSON.stringify('+name+')',{window:{}}));
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

test('La información de visita se mantiene vinculada a la página y al área de origen',()=>{
 const profiles=load('atlas-profiles.js','ATLAS_PROFILES');
 const visits=load('atlas-visits.js','window.ATLAS_VISITS');
 const images=load('atlas-visit-images.js','window.ATLAS_VISIT_IMAGES');
 const geography=load('protected-areas.js','PROTECTED_AREAS');
 const context=vm.createContext({window:{ATLAS_VISITS:visits,ATLAS_VISIT_IMAGES:images}});
 vm.runInContext(fs.readFileSync(path.join(root,'map/atlas-visit.js'),'utf8'),context);
 assert.equal(Object.keys(visits).length,78);
 assert.equal(Object.keys(images).length,78);
 for(const feature of geography.features){
  const area=feature.properties,page=profiles[area.id].page,record=visits[page],photos=images[page];
  assert.equal(record?.page,page,area.name+' conserva su página de datos');
  assert.equal(photos?.page,page,area.name+' conserva su página de fotografías');
  context.area=area;context.page=page;
  const html=vm.runInContext('atlasVisitMarkup(area,page)',context);
  assert.ok(html.includes('Información publicada en el Atlas SNAP 2026'),area.name+' identifica la fecha de la fuente');
  assert.ok(html.includes('Confirma condiciones de acceso y horarios'),area.name+' distingue información publicada y condiciones de visita');
  for(const key of ['access','hours','attractions','recommendations','cultural','education','restrictions']){
   assert.equal(typeof record[key],'string',area.name+' '+key+' tiene texto o ausencia explícita');
   if(record[key])assert.ok(html.includes(escapeHtml(record[key])),area.name+' conserva '+key);
  }
  for(const key of ['facilities','activities']){
   assert.ok(Array.isArray(record[key]));
   for(const item of record[key])assert.ok(html.includes(escapeHtml(item)),area.name+' conserva '+item);
  }
  for(const section of record.extraSections||[])if(section.text)assert.ok(html.includes(escapeHtml(section.text)),area.name+' conserva '+section.title);
  for(const item of record.contacts)assert.ok(html.includes(escapeHtml(item.value)),area.name+' conserva el contacto');
  for(const item of record.carbon){
   for(const key of ['label','value','unit'])assert.ok(html.includes(escapeHtml(item[key])),area.name+' conserva carbono '+key);
   assert.ok(['MtC','tC','tC/ha'].includes(item.unit),area.name+' tiene una unidad de carbono publicada');
  }
  for(const photo of [photos.access,...photos.attractions,photos.education,...(photos.otherSections||[]).flatMap(section=>section.photos||[])].filter(Boolean)){
   assert.equal(photo.sourcePage,page,area.name+' usa fotos de su propia página');
   assert.ok(Number.isInteger(photo.sourceXref)&&photo.sourceXref>0);
   assert.match(photo.src,/^assets\/atlas-visit-images\/[A-Za-z0-9_-]+\.webp$/);
   assert.ok(html.includes('src="'+escapeHtml(photo.src)+'"'),area.name+' muestra la fotografía');
   assert.ok(photo.alt&&photo.credit&&html.includes(escapeHtml(photo.alt)),area.name+' conserva descripción y fuente');
   assert.ok(Number.isInteger(photo.width)&&photo.width>0&&Number.isInteger(photo.height)&&photo.height>0);
   const bytes=fs.readFileSync(path.join(root,'map',photo.src));
   assert.equal(bytes.toString('ascii',0,4),'RIFF');
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
  }
  assert.ok(!html.includes('undefined')&&!html.includes('NaN'),area.name+' no tiene valores incompletos');
 }
});

test('Antisana conserva los datos legibles de la ficha de referencia, con unidades diferenciadas',()=>{
 const record=load('atlas-visits.js','window.ATLAS_VISITS')[27];
 const photos=load('atlas-visit-images.js','window.ATLAS_VISIT_IMAGES')[27];
 const metrics=load('atlas-metrics.js','ATLAS_METRICS')[27];
 assert.match(record.access,/P[ií]ntag/i);
 assert.match(record.access,/La Mica/i);
 assert.match(record.hours,/08h00/);
 assert.match(record.hours,/16h00/);
 assert.match(record.hours,/17h00/);
 assert.ok(record.contacts.some(item=>item.type==='email'&&item.value==='antisana@ambienteyenergia.gob.ec'));
 for(const [value,unit] of [['25,84','MtC'],['217,28','tC/ha'],['53,48','tC/ha']])assert.ok(record.carbon.some(item=>item.value===value&&item.unit===unit),'Carbono '+value+' '+unit);
 assert.equal(photos.attractions.length,3);
 assert.ok(photos.access&&photos.education);
 assert.equal(metrics.coverage.length,6);
 assert.equal(metrics.ecosystems.length,6);
 assert.ok(metrics.coverage.some(row=>row.label==='Otras coberturas'&&row.ha==='722,34'));
 assert.ok(metrics.ecosystems.some(row=>row.code==='AsSn01'&&row.ha==='9.961,17'));
});

test('La ficha ampliada carga los nuevos recursos y conserva las imágenes existentes',()=>{
 const html=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 for(const file of ['assets/atlas-visits.js','assets/atlas-visit-images.js','atlas-visit.js']){
  assert.ok(html.includes('src="'+file+'"'));
  assert.ok(html.indexOf(file)<html.indexOf('src="explorer.js"'));
 }
 const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');
 assert.ok(explorer.includes('atlasVisitMarkup(a,r.p.page,{attractionPhotos:false})'));
 assert.ok(explorer.includes('.atlas-hero-image,.atlas-species-image,.atlas-album-image,.atlas-visit-image'));
 const materializer=fs.readFileSync(path.join(root,'scripts/materialize-atlas-images.mjs'),'utf8');
 for(const name of ['atlas-images','atlas-visit-images'])assert.ok(materializer.includes("materializeArchive(root,'"+name+"')"));
});

test('Los textos y enlaces importados de la ficha no se interpretan como código',()=>{
 const context=vm.createContext({window:{}});
 vm.runInContext(fs.readFileSync(path.join(root,'map/atlas-visit.js'),'utf8'),context);
 context.contacts=[{type:'email',value:'" onmouseover="alert(1)@bad.test'},{type:'phone',value:'javascript:alert(1)'},{type:'email',value:'antisana@ambienteyenergia.gob.ec'}];
 const html=vm.runInContext('atlasVisitContactsMarkup(contacts)',context);
 assert.ok(!html.includes('href="javascript:'));
 assert.ok(!html.includes(' onmouseover="'));
 assert.ok(html.includes('mailto:antisana@ambienteyenergia.gob.ec'));
 context.photo={src:'assets/../private.webp',alt:'Una imagen'};
 assert.equal(vm.runInContext("atlasVisitPhotoMarkup(photo,'access',27)",context),'');
 context.window.ATLAS_VISITS={27:{access:'<script>alert(1)</script>',facilities:[],activities:[],contacts:[],carbon:[]}};
 const markup=vm.runInContext("atlasVisitMarkup({name:'Antisana'},27)",context);
 assert.ok(markup.includes('&lt;script&gt;'));
 assert.ok(!markup.includes('<script>'));
});
