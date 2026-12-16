import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const load=(file,name)=>JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets',file),'utf8')+'\nJSON.stringify('+name+')',{window:{}}));
const images=load('atlas-images.js','window.ATLAS_IMAGES');
const profiles=load('atlas-profiles.js','ATLAS_PROFILES');
const conservation=load('atlas-conservation.js','ATLAS_CONSERVATION');
const geo=load('protected-areas.js','PROTECTED_AREAS');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const context=vm.createContext({
 PROTECTED_AREAS:geo,
 ATLAS_PROFILES:profiles,
 ATLAS_GENERAL:load('atlas-general.js','ATLAS_GENERAL'),
 ATLAS_CONSERVATION:conservation,
 ATLAS_METRICS:load('atlas-metrics.js','ATLAS_METRICS'),
 esc:escapeHtml,
 window:{ATLAS_IMAGES:images,AREA_PHOTOS:load('photos.js','window.AREA_PHOTOS')}
});
vm.runInContext(fs.readFileSync(path.join(root,'map/explorer.js'),'utf8'),context);

const reviewedPhotos=[
 {
  scientific:'Polylepis incana',slots:[[20,2],[48,2],[72,6]],
  src:'assets/atlas-images/polylepis-incana-eric-schmidt.webp',author:'Eric Schmidt',
  source:'https://www.inaturalist.org/photos/505027569',license:'CC BY 4.0',licensePath:'/licenses/by/4.0'
 },
 {
  scientific:'Polylepis reticulata',slots:[[22,2],[91,2]],
  src:'assets/atlas-images/polylepis-reticulata-mark-wagner.webp',author:'Mark Wagner',
  source:'https://www.inaturalist.org/photos/56114154',license:'CC BY 4.0',licensePath:'/licenses/by/4.0'
 },
 {
  scientific:'Polylepis pauta',slots:[[27,2]],
  src:'assets/atlas-images/polylepis-pauta-dick-culbert.webp',author:'Dick Culbert',
  source:'https://commons.wikimedia.org/wiki/File:Polylepis_pauta_-_Flickr_-_Dick_Culbert.jpg',license:'CC BY 2.0',licensePath:'/licenses/by/2.0'
 },
 {
  scientific:'Mobula birostris',slots:[[66,1],[67,1],[68,2]],
  src:'assets/atlas-images/mobula-birostris-victor-chocho.webp',author:'Victor E. Chocho',
  source:'https://www.inaturalist.org/photos/594917798',license:'CC BY 4.0',licensePath:'/licenses/by/4.0'
 }
];

function renderViews(page){
 const id=Object.keys(profiles).find(id=>profiles[id].page===page);
 assert.ok(id,'La página revisada pertenece a una ficha publicada: '+page);
 context.area=geo.features.find(feature=>feature.properties.id===id).properties;
 const compact=vm.runInContext('atlasProfileMarkup(area)',context);
 assert.doesNotMatch(compact,/atlas-species-image|atlas-species-card/,'Las fotos de especies se reservan para la ficha ampliada y el comparador: '+page);
 return [
  ['ampliada',vm.runInContext('atlasProfileMarkup(area,{expanded:true})',context)],
  ['comparador',vm.runInContext('atlasCompareCard(area)',context)]
 ];
}

