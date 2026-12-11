import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Pictogramas: manglar, bosques inundables, palmas y vegetacion diferenciados',()=>{
 const ctx=vm.createContext({PROTECTED_AREAS:{features:[],metadata:{}},window:{}});
 vm.runInContext(read('map/explorer.js'),ctx);
 const run=(label,kind='ecosystems')=>vm.runInContext('atlasMetricIconType('+JSON.stringify(label)+','+JSON.stringify(kind)+')',ctx);
 for(const [label,expected] of [['Bosque inundado de la llanura aluvial de la Amazonía','flooded-forest'],['Bosque inundado de palmas de la llanura aluvial de la Amazonía','flooded-palms'],['Bosque inundable de la llanura aluvial de los ríos de origen amazónico','seasonal-flooded'],['Bosque inundado de llanura aluvial del Chocó Ecuatorial','flooded-choco'],['Manglar','mangrove'],['Páramo','paramo'],['Pastizal','pasture'],['Arbustal','shrub'],['Herbazal','grass']]){assert.equal(run(label),expected);assert.ok(vm.runInContext('atlasMetricIcon('+JSON.stringify(expected)+')',ctx).includes('<svg'));}
});
test('La elección territorial es libre y la matriz temporal de 2B es opcional',()=>{
 for(const id of ['2A','2B','3A','3B']){
  const page=read('map/guias/guia-'+id+'.html');
  assert.match(page,/class="action primary" href="\/map\/index\.html"/);
  assert.doesNotMatch(page,/index\.html\?compare=/);
 }
 const page=read('map/guias/guia-2B.html');
 assert.match(page,/Planta o hábitat 1/);
 assert.match(page,/Planta o hábitat 2/);
 assert.match(page,/Ambas opciones se evalúan igual/);
 const optional=page.match(/<details class="guide-optional" id="opcional-mapbiomas[^"]*">([\s\S]*?)<\/details>/);
 assert.ok(optional && optional[1].includes('Cobertura 1 (ha)') && optional[1].includes('2025'));
});
test('Mapa temporal: piloto separado y comparacion porcentual condicionada',()=>{const s=read('map/mapbiomas-page.js');assert.match(s,/requested==='compare'&&!params.has\('to'\)\)to.value='2025'/);assert.match(read('map/mapbiomas.html'),/Abrir piloto 2024/);});
test('Referencia fotografica corregida y respaldo taxonomico local',()=>{assert.match(read('map/species-detail.js'),/commons\/2\/27\/Ucides_occidentalis\.jpg/);const ctx={window:{}};vm.runInNewContext(read('map/assets/species-reference-index.js'),ctx);assert.ok(Object.keys(ctx.window.BIOSIG_SPECIES_REFERENCE_INDEX).length>100);});

test('Mediciones aproximadas y validacion de coordenadas',()=>{
 const ctx={module:{exports:{}}};vm.runInNewContext(read('map/study-tools.js'),ctx);
 const {distance,polygonArea,validPoint}=ctx.module.exports;
 assert.ok(Math.abs(distance([0,0],[0,1])-111195)<100);
 assert.equal(distance([0,0],[0,0]),0);assert.equal(polygonArea([[0,0],[0,1]]),0);
 assert.ok(Math.abs(polygonArea([[0,0],[0,1],[1,1],[1,0]])-12363718145)<1000000);
 assert.ok(validPoint([-1.5,-78.6]));assert.ok(!validPoint([91,0]));
});
test('Las nuevas fichas biologicas se conservan localmente con fuentes',()=>{
 const ctx={window:{}};vm.runInNewContext(read('map/assets/species-study.js'),ctx);const data=ctx.window.BIOSIG_SPECIES_STUDY;
 for(const n of ['Tremarctos ornatus','Tapirus pinchaque','Panthera onca','Megaptera novaeangliae','Rhizophora mangle','Avicennia germinans','Spizaetus isidori','Leopardus pardalis','Ateles fusciceps']){assert.ok(data[n].family&&data[n].habitat&&data[n].distribution&&data[n].sources.length);}
});
test('Cache de fotos opcional con respaldo original y atribucion intacta',()=>{const s=read('map/species-detail.js');assert.match(s,/probeCachedPhoto/);assert.match(s,/return probePhoto\(record.url\)/);assert.match(read('build.mjs'),/cacheReferencePhotos/);});

test('La revision científica conserva el Atlas y distingue referencias de identificaciones',()=>{const report=JSON.parse(read('docs/revision-especies-2026-12-08.json'));assert.equal(report.records.length,468);assert.equal(report.summary.exact,376);assert.equal(report.summary.reference,74);const ctx={window:{}};vm.runInNewContext(read('map/assets/species-name-review.js'),ctx);const names=ctx.window.BIOSIG_NAME_REVIEW;assert.ok(Object.values(names).some(x=>x.taxon==='Oreopanax ecuadoriensis'));assert.ok(Object.values(names).some(x=>x.taxon==='Ceiba trischistandra'));assert.ok(Object.values(names).some(x=>x.provisional&&x.taxon==='Alouatta palliata'));assert.ok(Object.values(names).some(x=>!x.taxon&&/Arenillas/.test(x.note)));});

