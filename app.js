import {bibliography,photos,thesisSections} from './data.js';
const main=document.querySelector('main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const thesisTitle='Sistemas de Información Geográfica (SIG) para la enseñanza de áreas protegidas y conservación de la biodiversidad del Ecuador con estudiantes de quinto semestre de la carrera de Pedagogía de las Ciencias Experimentales Química y Biología';
const units=[
 {id:1,title:'Ecuador, país megadiverso',syllabus:2,photo:'HB01009',place:'Parque Nacional Yasuní',resource:'/recursos/ecuador-megadiverso/index.html',intro:'Comprende cómo el clima, los ecosistemas y las especies hacen del Ecuador un territorio diverso.',topics:['Características ambientales del Ecuador','Fauna y áreas protegidas','Flora, endemismo y cuencas','Pérdida de biodiversidad y amenazas'],chapters:[{id:'tema-21',title:'Ambientes del Ecuador'},{id:'tema-22',title:'Fauna y áreas protegidas'},{id:'tema-23',title:'Flora, endemismo y agua'},{id:'tema-24',title:'Extinción y amenazas'}]},
 {id:2,title:'Conservación de la biodiversidad en el Ecuador',syllabus:3,photo:'HB01001',place:'Parque Nacional Cajas',resource:'/recursos/conservacion-biodiversidad/index.html',intro:'Aprende a relacionar normas, áreas protegidas y participación para tomar decisiones de conservación.',topics:['Ámbito legal y normativa','Sistema Nacional de Áreas Protegidas','Conservación in situ y ex situ','Manejo y participación de las comunidades'],chapters:[{id:'tema-31',title:'Normas y derechos de la naturaleza'},{id:'tema-32',title:'Áreas protegidas y SNAP'},{id:'tema-33',title:'Conservación in situ y ex situ'},{id:'tema-34',title:'Manejo y comunidades'}]}
];
let sequence=0;
function photo(id,label){const p=photos[id];return `<figure><img src="${esc(p.src)}" alt="${esc(label)}" loading="lazy"><figcaption>${esc(label)} · <a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.author)}</a> · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a></figcaption></figure>`}
function heading(k,h,p){return `<div class="page-heading"><span class="eyebrow">${k}</span><h1>${h}</h1><p>${p}</p></div>`}
function unitCard(u){
 const p=photos[u.photo];
 return `<article class="unit-card learning-topic-card" aria-labelledby="learning-topic-${u.id}">
 <figure class="learning-topic-photo"><img src="${esc(p.src)}" alt="${esc(u.place)}" loading="lazy"><figcaption><span>${esc(u.place)}</span><details><summary>Créditos de la foto</summary><p><a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.author)}</a> · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a></p></details></figcaption></figure>
 <div class="learning-topic-body"><span class="learning-topic-label">Lectura · Práctica · Autoevaluación</span><h2 id="learning-topic-${u.id}"><a href="${esc(u.resource)}">${esc(u.title)}</a></h2><p>${esc(u.intro)}</p>
 <a class="button learning-start" href="${esc(u.resource)}" aria-label="Estudiar: ${esc(u.title)}">Estudiar este tema</a>
 <div class="learning-chapters"><h3>También puedes ir a un contenido</h3><ol>${u.chapters.map(c=>`<li><a href="${esc(u.resource)}#${esc(c.id)}">${esc(c.title)}</a></li>`).join('')}</ol></div>
 <a class="learning-quiz-link" href="${esc(u.resource)}#autoevaluacion">Comprobar lo aprendido</a></div></article>`;
}
function home(){return `<section class="thesis-cover wrap"><div><h1>${thesisTitle}</h1><p class="author"><span>Autor</span><strong>Danny Israel Catagña Rios</strong></p><p class="institution">Universidad Nacional de Chimborazo · UNACH<br>Facultad de Ciencias de la Educación, Humanas y Tecnologías<br>Pedagogía de las Ciencias Experimentales Química y Biología</p><div class="actions"><button class="button" data-scroll="investigacion">Leer la investigación</button><a class="button secondary" href="#unidades">Estudiar los recursos</a><a class="button secondary" href="#mapa">Explorar el mapa</a><a class="button secondary" href="#guias">Abrir las guías</a></div></div><div class="cover-side"><div class="purpose"><span class="eyebrow">La propuesta</span><h2>El territorio como espacio de aprendizaje</h2><p>Recursos interactivos y cartografía para estudiar las áreas protegidas y la conservación de la biodiversidad del Ecuador.</p></div></div>${photo('HB01009','Parque Nacional Yasuní')}</section><section class="wrap research home-research" aria-labelledby="investigacion"><div class="research-label"><h2 id="investigacion" tabindex="-1">Sobre la investigación</h2><p>Quinto semestre · Formación docente</p></div><div class="research-body">${thesisSections}</div>${photo('HB01004','Laguna de Anteojos · Parque Nacional Llanganates')}</section>`}
function catalog(){return `<section class="wrap learning-hub" aria-labelledby="learning-hub-title">
 <div class="learning-hub-heading"><span class="eyebrow">Recursos de aprendizaje</span><h1 id="learning-hub-title">Biodiversidad para aprender y enseñar</h1><p>Elige un tema y empieza a estudiar con explicaciones, ejemplos del Ecuador y actividades con retroalimentación.</p><div class="learning-hub-meta"><span>2 temas</span><span>8 bloques de estudio</span><span>A tu ritmo</span></div></div>
 <div class="unit-grid learning-topic-grid">${units.map(unitCard).join('')}</div>
 <section class="learning-teaching" aria-labelledby="teaching-title"><div><span class="eyebrow">Llévalo al aula</span><h2 id="teaching-title">Del estudio a tu clase</h2><p>Cada tema incluye una propuesta docente y una ficha de trabajo para preparar tu actividad.</p><div class="actions"><a class="button secondary" href="#guias">Consultar guías didácticas</a><a class="text-link" href="#mapa">Trabajar con el mapa SIG</a></div></div><ol><li><strong>Comprende y explica.</strong><span>Relaciona los conceptos y elige un ejemplo del territorio.</span></li><li><strong>Aplica con evidencia.</strong><span>Consulta una ficha del Atlas y justifica tus conclusiones.</span></li><li><strong>Comprueba y mejora.</strong><span>Usa la retroalimentación para revisar lo que enseñarías.</span></li></ol></section>
 <details class="learning-supplements"><summary>Materiales complementarios para tus clases</summary><p>Además de las lecciones, puedes consultar los materiales que publique el docente.</p><div class="actions">${units.map(u=>`<a class="text-link" href="#materiales/${u.id}">${esc(u.title)}</a>`).join('')}</div></details>
 </section>`}

function learningGuides(unitId){
 const list=unitId===1?[['2A','Dos territorios, distintas formas de vida'],['2B','Flora, agua y señales de presión territorial']]:[['3A','Ordenar el territorio con evidencia y normas'],['3B','Conservar con el territorio y sus comunidades']];
 return '<aside class="map-callout"><div><h3>Guías didácticas de esta unidad</h3><p>Estas actividades utilizan el SIG de BioSIG: mapas, fichas del Atlas, comparación y registros históricos documentados.</p><div class="actions">'+list.map(([code,label])=>'<a class="button secondary" href="map/guias/guia-'+code+'.html">Guía '+code+': '+esc(label)+'</a>').join('')+'</div></div></aside>';
}

function unit(id){const u=units.find(u=>u.id===Number(id));if(!u)return missing();return `<section class="wrap supplementary-page"><a class="back-link" href="#unidades">Volver a los temas de estudio</a>${heading('Materiales complementarios',u.title,'Recursos adicionales publicados por el docente para ampliar o adaptar tus clases.')}<div class="supplementary-lesson"><div><h2>La lección está lista para estudiar</h2><p>Consulta las explicaciones, las actividades y la autoevaluación de este tema.</p></div><a class="button" href="${esc(u.resource)}">Estudiar este tema</a></div><div class="section-heading resource-heading"><h2>Materiales del docente</h2><a class="text-link" href="admin.html?unit=unidad-${u.id}">Administrar materiales</a></div><div id="resources" aria-live="polite" aria-busy="true"><p class="loading">Consultando materiales complementarios…</p></div>${learningGuides(u.id)}</section>`}

const EDUCATIONAL_GUIDES=[
 {id:'2A',unit:2,title:'Dos territorios, distintas formas de vida',subtitle:'Ambientes y fauna del Ecuador',duration:'120 min',desc:'Relaciona dos áreas protegidas con su fauna representativa mediante las fichas de especies y el SIG.',url:'map/index.html'},
 {id:'2B',unit:2,title:'Flora, agua y señales de presión territorial',subtitle:'Vegetación, cuencas y cobertura del suelo',duration:'120 min',desc:'Elige un área protegida, estudia sus fichas visuales de flora y fauna y relaciona sus ecosistemas con la conservación. Complementa con MapBiomas 2000–2025 cuando haya datos.',url:'map/index.html'},
 {id:'3A',unit:3,title:'Ordenar el territorio con evidencia y normas',subtitle:'Historia, gobernanza y cambios territoriales',duration:'140 min',desc:'Elige dos áreas protegidas y compara sus límites, sus normas y los cambios documentados.',url:'map/index.html'},
 {id:'3B',unit:3,title:'Conservar con el territorio y sus comunidades',subtitle:'Conservación in situ y ex situ',duration:'140 min',desc:'Elige un área y una especie para elaborar una propuesta fundamentada de seguimiento y participación.',url:'map/index.html'}
];
function guidesView(){
 return `<section class="wrap guides-page" aria-labelledby="guides-page-title">
 <div class="page-heading"><span class="eyebrow">Recursos didácticos · Unidades 2 y 3</span><h1 id="guides-page-title">Guías para aprender con BioSIG</h1><p>Cuatro actividades con mapas, fichas del Atlas SNAP 2026 y preguntas de investigación. Abre cada guía para leer e imprimir sus pasos, matrices y rúbrica, y prepara las áreas de trabajo en el mapa SIG de BioSIG.</p></div>
 <div class="educational-guide-list">
 ${EDUCATIONAL_GUIDES.map(g=>`<article class="educational-guide-card" id="guia-${g.id}" aria-labelledby="titulo-guia-${g.id}">
 <div class="educational-guide-meta"><span>Unidad ${g.unit} · Guía ${g.id}</span><span>${g.duration}</span></div>
 <h2 id="titulo-guia-${g.id}">${esc(g.title)}</h2><p class="educational-guide-subtitle">${esc(g.subtitle)}</p><p>${esc(g.desc)}</p>
 <div class="actions"><a class="button" href="map/guias/guia-${g.id}.html">Leer guía ${g.id}</a><a class="button secondary" href="${esc(g.url)}" target="_blank" rel="noopener">Trabajar en el SIG ↗</a></div>
 </article>`).join('')}
 </div>
 <aside class="guides-footer-note"><strong>Uso de las fuentes:</strong> las fichas del Atlas están disponibles para las 78 áreas; los inventarios externos detallados solo se muestran cuando tienen fuente propia. Consulta también <a href="map/mapbiomas.html">la comparación de cobertura 2000–2025</a> para las Guías 2B y 3A.</aside>
 </section>`;
}

function mapView(){return `<section class="wrap map-page">${heading('Explorador geográfico','Mapa de áreas protegidas','Selecciona un área, consulta su ficha y observa sus límites y entorno en el SIG.')}
<div class="map-main-actions"><a class="button secondary" href="map/index.html" target="_blank" rel="noopener">Abrir mapa en página completa ↗</a></div>
<details class="map-page-extra"><summary>Fuente cartográfica y otras herramientas</summary><div class="map-coverage"><strong>78 áreas protegidas continentales y marino-costeras, con fichas descriptivas del Atlas SNAP 2026.</strong>
<p>La capa de IDE Ambiente comprende las áreas seleccionadas del continente y el litoral, excluyendo Galápagos y la Reserva Marina Hermandad. La fecha exacta de edición no está confirmada. <a href="http://ide.ambiente.gob.ec/mapainteractivo/" target="_blank" rel="noopener">Geoportal oficial</a> · <a href="https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/" target="_blank" rel="noopener">Atlas SNAP 2026</a>.</p></div>
<div class="actions"><a class="text-link" href="map/assets/protected-areas.geojson" download>Descargar cartografía SNAP</a><a class="text-link" href="map/mapbiomas.html">Comparación de cobertura 2000–2025 ↗</a><a class="text-link" href="#guias">Ver guías didácticas →</a></div></details>
<iframe class="map-frame" src="map/index.html" title="Mapa interactivo de áreas protegidas del Ecuador" loading="lazy"></iframe>
</section>`}
function library(){return `<section class="wrap">${heading('Bibliografía','Aprende con fuentes verificables','Libros, publicaciones científicas y fuentes institucionales para contextualizar los recursos y contrastar las evidencias.')}<label class="search-label" for="bibliography-search">Buscar por autor, título o tema<input id="bibliography-search" type="search" placeholder="Biodiversidad, conservación, QGIS…"></label><ol class="bibliography">${bibliography.map(r=>`<li data-reference="${esc(r.citation.toLowerCase())}"><p>${esc(r.citation)}</p><a href="${esc(r.url)}" target="_blank" rel="noopener">Consultar fuente</a></li>`).join('')}</ol><p id="no-references" hidden>No se encontraron referencias para esa búsqueda.</p><div class="note">Los recursos incorporados deben incluir sus propias fuentes y créditos. Las normas, categorías de amenaza y cifras de biodiversidad deben contrastarse con documentos fechados.</div></section>`}
function credits(){return `<section class="wrap">${heading('Autoría y procedencia','Créditos de BioSIG','Repositorio desarrollado como propuesta académica para la enseñanza de áreas protegidas y conservación de la biodiversidad del Ecuador.')}<div class="credits-grid"><article class="identity-card"><span class="eyebrow">Autor del trabajo de titulación</span><h2>Danny Israel Catagña Rios</h2><dl><dt>Carrera</dt><dd>Pedagogía de las Ciencias Experimentales Química y Biología</dd><dt>Facultad</dt><dd>Ciencias de la Educación, Humanas y Tecnologías</dd><dt>Institución</dt><dd>Universidad Nacional de Chimborazo</dd></dl></article><article class="panel"><h2>Recursos y herramientas</h2><p>Delimitaciones: <a href="http://ide.ambiente.gob.ec/mapainteractivo/" target="_blank" rel="noopener">IDE Ambiente – Sistema Nacional de Áreas Protegidas (SNAP)</a>, archivo v_fa210_snap_dPolygon, aportado el 6 de diciembre de 2026. Fecha de edición no confirmada; geometrías simplificadas para fines educativos. Cartografía general: Natural Earth.</p><p>Visor: Leaflet 1.9.4, licencia BSD-2-Clause. Fondos opcionales: OpenStreetMap y Esri World Imagery, con créditos en el mapa. Viento estimado a 10 m: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, datos <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, representados mediante flechas y valores de velocidad en BioSIG.</p><p>Catálogo, autenticación y archivos: Supabase. Las cuentas de administrador requieren autorización; los estudiantes consultan los recursos publicados sin registro.</p><p>Los textos de introducción y justificación son síntesis web del perfil de tesis; sus objetivos se conservan. El repositorio apoya la propuesta y no acredita por sí mismo resultados de aprendizaje ni la socialización presencial.</p></article></div><h2 class="photo-heading">Créditos fotográficos</h2><p>Las fichas de las 78 áreas incluyen fotografías del <a href="https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/" target="_blank" rel="noopener">Atlas SNAP 2026 · Ministerio de Ambiente y Energía</a>, con su página de origen. Las imágenes de flora y fauna ilustran los valores destacados de cada ficha. La imagen de Achupalla (<i>Puya hamata</i>) en Taita Imbabura procede de la ficha de Pimampiro (p. 47), como referencia identificada, por una fotografía incongruente en la página original. Las demás sustituciones se identifican en su propia ficha. Las fotografías de campo de mayor resolución conservan los créditos y licencias indicados a continuación.</p><p>Créditos colectivos de las fotografías de contenido del Atlas (p. 2): Guillermo Soto; Christian Armas; Eduardo Quinga; Gustavo Pazmiño; Andean Forest; Javier Aznar; Gabriel Paredes; Gabriel Taimal.</p><p>Imágenes externas de referencia de especies:</p><ul><li><a href="https://www.inaturalist.org/photos/594917798" target="_blank" rel="noopener">Mantaraya oceánica (<i>Mobula birostris</i>) · Victor E. Chocho</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</li><li><a href="https://www.inaturalist.org/photos/505027569" target="_blank" rel="noopener"><i>Polylepis incana</i> · Eric Schmidt</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</li><li><a href="https://commons.wikimedia.org/wiki/File:Polylepis_pauta_-_Flickr_-_Dick_Culbert.jpg" target="_blank" rel="noopener"><i>Polylepis pauta</i> · Dick Culbert</a> · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>.</li><li><a href="https://www.inaturalist.org/photos/56114154" target="_blank" rel="noopener"><i>Polylepis reticulata</i> · Mark Wagner</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</li><li><a href="https://commons.wikimedia.org/wiki/File:Eriocnemis_nigrivestis_-_Alina_Martin_-_611148176.jpeg" target="_blank" rel="noopener">Zamarrito pechinegro (<i>Eriocnemis nigrivestis</i>) · Alina Martin</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</li></ul><p>Las imágenes de mantaraya y <i>Polylepis</i> están convertidas y comprimidas a WebP, sin recorte ni cambio de dimensiones. Las fotografías de referencia ilustran las especies; no acreditan observaciones en las áreas mostradas.</p><div class="photo-credits">${Object.entries(photos).map(([id,p])=>`<article><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy"><div><p>${esc(p.caption)}</p><a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.author)}</a> · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a></div></article>`).join('')}</div></section>`}
function missing(){return `<section class="wrap">${heading('Sección no encontrada','Retomemos el recorrido','Selecciona una sección del repositorio.')}<a class="button" href="#inicio">Volver al inicio</a></section>`}
async function loadResources(unitId,run){
 const u=units.find(item=>item.id===Number(unitId));
 if(!u)return;
 try{
  const {getClient}=await import('./vendor/supabase-client.js');
  const client=await getClient();
  const {data,error}=await client.from('biosig_resources').select('id,title,description,kind,updated_at').eq('course_id','unidad-'+unitId).eq('published',true).order('created_at',{ascending:false});
  if(error)throw error;
  if(run!==sequence)return;
  const container=document.querySelector('#resources');if(!container)return;
  container.setAttribute('aria-busy','false');
  container.innerHTML=data.length?`<div class="resources-grid">${data.map(m=>`<article class="resource"><span class="resource-type">${esc(!m.kind||m.kind==='OVA interactivo'?'Material complementario':m.kind)}</span><h3>${esc(m.title)}</h3><p>${esc(m.description||'Material para ampliar el tema.')}</p><div class="resource-bottom"><span>Actualizado: ${new Date(m.updated_at).toLocaleDateString('es-EC')}</span><a class="button" href="/api/ova?id=${encodeURIComponent(m.id)}" target="_blank" rel="noopener">Abrir material</a></div></article>`).join('')}</div>`:`<div class="supplementary-note"><strong>Continúa con la lección</strong><p>Todavía no hay materiales complementarios publicados para este tema. Las explicaciones, actividades y autoevaluación ya están disponibles.</p><a href="${esc(u.resource)}">Volver al contenido de estudio</a></div>`;
 }catch(error){
  if(run!==sequence)return;
  const box=document.querySelector('#resources');if(!box)return;
  box.setAttribute('aria-busy','false');
  box.innerHTML=`<div class="supplementary-note"><strong>La lección sigue disponible</strong><p>No se pudieron consultar los materiales complementarios. Puedes estudiar el tema y resolver sus actividades.</p><div class="actions"><a href="${esc(u.resource)}">Abrir la lección</a><button class="button secondary" data-retry>Reintentar materiales</button></div></div>`;
 }
}
function render(){
 const [rawRoute,id]=location.hash.slice(1).split('/');
 const route=rawRoute||'inicio';const run=++sequence;
 const selected=units.find(u=>String(u.id)===id);
 if(route==='unidad'&&selected){location.replace(selected.resource);return;}
 main.innerHTML=({inicio:home,unidades:catalog,materiales:()=>unit(id),mapa:mapView,guias:guidesView,bibliografia:library,creditos:credits}[route]||missing)();
 document.querySelectorAll('nav a').forEach(a=>{
  const active=a.hash==='#'+route||(route==='materiales'&&a.hash==='#unidades')||(route==='guias'&&a.hash==='#guias/'+id);
  a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 closeNavigation();
 document.title='BioSIG · '+({inicio:'Inicio',unidades:'Recursos de aprendizaje',materiales:selected?'Materiales · '+selected.title:'Materiales',mapa:'Mapa SIG',guias:'Guías didácticas',bibliografia:'Bibliografía',creditos:'Créditos'}[route]||'Sección no encontrada');
 window.scrollTo(0,0);main.focus({preventScroll:true});
 if(route==='materiales'&&selected)loadResources(id,run);
 if(route==='guias'&&EDUCATIONAL_GUIDES.some(g=>g.id===id)&&typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(()=>document.getElementById('guia-'+id)?.scrollIntoView({block:'start'}));
}
function closeNavigation(){
 document.querySelector('nav').classList.remove('open');
 document.querySelector('.menu-toggle').setAttribute('aria-expanded','false');
 document.querySelector('#guide-navigation')?.removeAttribute('open');
}
document.addEventListener('click',e=>{
 if(e.target.closest('.menu-toggle')){
  const open=document.querySelector('nav').classList.toggle('open');
  document.querySelector('.menu-toggle').setAttribute('aria-expanded',String(open));
  if(!open)document.querySelector('#guide-navigation')?.removeAttribute('open');
 }
 if(!e.target.closest('.menu-toggle')&&!e.target.closest('#navigation'))closeNavigation();
 if(e.target.closest('[data-retry]'))render();
 const b=e.target.closest('[data-scroll]');if(b){const target=document.getElementById(b.dataset.scroll);target?.focus({preventScroll:true});target?.scrollIntoView({block:'start'});}
 if(e.target.closest('.skip')){e.preventDefault();main.focus()}
});
document.addEventListener('input',e=>{if(e.target.id!=='bibliography-search')return;const q=e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let count=0;document.querySelectorAll('[data-reference]').forEach(li=>{li.hidden=!li.dataset.reference.normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q);if(!li.hidden)count++});document.querySelector('#no-references').hidden=count>0});
window.addEventListener('hashchange',render);render();

document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.querySelector('#navigation')?.classList.contains('open')){
  const guides=document.querySelector('#guide-navigation');
  if(guides?.hasAttribute('open')){
   guides.removeAttribute('open');
   guides.querySelector('summary').focus();
  }else{
   closeNavigation();
   document.querySelector('.menu-toggle').focus();
  }
  e.preventDefault();
 }
});
window.addEventListener('message',e=>{
 if(e.origin!==window.location.origin||!e.data||e.data.type!=='biosig-map-height')return;
 const frame=document.querySelector('iframe.map-frame');
 if(!frame||frame.contentWindow!==e.source)return;
 const n=Number(e.data.height);
 if(Number.isFinite(n)&&n>=500&&n<=16000)frame.style.height=Math.ceil(n+8)+'px';
});

// The photograph fades independently of the text and attribution.
let coverFramePending=false;
window.addEventListener('scroll',()=>{
 if(coverFramePending || !document.querySelector('.thesis-cover'))return;
 coverFramePending=true;
 window.requestAnimationFrame(()=>{
  coverFramePending=false;
  const cover=document.querySelector('.thesis-cover');
  if(cover)cover.style.setProperty('--photo-opacity',String(Math.max(0,1-window.scrollY/(cover.offsetHeight*0.85))));
 });
},{passive:true});