test('Las nueve sustituciones usan las cuatro fotografías verificadas con su propia autoría y licencia',()=>{
 for(const expected of reviewedPhotos)for(const [page,slot] of expected.slots){
  const photo=images[page].species[slot-1],label='Página '+page+', posición '+slot;
  assert.equal(photo.src,expected.src,label);
  assert.equal(photo.depictedScientific,expected.scientific,label+' identifica el taxón de la foto');
  assert.equal(photo.scientific||photo.common,expected.scientific,label+' corresponde al rótulo de conservación');
  assert.equal(photo.source,expected.source,label+' conserva la página de la foto verificada');
  assert.equal(photo.author,expected.author,label+' reconoce al autor');
  assert.equal(photo.license,expected.license,label+' conserva la versión comprobada');
  const license=new URL(photo.licenseUrl);
  assert.equal(license.protocol,'https:');
  assert.equal(license.hostname,'creativecommons.org');
  assert.equal(license.pathname.replace(/\/$/,''),expected.licensePath,label+' enlaza la licencia correcta');
  assert.equal(photo.sourceType,'reference');
  assert.notEqual(photo.status,'withheld');
  assert.equal(photo.displaySlot,slot);
  for(const key of ['sourcePage','sourceSlot','sourceXref'])assert.equal(photo[key],null,label+' no atribuye la foto externa a la extracción del Atlas');
  assert.ok(photo.replaces?.src&&photo.replaces.src!==photo.src,label+' conserva la procedencia de la sustitución');
  assert.match(photo.sourceNote,/no documenta una observación en esta área/,label+' no presenta la referencia como prueba local');
  for(const [view,html] of renderViews(page)){
   assert.ok(html.includes('src="'+escapeHtml(photo.src)+'"'),label+' se muestra en '+view);
   assert.ok(html.includes('href="'+escapeHtml(photo.source)+'"'),label+' enlaza la fuente en '+view);
   assert.ok(html.includes(escapeHtml(photo.author)),label+' acredita al autor en '+view);
   assert.ok(html.includes('href="'+escapeHtml(photo.licenseUrl)+'"'),label+' enlaza la licencia en '+view);
   assert.ok(html.includes(escapeHtml(photo.license))&&html.includes(escapeHtml(photo.sourceNote)),label+' explica condiciones y alcance en '+view);
   assert.ok(!html.includes(escapeHtml(photo.replaces.src)),label+' no carga ni enlaza la foto sustituida en '+view);
  }
 }
});

test('Las dos fotografías retenidas no se cargan en ninguna vista y Arenillas mantiene el nombre pendiente',()=>{
 const withheld=Object.values(images).flatMap(entry=>entry.species.filter(photo=>photo.status==='withheld').map(photo=>[entry.page,photo.sourceSlot,photo.src]));
 assert.deepEqual(withheld,[[48,4,'assets/atlas-images/p48-species-4.webp'],[76,2,'assets/atlas-images/p76-species-2.webp']]);
 for(const [page,slot,src] of withheld){
  const photo=images[page].species[slot-1];
  assert.ok(photo.reviewNote);
  for(const [view,html] of renderViews(page)){
   assert.ok(!html.includes(src),'La foto retenida no se carga ni se enlaza: '+page+' '+view);
   assert.equal((html.match(/class="atlas-species-image"/g)||[]).length,5,'Se muestran solo las otras cinco fotos: '+page+' '+view);
   assert.ok(html.includes(escapeHtml(photo.common))&&html.includes(escapeHtml(photo.scientific)),'Se conserva el rótulo de origen: '+page+' '+view);
   assert.ok(html.includes('Fotografía en revisión')&&html.includes(escapeHtml(photo.reviewNote)),'Se explica la ausencia: '+page+' '+view);
   if(page===76){
    assert.equal(photo.nameStatus,'review');
    assert.equal(photo.scientific,'Pyrrhura albifrons','No se inventa un taxón de sustitución para Arenillas');
    assert.ok(html.includes('Nombre del Atlas en revisión'),'El nombre de Arenillas se presenta como pendiente en '+view);
   }
  }
 }
});

test('El paquete de imágenes reproduce las cuatro sustitutas y excluye la manta descartada',()=>{
 const archive=JSON.parse(gunzipSync(fs.readFileSync(path.join(root,'source-assets/atlas-images.json.gz'))));
 const archived=new Map(archive.files.map(file=>[file.name,file]));
 const obsolete='mobula-birostris-dan-bender.webp';
 assert.ok(!archived.has(obsolete),'La foto identificada como Mobula yarae no vuelve a generarse en el build');
 assert.ok(!fs.existsSync(path.join(root,'map/assets/atlas-images',obsolete)),'La foto anterior tampoco persiste en los recursos generados');
 for(const expected of reviewedPhotos){
  const name=path.basename(expected.src),record=archived.get(name);
  assert.ok(record,'El build dispone de '+name);
  const bytes=fs.readFileSync(path.join(root,'map',expected.src));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,'WebP completo: '+name);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256,'El recurso generado coincide con el paquete: '+name);
  assert.deepEqual(bytes,Buffer.from(record.data,'base64'),'La materialización conserva los bytes de '+name);
 }
 const current=Object.values(images).flatMap(entry=>[entry.hero,...entry.species]);
 assert.ok(current.every(photo=>!photo.src.endsWith(obsolete)),'Ninguna referencia vigente apunta a la manta descartada');
});