test('La ampliacion visual conserva fuentes y licencias, y no sustituye identificaciones dudosas',()=>{const s=read('map/species-detail.js'),a=s.indexOf('const PUBLISHED_SPECIES_PHOTOS=Object.freeze('),b=s.indexOf('});',a);const photos=JSON.parse(s.slice(a+'const PUBLISHED_SPECIES_PHOTOS=Object.freeze('.length,b+1));for(const n of ["Centrolene zarza","Coendou sangay","Pristimantis erythros","Neomorphus radiolosus"]){assert.equal(photos[n].scientific,n);assert.match(photos[n].license,/^CC BY/);assert.ok(photos[n].source&&photos[n].credit&&photos[n].licenseURL);}assert.equal(photos['Neomorphus radiolosus'].mediaKind,'fotograma');assert.ok(photos['Coendou sangay'].moderateResolution);assert.match(s,/allowModerate&&moderateResolution/);const ctx={window:{}};vm.runInNewContext(read('map/assets/species-name-review.js'),ctx);assert.ok(Object.values(ctx.window.BIOSIG_NAME_REVIEW).some(r=>r.blockReference&&/O\. vulgaris/.test(r.note)));assert.ok(Object.values(ctx.window.BIOSIG_NAME_REVIEW).some(r=>r.blockReference&&r.taxon==='Sylvilagus andinus'));});

test('La consulta GBIF conserva los metadatos y no convierte coincidencias en presencia local',()=>{const ctx={window:{}};vm.runInNewContext(read('map/assets/species-gbif-snapshot.js'),ctx);const data=ctx.window.BIOSIG_GBIF_SNAPSHOT;assert.equal(Object.keys(data).length,95);for(const [name,r] of Object.entries(data)){assert.equal(r.name,name);assert.ok(Number.isSafeInteger(r.key));assert.ok(['ACCEPTED','SYNONYM'].includes(r.status));assert.ok(!Object.hasOwn(r,'places'));}const report=JSON.parse(read('docs/revision-especies-2026-12-08.json'));assert.equal(report.summary.exact+report.summary.reference+report.summary.pending,468);assert.equal(report.summary.taxonomicMetadata,0);assert.equal(report.summary.group,17);assert.equal(report.summary.unresolved,1);assert.match(read('map/species-detail.js'),/Ficha parcial: metadatos taxonómicos/);});

test('Las revisiones de 2025–2026 distinguen taxones americanos y conservan el dato original',()=>{const ctx={window:{}};vm.runInNewContext(read('map/assets/species-name-review.js'),ctx);const r=ctx.window.BIOSIG_NAME_REVIEW;assert.equal(r['33:fauna:2'].taxon,'Numenius hudsonicus');assert.equal(r['55:fauna:2'].taxon,'Ardea egretta');assert.ok(r['33:fauna:2'].blockReference&&r['55:fauna:2'].blockReference&&r['55:fauna:1'].provisional);});

test('Cierre de los 32 registros: se conserva la incertidumbre y no se inventan identificaciones',()=>{const report=JSON.parse(read('docs/revision-especies-2026-12-08.json'));assert.equal(report.summary.editorialReviewed,468);assert.equal(report.summary.editorialUnreviewed,0);assert.equal(report.summary.exact+report.summary.reference+report.summary.group+report.summary.unresolved,468);const ctx={window:{}};vm.runInNewContext(read('map/assets/species-name-review.js'),ctx);const r=ctx.window.BIOSIG_NAME_REVIEW;assert.equal(r['48:flora:1'].taxon,'Stelis excelsa');assert.ok(r['48:flora:1'].blockReference);assert.equal(r['56:fauna:4'].taxon,'Octopus mimus');assert.ok(r['56:fauna:4'].provisional);assert.ok(r['76:fauna:0'].unresolved&&!r['76:fauna:0'].taxon);const groups=Object.values(r).filter(v=>v.group);assert.equal(groups.length,17);for(const v of groups){assert.ok(v.group.family&&v.group.habitat&&v.group.distribution&&v.group.role&&v.group.conservation&&v.group.source);assert.ok(v.blockReference);}assert.match(read('map/species-detail.js'),/Imagen conservada del catálogo original/);});

test('Herramientas complementarias plegadas por defecto y navegación principal accesible',()=>{
 const src=read('map/study-tools.js');
 assert.match(src,/createElement\('details'\)/);
 assert.match(src,/panel\.open=false/);
 assert.match(src,/<summary class="study-tools-summary">/);
 assert.match(src,/Herramientas complementarias del SIG/);
 assert.match(src,/BIOSIG_STUDY_ACTIVE=\(\)=>panel\.open&&mode\.value!=='none'/);
 assert.match(src,/if\(!panel\.open\|\|k==='none'/);
 assert.match(src,/panel\.addEventListener\('toggle',\(\)=>\{if\(!panel\.open\)\{mode\.value='none';draw\(\)/);
 for(const id of ['study-mode','study-center','study-undo','study-clear','study-export','study-svg','study-result'])assert.ok(src.includes('id="'+id+'"'));
 assert.match(read('map/explorer.js'),/href="\.\.\/index\.html#inicio" target="_top"/);
 assert.match(read('map/explorer.js'),/Volver a la página principal/);
 assert.match(read('map/styles.css'),/\.continental-explorer \.map-home-nav\{display:flex;position:static/);
 assert.ok(fs.existsSync(new URL('../index.html',import.meta.url)));
});

test('El cambio se calcula sobre las hectáreas identificadas del primer año', () => {
 const sandbox={module:{exports:{}}};
 vm.runInNewContext(read('map/mapbiomas-page.js'),sandbox);
 const {mappedChange}=sandbox.module.exports;
 assert.equal(mappedChange(100,115).percentage,'+15 %');
 assert.equal(mappedChange(100,90).percentage,'-10 %');
 assert.equal(mappedChange(100,100).percentage,'0 %');
 assert.equal(mappedChange(0,10).percentage,'Sin base (0 ha)');
 assert.equal(mappedChange(0,10).delta,10);
});
