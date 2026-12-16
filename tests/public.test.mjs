import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bibliography,photos,thesisSections} from '../data.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const elements=new Map();
function el(key){if(!elements.has(key))elements.set(key,{innerHTML:'',setAttribute(){},removeAttribute(){},focus(){},classList:{remove(){},toggle(){return false}}});return elements.get(key)}
const context=vm.createContext({bibliography,photos,thesisSections,console,URL,Date,location:{hash:'#inicio'},window:{scrollTo(){},addEventListener(){}},document:{querySelector:el,querySelectorAll:()=>[],addEventListener(){},title:''}});
const code=fs.readFileSync(path.join(root,'app.js'),'utf8').replace(/^import .*?;\n/,'');
vm.runInContext(code,context);
const render=(fn)=>vm.runInContext(fn,context);
test('Inicio conserva identidad de tesis y orden académico',()=>{const html=render('home()');for(const text of ['Danny Israel Catagña Rios','Facultad de Ciencias de la Educación, Humanas y Tecnologías','Introducción','Objetivo general','Justificación'])assert.ok(html.includes(text),text);assert.ok(html.indexOf('Introducción')<html.indexOf('Objetivo general'));assert.ok(html.indexOf('Objetivo general')<html.indexOf('Justificación'));assert.doesNotMatch(html,/learning-topic-card|Recursos para aprender con el territorio|Cómo aprender con BioSIG|Conocer los recursos/);assert.equal((html.match(/<h1>/g)||[]).length,1)});
test('Dos temas mantienen correspondencia curricular y materiales complementarios opcionales',()=>{const html=render('catalog()');assert.ok(html.includes('Ecuador, país megadiverso'));assert.ok(html.includes('Conservación de la biodiversidad en el Ecuador'));assert.doesNotMatch(html,/Unidad [12]/);assert.ok(!html.includes('aria-busy="true"'),'El catálogo de lecciones no espera una consulta al servidor');for(const id of [1,2]){const unit=render(`unit(${id})`);assert.ok(unit.includes(`unidad-${id}`));assert.ok(unit.includes('aria-busy="true"'));assert.match(unit,/Materiales complementarios/i)}assert.ok(render('unit(9)').includes('Sección no encontrada'))});
test('Fotografías acreditadas apuntan a archivos locales existentes',()=>{assert.ok(Object.keys(photos).length>=3);for(const p of Object.values(photos)){assert.ok(fs.existsSync(path.join(root,p.src)),p.src);assert.ok(new URL(p.source).protocol.startsWith('http'));assert.ok(p.author&&p.license&&p.licenseUrl)}});
test('Bibliografía y créditos exponen fuentes con navegación segura',()=>{for(const fn of ['library()','credits()']){const html=render(fn);assert.ok(!html.includes('undefined'));assert.ok(html.includes('rel="noopener"'))}for(const r of bibliography)assert.ok(new URL(r.url).protocol.startsWith('http'))});
test('Visor preserva límites, cobertura continental SNAP y enlaces hacia el repositorio',()=>{const page=render('mapView()');assert.ok(page.includes('78 áreas protegidas continentales y marino-costeras'));assert.ok(page.includes('title="Mapa interactivo'));const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));assert.equal(geo.features.length,78);assert.equal(geo.metadata.count,78);const ids=new Set(geo.features.map(f=>f.properties.id));assert.equal(ids.size,78);for(const id of ['HB01003','HB01011','HB01068'])assert.ok(!ids.has(id));for(const id of ['HB01061','HB01079','HB01080','HB01810'])assert.ok(ids.has(id));const js=fs.readFileSync(path.join(root,'map/assets/protected-areas.js'),'utf8');assert.deepEqual(vm.runInNewContext(js+'\nJSON.stringify(PROTECTED_AREAS)'),JSON.stringify(geo));for(const f of geo.features){assert.equal(f.geometry.type,'MultiPolygon');for(const polygon of f.geometry.coordinates)for(const ring of polygon)assert.deepEqual(ring[0],ring.at(-1))}const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');assert.ok(explorer.includes('href="../#guias" target="_parent"'));assert.ok(!explorer.includes('href="#guia/'));assert.ok(explorer.includes('subsystem-filter'));assert.ok(!explorer.includes('las 58 áreas'))});
test('Documentos públicos apuntan a hojas de estilo y datos disponibles',()=>{for(const doc of ['index.html','map/index.html']){const html=fs.readFileSync(path.join(root,doc),'utf8');for(const [,url]of html.matchAll(/(?:src|href)="([^"#]+)"/g)){if(url.startsWith('http')||url.startsWith('admin.html'))continue;const target=path.resolve(path.dirname(path.join(root,doc)),url.split(/[?#]/,1)[0]);assert.ok(fs.existsSync(target),`${doc}: ${url}`)}}});

test('La URL raíz abre la tesis sin exigir hash',()=>{context.location.hash='';render('render()');assert.ok(el('main').innerHTML.includes('Danny Israel Catagña Rios'));assert.ok(!el('main').innerHTML.includes('Sección no encontrada'));});

test('Fichas ecológicas corresponden a los nombres e identificadores SNAP',()=>{const js=fs.readFileSync(path.join(root,'map/assets/area-ecology.js'),'utf8');const profiles=JSON.parse(vm.runInNewContext(js+'\nJSON.stringify(AREA_ECOLOGY)'));const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));for(const [id,p] of Object.entries(profiles)){assert.equal(geo.features.find(f=>f.properties.id===id)?.properties.name,p.name);for(const k of ['ecosystem','flora','fauna','past','recent','official'])assert.ok(p[k]);for(const [,url] of p.sources)assert.equal(new URL(url).protocol,'https:')}assert.equal(profiles.HB01006.name,'Podocarpus');assert.ok(profiles.HB01006.official.includes('153.600,856'));const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');new vm.Script(explorer);assert.ok(explorer.includes('atlasCompareProfile'));assert.ok(!explorer.includes('Sin evidencia específica verificada'));const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.ok(html.includes('<span>Bio<strong>SIG</strong></span>'));});

test('Atlas SNAP en las 78 fichas continentales y marino-costeras',()=>{
 const atlasFile=fs.readFileSync(path.join(root,'map/assets/atlas-profiles.js'),'utf8');
 const profiles=JSON.parse(vm.runInNewContext(atlasFile+'\nJSON.stringify(ATLAS_PROFILES)'));
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 assert.equal(Object.keys(profiles).length,78);
 const atlasPages=new Set();
 for(const f of geo.features){const id=f.properties.id,p=profiles[id];assert.ok(p,'Sin ficha: '+id);assert.equal(typeof p.description,'string');assert.ok(p.description.length>=220,id);assert.ok(Number.isInteger(p.page));atlasPages.add(p.page)}
 assert.equal(atlasPages.size,78);
 for(const excludedPage of [18,63,70])assert.ok(!atlasPages.has(excludedPage));
 assert.equal(profiles.HB01033.page,79);
 assert.ok(profiles.HB01033.warning.includes('laguna de Cube'));
 const html=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 assert.ok(html.includes('src="assets/atlas-profiles.js"'));
 assert.ok(html.indexOf('atlas-profiles.js')<html.indexOf('explorer.js'));
 const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');
 assert.ok(explorer.includes('atlasProfileMarkup(a)'));
 new vm.Script(explorer);
});

test('El explorador integra 4 guías, elimina observaciones y muestra antecedentes con fechas reales',()=>{
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');
 const mapApp=fs.readFileSync(path.join(root,'map/map-app.js'),'utf8');
 const html=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 const history=fs.readFileSync(path.join(root,'map/assets/bio-history.js'),'utf8');
 const timeline=JSON.parse(vm.runInNewContext(history+'\nJSON.stringify({period:BIO_HISTORY_PERIOD,records:BIO_HISTORY})'));
 assert.deepEqual(timeline.period,[2000,2025]);
 assert.equal(Object.keys(timeline.records).length,78);
 for(const [id,records] of Object.entries(timeline.records)){assert.ok(geo.features.some(f=>f.properties.id===id));assert.ok(Array.isArray(records));for(const record of records){assert.ok(Number.isInteger(record.year)&&record.year>=2000&&record.year<=2025);assert.ok(record.kind&&record.detail&&record.citation&&record.dateBasis&&record.scope&&new URL(record.url).protocol==='https:')}}
 assert.ok(timeline.records.HB01009.some(r=>r.year===2005));
 assert.ok(timeline.records.HB01009.some(r=>r.year===2025&&r.detail.includes('68 %')));
 const cases=JSON.parse(vm.runInNewContext(explorer+'\nJSON.stringify(GUIDE_CASES)',{PROTECTED_AREAS:geo,URLSearchParams,window:{}}));
 assert.deepEqual(cases.map(c=>c.id),['2A','2B','3A','3B']);
 assert.equal(cases.filter(c=>c.unit===2).length,2);
 assert.equal(cases.filter(c=>c.unit===3).length,2);
 for(const g of cases){for(const id of g.areas)assert.ok(geo.features.some(f=>f.properties.id===id));const markdown=fs.readFileSync(path.join(root,'map/assets/guides/guia-'+g.id+'.md'),'utf8');assert.ok(markdown.includes('## Ruta de trabajo en BioSIG'));assert.ok(markdown.includes('78 entidades'));assert.ok(!markdown.includes('La capa completa revisada contiene 58'))}
 assert.ok(explorer.includes('historyMarkup(arr)'));
 assert.ok(explorer.includes('id="comparacion-sig"'));assert.ok(!explorer.includes('${guideHubMarkup()}'));assert.ok(render('guidesView()').includes('Guía 3B'));
 assert.ok(!explorer.includes('id="map-note-form"'));
 assert.ok(!mapApp.includes("document.addEventListener('submit'"));
 assert.ok(mapApp.includes('data-guide-start'));
 assert.ok(html.includes('assets/bio-history.js'));
 assert.ok(html.indexOf('bio-history.js')<html.indexOf('explorer.js'));
 assert.ok(render('unit(1)').includes('guia-2A.html'));
 assert.ok(render('unit(1)').includes('guia-2B.html'));
 assert.ok(render('unit(2)').includes('guia-3A.html'));
 assert.ok(render('unit(2)').includes('guia-3B.html'));
 new vm.Script(explorer);new vm.Script(mapApp);
});

test('La biblioteca de guías no hereda el encabezado fijo y no superpone tarjetas en móvil',()=>{
 const css=fs.readFileSync(path.join(root,'map/styles.css'),'utf8');
 const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');
 assert.ok(css.includes('body>header{height:92px;display:flex;'),'La navegación debe estar limitada al encabezado de la página');
 assert.ok(css.includes('@media(max-width:780px){body>header{height:74px;'),'La altura móvil solo debe afectar la navegación');
 assert.ok(css.includes('@media print{body>header,footer,'));
 assert.ok(css.includes('.continental-explorer .guide-hub-header{'));
 assert.ok(css.includes('display:block;position:static;top:auto;z-index:auto;'));
 assert.ok(css.includes('height:auto;min-height:0;'));
 assert.ok(css.includes('grid-template-columns:minmax(0,1fr)'));
 assert.ok(explorer.includes('<header class="guide-hub-header">'));
 assert.ok(explorer.includes('data-guide-start'));
});

test('Unidad Ecuador megadiverso ofrece un recurso autónomo con cuatro estaciones y autoevaluación',()=>{
 const u=render('unit(1)');
 assert.ok(render('catalog()').includes('href="/recursos/ecuador-megadiverso/index.html"'));
 assert.ok(u.includes('href="/recursos/ecuador-megadiverso/index.html"'));
 assert.ok(u.includes('Estudiar este tema'));
 assert.ok(render('unit(2)').includes('href="/recursos/conservacion-biodiversidad/index.html"'),'El segundo tema también ofrece una lección lista para empezar');
 const folder=path.join(root,'recursos/ecuador-megadiverso');
 const html=fs.readFileSync(path.join(folder,'index.html'),'utf8');
 const css=fs.readFileSync(path.join(folder,'styles.css'),'utf8');
 const js=fs.readFileSync(path.join(folder,'app.js'),'utf8');
 assert.equal((html.match(/class="station"/g)||[]).length,4);
 assert.equal((html.match(/data-area="HB0100(?:1|2|5|9)"/g)||[]).length,4);
 assert.ok(html.includes('id="quiz-form"'));
 assert.ok(html.includes('id="matching-form"'));
 assert.ok(html.includes('id="scenario-form"'));
 assert.ok(!html.includes('HB01003')&&!html.includes('HB01011')&&!html.includes('HB01068'));
 assert.ok(css.includes('@media(max-width:520px)'));
 for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(/^https?:/.test(url)||url.startsWith('#'))continue;
  const base=url.split(/[?#]/)[0];if(!base)continue;
  assert.ok(fs.existsSync(path.resolve(folder,base)), 'Falta recurso local: '+url);
 }
 for(const id of ['HB01002','HB01009','HB01005','HB01001']){
  assert.ok(js.includes(id));
  const profiles=JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets/atlas-profiles.js'),'utf8')+'\nJSON.stringify(ATLAS_PROFILES)'));
  assert.ok(profiles[id]);
 }
 assert.ok(js.includes('const QUIZ=['));
 assert.ok(js.includes("toLocaleString('es-EC'"));
 assert.ok(js.includes('rel="noopener"')); // Las fichas enlazan fuentes con apertura segura.
 new vm.Script(js);
 const mapApp=fs.readFileSync(path.join(root,'map/map-app.js'),'utf8');
 assert.ok(mapApp.includes("linkedParams.get('area')"));
 assert.ok(mapApp.includes("linkedParams.get('compare')"));
 assert.ok(mapApp.includes('validAreaIds.has(id)'));
 new vm.Script(mapApp);
});

test('Las dos tarjetas del catálogo permiten empezar directamente las lecciones y sus cuatro capítulos',()=>{
 const catalogHtml=render('catalog()');
 const lessons=[['ecuador-megadiverso','Ecuador, país megadiverso',2],['conservacion-biodiversidad','Conservación de la biodiversidad en el Ecuador',3]];
 for(const [folder,title,chapter] of lessons){
  const url='/recursos/'+folder+'/index.html';
  assert.ok(catalogHtml.includes('href="'+url+'"'),'La lección abre sin paso intermedio: '+title);
  assert.ok(catalogHtml.includes('aria-label="Estudiar: '+title+'"'),'El enlace tiene descripción accesible: '+title);
  for(let section=1;section<=4;section++)assert.ok(catalogHtml.includes('href="'+url+'#tema-'+chapter+section+'"'),'Acceso directo al capítulo '+chapter+'.'+section);
 }
 assert.ok(catalogHtml.includes('Estudiar este tema'),'El botón indica su finalidad');
 assert.doesNotMatch(catalogHtml,/href="#unidad\/[12]"/,'Las tarjetas no pasan por rutas legadas');
 for(const [folder] of lessons){
  const resource=path.join(root,'recursos',folder,'index.html');
  assert.ok(fs.existsSync(resource));
  const page=fs.readFileSync(resource,'utf8');
  assert.ok(page.includes('data-panel="0"'));
  assert.ok(page.includes('id="quiz-form"'));
 }
});

test('El build de Vercel entrega la carpeta de recursos y la unidad completa',()=>{
 const build=fs.readFileSync(path.join(root,'build.mjs'),'utf8');
 assert.ok(build.includes("'assets','map','recursos','vendor'"),'La carpeta recursos debe copiarse a dist');
 const html=fs.readFileSync(path.join(root,'recursos/ecuador-megadiverso/index.html'),'utf8');
 const js=fs.readFileSync(path.join(root,'recursos/ecuador-megadiverso/app.js'),'utf8');
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 const paths=['recursos/ecuador-megadiverso/index.html','recursos/ecuador-megadiverso/app.js','recursos/ecuador-megadiverso/styles.css','recursos/ecuador-megadiverso/ficha-de-trabajo.md'];
 for(const p of paths)assert.ok(fs.existsSync(path.join(root,p)),p);
 for(const section of ['tema-21','tema-22','tema-23','tema-24','plan-docente'])assert.ok(html.includes('id="'+section+'"'),section);
 for(const concept of ['Características ambientales','Fauna','Flora','endemismo','cuencas','EXTINCIÓN'])assert.ok(html.toLowerCase().includes(concept.toLowerCase()),concept);
 assert.ok(html.includes('Contesta diez preguntas'));
 assert.ok(html.includes('href="ficha-de-trabajo.md"'));
 for(const folder of ['ecuador-megadiverso','conservacion-biodiversidad'])assert.ok(app.includes('/recursos/'+folder+'/index.html'),'La lección local está integrada: '+folder);
 assert.ok(!app.includes('"Comenzar la lección"'));
 const source=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 assert.equal(source.features.length,78);
 for(const id of ['HB01003','HB01011','HB01068'])assert.ok(!source.features.some(f=>f.properties.id===id));
 new vm.Script(js);
});

test('Lección Ecuador país megadiverso usa lenguaje natural sin mencionar continental',()=>{
 const html=fs.readFileSync(path.join(root,'recursos/ecuador-megadiverso/index.html'),'utf8');
 const script=fs.readFileSync(path.join(root,'recursos/ecuador-megadiverso/app.js'),'utf8');
 assert.ok(html.includes('¿Por qué el Ecuador es megadiverso?'));
 assert.ok(html.includes('Costa, Sierra, Amazonía y litoral'));
 assert.ok(!/continental|continente|Galápagos|Hermandad/i.test(html));
 assert.ok(!/continental|continente/i.test(script));
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 assert.equal(geo.features.length,78);
 for(const id of ['HB01003','HB01011','HB01068'])assert.ok(!geo.features.some(f=>f.properties.id===id));
 new vm.Script(script);
});

test('MapBiomas multitemporal conserva el piloto y seis capas filtrables',()=>{
 const viewer=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 const portal=fs.readFileSync(path.join(root,'map/mapbiomas.html'),'utf8');
 const bridge=fs.readFileSync(path.join(root,'map/mapbiomas-history.js'),'utf8');
 const module=fs.readFileSync(path.join(root,'map/mapbiomas-page.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'map/mapbiomas-history.css'),'utf8');
 const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 const meta=JSON.parse(fs.readFileSync(path.join(root,'map/assets/mapbiomas/metadata.json'),'utf8'));
 assert.ok(viewer.includes('href="mapbiomas-history.css"'));
 assert.ok(viewer.includes('src="mapbiomas-history.js"'));
 assert.ok(bridge.includes("new URL('mapbiomas.html'"),'El SIG conserva los enlaces históricos al apartado independiente');
 assert.ok(!bridge.includes('mapbiomas-entry')&&!bridge.includes('insertAdjacentElement'),'La tarjeta no debe aparecer dentro del mapa SNAP');
 assert.ok(bridge.includes('window.location.replace'),'Los enlaces históricos redirigen al comparador');
 assert.ok(!bridge.includes('L.imageOverlay'),'El mapa SNAP no debe cargar capas temporales');
 assert.ok(home.includes('href="map/mapbiomas.html"'),'Se agrega acceso en la navegación principal');
 assert.ok(app.includes('href="map/mapbiomas.html"'),'Se agrega acceso desde la página del mapa');
 assert.ok(portal.includes('id="mapbiomas-history"'));
 assert.ok(portal.includes('id="mb-map"'));
 assert.ok(portal.includes('<aside class="mb-sidebar"'));
 assert.ok(portal.includes('id="mb-legend-title"'));
 const series=JSON.parse(fs.readFileSync(path.join(root,'map/assets/mapbiomas/series-metadata.json'),'utf8'));
 assert.deepEqual(series.years,[2000,2005,2010,2015,2020,2025]);
 assert.equal(new Set(series.groups.flatMap(g=>g.items.map(i=>i.code))).size,21,'Leyenda completa de códigos y colores');
 for(const id of ['mb-from','mb-to','mb-all','mb-none','mb-layer-list','mb-play','mb-boundaries'])assert.ok(portal.includes('id="'+id+'"'));
 for(const year of series.years){const png=fs.readFileSync(path.join(root,'map',series.yearsData[year].file));assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),1800);assert.equal(png.readUInt32BE(20),1731);assert.equal(png[25],0);}
 assert.ok(portal.includes('id="mb-mode"'));
 assert.ok(portal.includes('id="mb-area"'));
 assert.ok(portal.includes('id="mb-opacity"'));
 assert.ok(portal.includes('id="mb-split"'));
 assert.ok(portal.includes('src="mapbiomas-page.js"'));
 assert.ok(module.includes('L.imageOverlay('));
 assert.ok(module.includes('mb-left-pane')&&module.includes('mb-right-pane'));
 assert.ok(module.includes('colorize(')&&module.includes('new Set(enabled)'));
 assert.ok(module.includes("mode.value==='compare'"));
 assert.ok(module.includes('updateClip()'));
 assert.ok(module.includes("'mb-snap-borders'")&&module.includes("map.createPane(name)"));
 assert.ok(module.includes('PROTECTED_AREAS.features'));
 assert.ok(module.includes('CC BY 4.0'));
 assert.ok(css.includes('grid-template-columns:minmax(0,1fr) minmax(230px,295px)'),'Mapa y leyenda a dos columnas');
 assert.ok(css.includes('@media(max-width:800px)')&&css.includes('.mb-view-layout{grid-template-columns:minmax(0,1fr)}'),'Leyenda debajo del mapa en móvil');
 assert.ok(css.includes('.mb-map-divider'));
 new vm.Script(module);
 new vm.Script(bridge);
 assert.deepEqual(meta.years,[2000,2024]);
 assert.deepEqual(meta.web_image_size_px,[900,864]);
 assert.equal(meta.source_crs,'EPSG:4326');
 assert.ok(meta.important.includes('No calcular hectáreas'));
 const palette=Object.keys(meta.palette_summary);
 assert.equal(palette.length,21);
 for(const year of [2000,2024]){
   const file=path.join(root,'map/assets/mapbiomas/coverage-'+year+'.png');
   const raster=fs.readFileSync(file);
   assert.ok(raster.length>60000,'Falta la imagen de cobertura '+year);
   assert.equal(raster.subarray(0,8).toString('hex'),'89504e470d0a1a0a','Firma PNG '+year);
   assert.equal(raster.readUInt32BE(16),900,'Ancho de raster '+year);
   assert.equal(raster.readUInt32BE(20),864,'Alto de raster '+year);
   assert.ok(raster.length>60000,'Se conserva el piloto anterior');
 }
 for(const guide of ['2B','3A']){
  const md=fs.readFileSync(path.join(root,'map/assets/guides/guia-'+guide+'.md'),'utf8');
  assert.ok(md.includes('MapBiomas 2000–2025'));
  assert.ok(md.includes('GeoTIFF'));
 }
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 assert.equal(geo.features.length,78);
 for(const id of ['HB01003','HB01011','HB01068'])assert.ok(!geo.features.some(f=>f.properties.id===id));
});

test('Cabecera accesible: icono geográfico, sin subtítulo y menú con cuatro guías',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
 const icon=fs.readFileSync(path.join(root,'assets/favicon.svg'),'utf8');
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 assert.ok(html.includes('src="assets/favicon.svg"'));
 assert.ok(icon.includes('viewBox="0 0 64 64"'));
 assert.ok(icon.includes('aria-label="BioSIG: mapa, biodiversidad y ubicación"'));
 assert.ok(icon.includes('d="M10.5 19.5'));
 assert.ok(!html.includes('REPOSITORIO EDUCATIVO'));
 assert.ok(!html.includes('Repositorio educativo'));
 assert.ok(html.includes('aria-controls="navigation"'));
 assert.ok(html.includes('aria-expanded="false"'));
 for(const code of ['2A','2B','3A','3B']){
  assert.ok(html.includes('href="map/guias/guia-'+code+'.html">Guía '+code+'</a>'),'Guía directa en submenú: '+code);
  assert.ok(render('guidesView()').includes('id="guia-'+code+'"'));
  assert.ok(render('guidesView()').includes('guia-'+code+'.html'));
 }
 assert.ok(css.includes('nav#navigation.open{display:flex}'));
 assert.ok(css.includes('body>header .menu-toggle{display:inline-flex'));
 assert.ok(app.includes("route==='guias'"));
 assert.ok(app.includes("e.key==='Escape'"));
});
test('Visor principal plegado: mapa prioritario y comparaciones bajo demanda',()=>{
 const rootView=render('mapView()');
 const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');
 const app=fs.readFileSync(path.join(root,'map/map-app.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'map/styles.css'),'utf8');
 assert.ok(rootView.includes('class="map-page-extra"'));
 assert.ok(rootView.includes('<iframe class="map-frame"'));
 assert.ok(explorer.includes('<details class="map-extra-tools" id="comparacion-sig"'));
 assert.ok(explorer.includes('<details class="map-extra-tools" id="descargas-sig"'));
 assert.ok(explorer.includes('href="../#guias"'));
 assert.ok(!explorer.includes('${guideHubMarkup()}'));
 assert.ok(app.includes("getElementById('comparacion-sig')"));
 assert.ok(app.includes("panel.open=true"));
 assert.ok(app.includes("type:'biosig-map-height'"));
 assert.ok(css.includes('.map-extra-tools'));
});
test('Las 78 áreas muestran fichas ampliadas del Atlas, con valores de conservación y datos territoriales',()=>{
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 const load=(file,name)=>JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets',file),'utf8')+'\nJSON.stringify('+name+')',{window:{}}));
 const atlas=load('atlas-profiles.js','ATLAS_PROFILES');
 const general=load('atlas-general.js','ATLAS_GENERAL');
 const conservation=load('atlas-conservation.js','ATLAS_CONSERVATION');
 const metrics=load('atlas-metrics.js','ATLAS_METRICS');
 const images=load('atlas-images.js','window.ATLAS_IMAGES');
 const fieldPhotos=load('photos.js','window.AREA_PHOTOS');
 const geography=load('geography.js','window.GEOGRAPHY');
 const research=load('area-ecology.js','AREA_ECOLOGY');
 const history=JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets/bio-history.js'),'utf8')+'\nJSON.stringify(BIO_HISTORY)'));
 let output={innerHTML:''};
 const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const context=vm.createContext({PROTECTED_AREAS:geo,GEOGRAPHY:geography,ATLAS_PROFILES:atlas,ATLAS_GENERAL:general,ATLAS_CONSERVATION:conservation,ATLAS_METRICS:metrics,AREA_ECOLOGY:research,BIO_HISTORY:history,selectedArea:'HB01002',compareIds:[],esc:escapeHtml,$:()=>output,window:{ATLAS_IMAGES:images,AREA_PHOTOS:fieldPhotos}});
 vm.runInContext(fs.readFileSync(path.join(root,'map/atlas-map.js'),'utf8'),context);
 vm.runInContext(fs.readFileSync(path.join(root,'map/explorer.js'),'utf8'),context);
 for(const data of [atlas,general,conservation,metrics])assert.equal(Object.keys(data).length,78);
 let values=0,numbers=0;
 for(const feature of geo.features){
  const id=feature.properties.id,p=atlas[id];
  assert.ok(p,'Falta ficha Atlas: '+id);
  const g=general[p.page],c=conservation[p.page],m=metrics[p.page];
  assert.ok(g?.areaLabel&&g.creation&&g.category&&g.subsystem,'Datos generales: '+id);
  assert.equal(c.flora.length+c.fauna.length,6,'Valores de conservación: '+id);
  values+=c.flora.length+c.fauna.length;
  assert.ok(m.coverage.length||m.marine.length,'Coberturas o sistemas marinos: '+id);
  const rows=[...m.coverage,...m.ecosystems,...m.water,...m.marine];
  numbers+=rows.length;
  context.compareIds=[id];
  vm.runInContext('renderCompare()',context);
  const html=output.innerHTML;
  assert.ok(html.includes(escapeHtml(p.description.slice(0,22))),'No aparece descripción: '+id);
  assert.ok(html.includes('Atlas SNAP 2026, página '+p.page),'Falta página original: '+id);
  assert.ok(html.includes('Fichas del Atlas disponibles: <strong>1 de 1</strong>'),'Contador: '+id);
  assert.ok(html.includes('atlas-comparison-card')&&!html.includes('<table'),'Ficha adaptable: '+id);
  assert.ok(html.includes(escapeHtml(g.areaLabel))&&html.includes(escapeHtml(g.creation)),'Datos generales visibles: '+id);
  for(const entry of [...c.flora,...c.fauna]){
   assert.ok(html.includes(escapeHtml(entry.common)),'Valor de conservación: '+id+' '+entry.common);
   if(entry.scientific)assert.ok(html.includes(escapeHtml(entry.scientific)));
  }
  for(const row of rows)assert.ok(html.includes(escapeHtml(row.label))&&html.includes(escapeHtml(row.ha)),'Dato Atlas: '+id+' '+row.label);
  if(!c.flora.length)assert.ok(html.includes('no enumera plantas'));
  if(m.marine.length)assert.ok(html.includes('Sistemas submareales'));
  assert.ok(!html.includes('Sin evidencia específica verificada'),'No confundir falta de investigación externa con falta del Atlas: '+id);
  context.currentFeature=feature.properties;
  const profile=vm.runInContext('atlasProfileMarkup(currentFeature)',context);
  const expanded=vm.runInContext('atlasProfileMarkup(currentFeature,{expanded:true})',context);
  assert.ok(expanded.includes('class="atlas-album"'),'Álbum fotográfico: '+id);
  assert.ok(expanded.includes('atlas-album-image'),'Fotografías acreditadas: '+id);
  assert.ok(!expanded.includes('Para observar y explicar'),'Recuadro eliminado: '+id);

  assert.ok(profile.includes('area='+id+'&amp;view=ficha')&&profile.includes('Ampliar ficha'),'Acceso a la ficha ampliada: '+id);
  assert.doesNotMatch(profile,/atlas-full-details|atlas-biology|atlas-species-card|atlas-territory-section|atlas-metric-list/,'El resumen no muestra las secciones detalladas: '+id);
  const hero=fieldPhotos[id]||images[p.page].hero;
  assert.ok(profile.includes('src="'+escapeHtml(hero.src)+'"'),'Paisaje visible: '+id);
  assert.ok(html.includes('src="'+escapeHtml(hero.src)+'"'),'Paisaje en comparación: '+id);
  for(const markup of [profile,expanded,html]){
   assert.ok(markup.includes(escapeHtml(p.description)),'Se conserva la descripción completa en cada vista: '+id);
   assert.ok(markup.includes(escapeHtml(g.areaLabel))&&markup.includes(escapeHtml(g.creation)),'Datos generales en cada vista: '+id);
   assert.ok(markup.includes('src="'+escapeHtml(hero.src)+'"'),'Se conserva la fotografía aprobada en cada vista: '+id);
   assert.ok(markup.includes('Atlas SNAP 2026, página '+p.page),'La procedencia sigue visible en cada vista: '+id);
  }
  for(const markup of [expanded,html]){
   for(const row of rows)assert.ok(markup.includes(escapeHtml(row.label))&&markup.includes(escapeHtml(row.ha)),'Dato territorial en la ficha ampliada y el comparador: '+id+' '+row.label);
   const cards=[...markup.matchAll(/<li\b[^>]*class="[^"]*\batlas-species-card\b[^"]*"[^>]*>([\s\S]*?)<\/li>/g)].map(match=>match[1]);
   assert.equal(cards.length,6,'Se muestran los seis valores de conservación: '+id);
   for(const kind of ['flora','fauna'])for(let i=0;i<c[kind].length;i++){
    const href='especie.html?page='+p.page+'&amp;kind='+kind+'&amp;index='+i;
    assert.equal(markup.split('href="'+href+'&amp;compare='+encodeURIComponent(id)+'"').length-1,3,'Foto, nombre y ficha individual accesibles: '+id+' '+kind+' '+i);
   }
   for(const photo of images[p.page].species){
    const card=cards.find(card=>card.includes('<strong>'+escapeHtml(photo.common)+'</strong>'));
    assert.ok(card,'Tarjeta de '+photo.common+' en '+id);
    if([1668,4586,4729].includes(photo.sourceXref)){
     assert.doesNotMatch(card,/<img\b/,'Miniatura del Atlas en revisión visual: '+id);
     assert.ok(card.includes('La imagen original del Atlas se retiró'));
     assert.ok(!card.includes('src="'+escapeHtml(photo.src)+'"'));
     continue;
    }
    if(photo.status==='withheld'){
     assert.ok(!markup.includes(escapeHtml(photo.src)),'La fotografía en revisión no se carga ni se enlaza en ninguna vista: '+id);
     assert.doesNotMatch(card,/<img\b/,'Se conserva el valor de conservación sin ilustrarlo con una foto dudosa: '+id);
     assert.ok(card.includes('Fotografía en revisión'),'Se explica la ausencia de la fotografía: '+id);
     assert.ok(photo.reviewNote&&card.includes(escapeHtml(photo.reviewNote)),'Se conserva el motivo de revisión: '+id);
     if(photo.nameStatus==='review')assert.ok(card.includes('Nombre del Atlas en revisión'),'El rótulo de origen no se presenta como una identificación confirmada: '+id);
     continue;
    }
    assert.ok(card.includes('src="'+escapeHtml(photo.src)+'"'),'La fotografía corresponde al rótulo '+photo.common+' en '+id);
    assert.match(card,/alt="[^"]+"/,'La imagen tiene alternativa de texto: '+id);
    assert.ok(card.includes('loading="lazy"'),'Carga diferida de especies: '+id);
    if(photo.sourceNote)assert.ok(card.includes(escapeHtml(photo.sourceNote)),'Se explica la imagen de referencia: '+id);
    if(photo.source){
     assert.ok(card.includes('href="'+escapeHtml(photo.source)+'"'),'La fotografía externa enlaza a su fuente: '+id);
     assert.ok(card.includes(escapeHtml(photo.author)),'La fotografía externa reconoce al autor: '+id);
     assert.ok(card.includes('href="'+escapeHtml(photo.licenseUrl)+'"')&&card.includes(escapeHtml(photo.license)),'La fotografía externa conserva su licencia: '+id);
    }
   }
  }
 }
 assert.equal(values,468);
 assert.ok(numbers>=639,'Se conservan los datos territoriales ya publicados y sus ampliaciones');
 assert.equal(vm.runInContext("atlasMetricIconType('Bosque nativo','coverage')",context),'forest');
 assert.equal(vm.runInContext("atlasMetricIconType('Páramo','coverage')",context),'paramo');
 assert.equal(vm.runInContext("atlasMetricIconType('Glaciar','coverage')",context),'ice');
 assert.equal(vm.runInContext("atlasMetricIconType('Muy alta','water')",context),'drop');
 assert.equal(vm.runInContext("atlasMetricIconType('Fondo arrecife de coral','marine')",context),'coral');

 context.compareIds=['HB01006','HB01041'];
 vm.runInContext('renderCompare()',context);
 assert.ok(output.innerHTML.includes('Fichas del Atlas disponibles: <strong>2 de 2</strong>'));
 assert.equal((output.innerHTML.match(/class="atlas-comparison-card"/g)||[]).length,2);
 assert.ok(output.innerHTML.includes('Ver investigaciones específicas adicionales'));
 assert.ok(output.innerHTML.includes('class="compare-history"'));
 context.compareIds=['HB01002'];
 vm.runInContext('renderCompare()',context);
 for(const word of ['Chuquiragua','Chuquiraga jussieui','24.018,56','13.844,35','31.072,21','32.819,47'])assert.ok(output.innerHTML.includes(word),'Cotopaxi: '+word);
 const html=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 for(const file of ['atlas-general.js','atlas-conservation.js','atlas-metrics.js'])assert.ok(html.includes('src="assets/'+file+'"')&&html.indexOf(file)<html.indexOf('explorer.js'));
 const bars=vm.runInContext("atlasMetricMarkup('Cobertura', [{label:'Mayor',ha:'24.018,56'},{label:'Intermedia',ha:'8.137,50'},{label:'Una cifra decimal',ha:'314,2'},{label:'Cero',ha:'0,00'}], 'coverage')",context);
 const widths=[...bars.matchAll(/style="width:([\d.]+)%"/g)].map(match=>Number(match[1]));
 assert.deepEqual(widths,[100,33.88,1.31,0],'Las barras interpretan miles/decimales y se escalan a la mayor categoría');
 for(const value of ['24.018,56','8.137,50','314,2','0,00'])assert.ok(bars.includes(value),'Se conserva el valor publicado: '+value);
 assert.ok(output.innerHTML.includes('no expresan porcentajes del área total'),'La escala no debe confundirse con proporciones de toda el área');
 const zeroBars=vm.runInContext("atlasMetricMarkup('Cobertura', [{label:'Cero',ha:'0,00'}], 'coverage')",context);
 assert.ok(zeroBars.includes('width:0.00%')&&!/NaN|Infinity/.test(zeroBars));
});

test('El catálogo de fotografías cubre las 78 fichas y conserva rótulos, revisiones y procedencia',()=>{
 const load=(file,name)=>JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets',file),'utf8')+'\nJSON.stringify('+name+')',{window:{}}));
 const profiles=load('atlas-profiles.js','ATLAS_PROFILES');
 const conservation=load('atlas-conservation.js','ATLAS_CONSERVATION');
 const images=load('atlas-images.js','window.ATLAS_IMAGES');
 assert.equal(Object.keys(images).length,78);
 const checkedFiles=new Set();
 const checkImage=(photo,label)=>{
  assert.ok(photo&&typeof photo.src==='string',label+' necesita una imagen');
  assert.match(photo.src,/^assets\/atlas-images\/[a-zA-Z0-9-]+\.webp$/,label+' usa un recurso local');
  assert.ok(Number.isInteger(photo.width)&&photo.width>0,label+' tiene ancho original');
  assert.ok(Number.isInteger(photo.height)&&photo.height>0,label+' tiene alto original');
  assert.ok(photo.alt&&photo.credit,label+' tiene descripción y crédito');
  if(photo.source){
   assert.match(photo.source,/^https:\/\//,label+' enlaza a su fuente externa');
   assert.match(photo.licenseUrl,/^https:\/\//,label+' enlaza a su licencia');
   assert.ok(photo.author&&photo.license&&photo.sourceNote,label+' identifica autor, licencia y motivo de referencia');
   assert.equal(photo.sourcePage,null,label+' no atribuye una fotografía externa al Atlas');
   assert.equal(photo.sourceSlot,null,label+' no atribuye una fotografía externa a una posición del Atlas');
  }else{
   assert.ok(Number.isInteger(photo.sourcePage),label+' identifica la página de su foto');
  }
  if(checkedFiles.has(photo.src))return;
  const file=path.join(root,'map',photo.src);
  assert.ok(fs.existsSync(file),label+': '+photo.src);
  const bytes=fs.readFileSync(file);
  assert.ok(bytes.length>100,label+' no debe ser un archivo vacío');
  assert.equal(bytes.toString('ascii',0,4),'RIFF',label+' es WebP');
  assert.equal(bytes.toString('ascii',8,12),'WEBP',label+' es WebP');
  checkedFiles.add(photo.src);
 };
 const signature=v=>JSON.stringify([v.kind,v.common,v.scientific||'']);
 for(const [id,p] of Object.entries(profiles)){
  const entry=images[p.page];
  assert.ok(entry,id+' tiene fotografías');
  assert.equal(entry.page,p.page,id+' mantiene su página del Atlas');
  checkImage(entry.hero,id+' paisaje');
  assert.equal(entry.hero.sourcePage,p.page,id+' usa el paisaje de su propia ficha');
  assert.ok(entry.hero.alt&&entry.hero.credit,id+' tiene descripción y crédito');
  const expected=['flora','fauna'].flatMap(kind=>conservation[p.page][kind].map(v=>({...v,kind})));
 assert.equal(entry.species.length,6,id+' conserva sus seis valores de conservación');
  assert.deepEqual(entry.species.map(signature).sort(),expected.map(signature).sort(),id+' conserva nombres y clasificación');
  for(const image of entry.species){
   checkImage(image,id+' '+image.common);
   if(!image.source)assert.ok(Number.isInteger(image.sourceSlot)&&image.sourceSlot>=1&&image.sourceSlot<=6,id+' identifica la posición en el original');
   if(p.page===87&&image.common==='Achupalla'){
    assert.equal(image.sourcePage,47,'La Achupalla usa la referencia botánica verificada, no la ballena errónea del original');
    assert.equal(image.sourceSlot,1);
    assert.ok(image.sourceNote,'La sustitución de la imagen debe explicarse');
   }else if(p.page===53&&image.common==='Mono chorongo'){
    assert.equal(image.sourcePage,82,'El chorongo usa la referencia verificada de Lagothrix');
    assert.equal(image.sourceSlot,4);
    assert.ok(image.sourceNote,'La referencia al género Lagothrix debe explicarse');
   }else if([66,67,68].includes(p.page)&&image.scientific==='Mobula birostris'){
    assert.ok(image.source,'La mantaraya usa una fotografía externa verificada, no la orca errónea del original');
   }else if(p.page===19&&image.scientific==='Eriocnemis nigrivestis'){
    assert.ok(image.source,'El zamarrito pechinegro usa una fotografía externa verificada, no la rapaz errónea del original');
   }else if(!image.source){
    assert.equal(image.sourcePage,p.page,id+' '+image.common+' corresponde a su fuente');
   }
  }
 }
 const fox=images[62].species.find(v=>v.common==='Zorro andino');
 const wolf=images[62].species.find(v=>v.common==='Lobo de páramo');
 assert.equal(fox.sourceSlot,2);
 assert.equal(wolf.sourceSlot,6);
 assert.notEqual(fox.src,wolf.src,'Los rótulos distintos con el mismo nombre científico mantienen su imagen original');
 const achupalla=images[87].species.find(v=>v.common==='Achupalla');
 assert.equal(achupalla.src,images[47].species.find(v=>v.common==='Achupalla').src);
 const chorongo=images[53].species.find(v=>v.common==='Mono chorongo');
 assert.equal(chorongo.src,images[82].species.find(v=>v.common==='Mono lanudo').src);
 const mantas=[66,67,68].map(page=>images[page].species.find(v=>v.scientific==='Mobula birostris'));
 assert.equal(new Set(mantas.map(v=>v.src)).size,1,'Las tres fichas marinas comparten la referencia verificada de mantaraya');
 const references=Object.values(images).flatMap(entry=>[entry.hero,...entry.species]);
 assert.equal(references.length,546,'Se conservan los 78 paisajes y los 468 valores del catálogo');
 assert.equal(references.filter(image=>image.status==='withheld').length,2,'Dos fotografías permanecen documentadas sin mostrarse');
 assert.equal(references.filter(image=>image.status!=='withheld').length,544,'Las otras 544 referencias siguen disponibles');
 const html=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 assert.ok(html.includes('src="assets/atlas-images.js"'));
 assert.ok(html.indexOf('atlas-images.js')<html.indexOf('explorer.js'));
});

test('Abrir y cerrar una ficha sincroniza su URL y conserva comparación, parámetros y fragmento',()=>{
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 const initialURL=new URL('https://biosig.test/map/index.html?area=HB01002&view=ficha&compare=HB01002%2CHB01055&modo=clase&tema=flora&tema=fauna#comparacion-sig');
 const historyState={position:3};
 const browser={location:new URL(initialURL),history:{state:historyState,replaceState(state,title,url){this.state=state;browser.location.href=url;}}};
 browser.parent=browser;
 const events=new Map(),classes=new Set(),heading={textContent:''},content={innerHTML:''};
 let storedDialog=null,closeClick;
 const dialog={
  open:false,setAttribute(){},
  querySelector(selector){return selector==='#atlas-dialog-title'?heading:selector==='.atlas-dialog-content'?content:{addEventListener(type,callback){if(type==='click')closeClick=callback;}};},
  querySelectorAll(){return [];},
  addEventListener(type,callback){events.set(type,callback);},
  showModal(){this.open=true;},
  close(){this.open=false;events.get('close')();}
 };
 const document={
  getElementById(){return storedDialog;},createElement(){return dialog;},
  body:{appendChild(node){storedDialog=node;}},
  documentElement:{classList:{add(name){classes.add(name);},remove(name){classes.delete(name);}}}
 };
 const mapCalls=[];
 const context=vm.createContext({PROTECTED_AREAS:geo,ATLAS_PROFILES:{},window:browser,document,URL,disposeAtlasProfileMap(){mapCalls.push('dispose');},mountAtlasProfileMap(host,id){assert.equal(host,dialog);assert.ok(dialog.open,'El mapa se monta cuando el diálogo ya tiene dimensiones visibles');mapCalls.push(['mount',id]);}});
 vm.runInContext(fs.readFileSync(path.join(root,'map/explorer.js'),'utf8'),context);
 const remainingParams=url=>[...url.searchParams].filter(([name])=>name!=='area'&&name!=='view');
 const assertURL=(area,view)=>{
  const current=new URL(browser.location.href);
  assert.equal(current.searchParams.get('area'),area,'El enlace identifica la ficha que se está consultando');
  assert.equal(current.searchParams.get('view'),view,'La URL refleja si la ficha está abierta');
  assert.equal(current.origin+current.pathname,initialURL.origin+initialURL.pathname);
  assert.deepEqual(remainingParams(current),remainingParams(initialURL),'No se pierden la comparación ni otros parámetros, incluidos los repetidos');
  assert.equal(current.hash,initialURL.hash);
  assert.equal(browser.history.state,historyState,'Se conserva el estado de navegación existente');
 };
 vm.runInContext("openAtlasProfile('HB01055')",context);
 assert.ok(dialog.open&&classes.has('atlas-dialog-open'));
 assert.ok(heading.textContent.includes(geo.features.find(f=>f.properties.id==='HB01055').properties.name));
 assertURL('HB01055','ficha');
 closeClick();
 assert.ok(!dialog.open&&!classes.has('atlas-dialog-open'));
 assertURL('HB01055',null);
 vm.runInContext("openAtlasProfile('HB01002')",context);
 assertURL('HB01002','ficha');
 dialog.close();
 assertURL('HB01002',null);
 assert.deepEqual(mapCalls,['dispose',['mount','HB01055'],'dispose','dispose',['mount','HB01002'],'dispose'],'Cada cambio o cierre libera el mapa anterior antes de montar la ficha siguiente');
});

test('La cartografía de cada ficha conserva su límite real y funciona sin el mapa interactivo',()=>{
 const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));
 const geography=JSON.parse(vm.runInNewContext(fs.readFileSync(path.join(root,'map/assets/geography.js'),'utf8')+'\nJSON.stringify(window.GEOGRAPHY)',{window:{}}));
 const original=JSON.stringify(geo);
 const context=vm.createContext({PROTECTED_AREAS:geo,GEOGRAPHY:geography,window:{}});
 vm.runInContext(fs.readFileSync(path.join(root,'map/atlas-map.js'),'utf8'),context);
 const cornerPath=vm.runInContext("atlasMapGeometryPath({type:'Polygon',coordinates:[[[-82,3],[-74,3],[-74,-5],[-82,-5],[-82,3]]]},[-82,-5,-74,3],800,800)",context);
 const corners=[...cornerPath.matchAll(/[ML](-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map(([,x,y])=>[Number(x),Number(y)]);
 assert.equal(corners.length,5);
 assert.ok(corners[0][0]<corners[1][0]&&corners[0][1]<corners[3][1],'La proyección conserva este-oeste y orienta el norte hacia arriba');
 assert.equal(corners[0][1],corners[1][1]);
 assert.equal(corners[1][0],corners[2][0]);
 assert.deepEqual(corners[0],corners[4],'El contorno permanece cerrado');
 const projected=JSON.parse(vm.runInContext("JSON.stringify([[-78,0],[-77,0],[-78,0.9999492342960173]].map(point=>atlasMapProject(point,[-82,-5,-74,3],900,600)))",context));
 assert.ok(Math.abs((projected[1][0]-projected[0][0])-(projected[0][1]-projected[2][1]))<1e-6,'Desplazamientos Mercator equivalentes mantienen una escala uniforme en ambos ejes');
 for(const feature of geo.features){
  context.area=feature.properties;
  const panel=vm.runInContext('atlasCartographyMarkup(area)',context);
  assert.doesNotMatch(panel,/NaN|Infinity/,'Los contornos y localizadores tienen coordenadas válidas');
  const paths=[...panel.matchAll(/<path data-area-id="([^"]+)" d="([^"]+)"/g)];
  assert.equal(paths.length,2,'Cada ficha conserva su contorno principal y su localizador: '+feature.properties.id);
  for(let index=0;index<paths.length;index++){
   const [,id,d]=paths[index];
   assert.equal(id,feature.properties.id,'La cartografía corresponde a la ficha seleccionada');
   assert.ok(!/NaN|Infinity/.test(d),'Coordenadas finitas para '+id);
   const coordinates=[...d.matchAll(/[ML](-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map(([,x,y])=>[Number(x),Number(y)]);
   const sourceVertices=feature.geometry.coordinates.flatMap(polygon=>polygon.flatMap(ring=>ring)).length;
   assert.equal(coordinates.length,sourceVertices,'Se conservan los vértices de la geometría consultada: '+id);
   const [width,height]=index===0?[725,500]:[150,150];
   for(const [x,y]of coordinates)assert.ok(x>=-.01&&x<=width+.01&&y>=-.01&&y<=height+.01,'El límite queda dentro del encuadre: '+id);
  }
  assert.ok(panel.includes('role="img"')&&panel.includes('aria-label="Contorno cartográfico'),'El contorno conserva una alternativa accesible');
  assert.ok(panel.includes('IDE Ambiente · SNAP')&&panel.includes('Natural Earth'),'La cartografía mantiene su procedencia');
 }
 assert.equal(JSON.stringify(geo),original,'El dibujo no modifica las geometrías ni los atributos de la fuente');
 const region={hidden:true},fallback={hidden:false},status={textContent:''},buttons=[{disabled:false},{disabled:false},{disabled:false},{disabled:false}];
 context.mapRoot={querySelector(selector){return selector==='.atlas-profile-map'?region:selector==='.atlas-map-fallback'?fallback:selector==='.atlas-map-status'?status:null;},querySelectorAll(){return buttons;}};
 assert.equal(vm.runInContext("mountAtlasProfileMap(mapRoot,'HB01002')",context),null);
 assert.equal(fallback.hidden,false,'Sin Leaflet sigue visible la cartografía local');
 assert.equal(region.hidden,true,'No aparece un recuadro interactivo vacío');
 assert.ok(buttons.every(button=>button.disabled),'Los controles indisponibles no prometen una interacción vacía');
 assert.match(status.textContent,/Vista local del límite/,'Se explica qué cartografía está disponible');
 const html=fs.readFileSync(path.join(root,'map/index.html'),'utf8');
 assert.ok(html.indexOf('src="atlas-map.js"')>0&&html.indexOf('src="atlas-map.js"')<html.indexOf('src="explorer.js"'),'La cartografía está disponible cuando se compone la ficha');
});
