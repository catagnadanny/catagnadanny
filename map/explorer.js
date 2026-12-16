/* Explorador continental. Datos de consulta locales; fondos e imágenes satelitales en línea. */
const AREA_INDEX=new Map(PROTECTED_AREAS.features.map(f=>[f.properties.id,f]));
const AREA_SOURCE=PROTECTED_AREAS.metadata;
let protectedLayers=new Map(), visibleAreas=[], currentBase=null;
const areaColors={'Parque Nacional':'#257348','Reserva Ecológica':'#b17a22','Reserva Biológica':'#5369a4','Reserva Marina':'#247eae','Refugio de Vida Silvestre':'#9b5693','Reserva de Producción de Fauna':'#93643e','Área Nacional de Recreación':'#47765e','Área Protegida Autónoma Descentralizada':'#557d88','Área Protegida Privada':'#7e608e','Área Protegida Comunitaria':'#a06042','Área Ecológica de Conservación Municipal':'#628145','Reserva Geobotánica':'#936942'};
function areaColor(a){return areaColors[a.category]||'#687e3e';}
function areaOptions(list){return list.map(f=>`<option value="${f.properties.id}">${esc(f.properties.name)}</option>`).join('');}
function satelliteURL(a){const b=a.bbox,dx=Math.max(b[2]-b[0],.008),dy=Math.max(b[3]-b[1],.008);return 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?'+new URLSearchParams({bbox:[b[0]-dx*.1,b[1]-dy*.1,b[2]+dx*.1,b[3]+dy*.1].join(','),bboxSR:4326,imageSR:3857,size:'800,450',format:'jpg',f:'image'});}
const GUIDE_CASES=[
  {
    "id": "2A",
    "unit": 2,
    "title": "Dos territorios, distintas formas de vida",
    "duration": "120 min",
    "subtitle": "Ambientes y fauna del Ecuador continental",
    "focus": "Elige dos áreas y relaciona sus ambientes con la fauna documentada.",
    "areas": [],
    "extra": "Mantén la misma pareja durante la actividad.",
    "product": "Matriz de dos territorios y evidencias de fauna y hábitat."
  },
  {
    "id": "2B",
    "unit": 2,
    "title": "Flora, agua y señales de presión territorial",
    "duration": "120 min",
    "subtitle": "Ambientes, vegetación y agua",
    "focus": "Elige un área para estudiar su vegetación, el agua y las posibles presiones sobre su entorno.",
    "areas": [],
    "extra": "Si faltan plantas documentadas, puedes usar evidencia de hábitat. MapBiomas es opcional.",
    "product": "Croquis A–C, registros disponibles de flora y fauna, evidencias de hábitat y plan de verificación; serie temporal opcional."
  },
  {
    "id": "3A",
    "unit": 3,
    "title": "Ordenar el territorio con evidencia y normas",
    "duration": "140 min",
    "subtitle": "Historia, gobernanza y cambios territoriales",
    "focus": "Elige dos áreas y contrasta sus antecedentes cartográficos y normativos.",
    "areas": [],
    "extra": "Usa las mismas áreas para el diagnóstico y la comparación histórica.",
    "product": "Matriz temporal, análisis de norma y decisión argumentada."
  },
  {
    "id": "3B",
    "unit": 3,
    "title": "Conservar con el territorio y sus comunidades",
    "duration": "140 min",
    "subtitle": "Conservación in situ y ex situ",
    "focus": "Elige un área y una especie para diseñar una propuesta de conservación y seguimiento.",
    "areas": [],
    "extra": "Puedes proponer una investigación previa si falta evidencia para elegir una medida.",
    "product": "Ficha de especie, alternativas de conservación y propuesta participativa."
  }
];

function guideHubMarkup(){
 return '<section class="guide-hub" id="guias-sig" aria-labelledby="guide-hub-title">'
 +'<header class="guide-hub-header"><span class="atlas-eyebrow">Secuencias didácticas de BioSIG</span><h4 id="guide-hub-title">Cuatro guías para explorar, investigar y conservar</h4><p>Dos guías de la Unidad 2 y dos de la Unidad 3. Busca el territorio que te interesa o abre la guía para consultar la actividad y registrar tus respuestas.</p></header>'
 +'<div class="guide-hub-grid">'+GUIDE_CASES.map(g=>'<article class="guide-course-card"><div class="guide-card-meta"><span>Unidad '+g.unit+' · Guía '+esc(g.id)+'</span><span>'+esc(g.duration)+'</span></div><h5>'+esc(g.title)+'</h5><p class="guide-card-subtitle">'+esc(g.subtitle)+'</p><p>'+esc(g.focus)+'</p><p class="guide-card-product"><strong>Producto:</strong> '+esc(g.product)+'</p><p class="guide-card-extra">'+esc(g.extra)+'</p><div class="guide-card-actions"><a href="guias/guia-'+esc(g.id)+'.html">Leer e imprimir guía '+esc(g.id)+'</a></div></article>').join('')+'</div>'
 +'<p class="small-text">El mapa permite consultar polígonos SNAP y fichas del Atlas 2026, comparar dos áreas y descargar GeoJSON. Las guías distinguen hechos respaldados por las fuentes de hipótesis estudiantiles.</p>'
 +'</section>';
}
function explorer(){if(!AREA_INDEX.has(selectedArea))selectedArea='HB01002';const categories=[...new Set(PROTECTED_AREAS.features.map(f=>f.properties.category))].sort();const subsystems=[...new Set(PROTECTED_AREAS.features.map(f=>f.properties.subsystem))].sort();return `<section class="wrap continental-explorer">${title('Explorador SIG · Ecuador continental','Conoce lo que protegemos','Recorre los límites de las áreas protegidas, observa imágenes reales y relaciona su territorio con la conservación. Selecciona un polígono o busca un área.')}<nav class="map-home-nav" aria-label="Navegación del mapa"><a class="map-home-link" href="../index.html#inicio" target="_top"><span aria-hidden="true">←</span> Volver a la página principal</a></nav><div class="explorer-overview"><span><b>${PROTECTED_AREAS.features.length}</b> áreas en la capa consultada</span><span>Áreas protegidas del Ecuador</span><span>Biodiversidad y conservación</span></div><div class="toolbar map-filters"><label for="area-search">Buscar área<input type="search" id="area-search" placeholder="Cotopaxi, Yasuní, Cajas…" autocomplete="off"></label><label for="category-filter">Categoría en la fuente<select id="category-filter"><option value="">Todas las categorías</option>${categories.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label><label for="subsystem-filter">Subsistema<select id="subsystem-filter"><option value="">Todos los subsistemas</option>${subsystems.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label><label for="map-basemap">Mapa de fondo<select id="map-basemap" autocomplete="off"><option value="vector">Cartografía local</option><option value="satellite">Satélite · en línea</option><option value="osm">OpenStreetMap · en línea</option><option value="opentopo" selected>OpenTopoMap · en línea</option><option value="positron">Positron · en línea</option><option value="liberty">Liberty · en línea</option><option value="wind">Vientos · en línea</option></select></label><button class="btn secondary small" id="continental">Ver continente</button><label class="layer-toggle"><input type="checkbox" id="study-layer" checked> Mostrar delimitaciones</label></div><div class="map-layout"><div><div class="map-panel"><div id="map" aria-label="Mapa de Ecuador continental con polígonos de áreas protegidas"></div><div id="wind-details" class="wind-map-details" hidden></div><div class="map-note"><span class="legend-swatch"></span> Límite de área protegida <span class="legend-swatch selected"></span> Área seleccionada<br><span id="map-status" role="status">Geometrías de la capa SNAP de IDE Ambiente, adaptadas para consulta educativa.</span></div></div><div class="area-picker"><label for="area-select">Áreas disponibles <span id="area-count">(${PROTECTED_AREAS.features.length})</span></label><select id="area-select" size="6" aria-label="Seleccionar área protegida">${areaOptions(PROTECTED_AREAS.features)}</select><p id="no-areas" hidden>No hay áreas que coincidan. Cambia la búsqueda, la categoría o el subsistema.</p></div></div><aside class="map-info" id="area-info" aria-live="polite"></aside></div><details class="details map-source"><summary>Fuente, cobertura y límites de uso de esta cartografía</summary><p>${esc(AREA_SOURCE.source)}. Descarga: ${esc(AREA_SOURCE.accessed)}. ${esc(AREA_SOURCE.edition)}</p><p>Se muestran ${PROTECTED_AREAS.features.length} áreas continentales y marino-costeras de la capa SNAP descargada de IDE Ambiente, incluidas pequeñas islas del litoral. Se excluyen el Parque Nacional Galápagos, la Reserva Marina Galápagos y la Reserva Marina Hermandad. Las fichas reproducen los atributos de la capa descargada; su vigencia jurídica debe verificarse en la fuente oficial.</p><p>${esc(AREA_SOURCE.processing)} Las superficies corresponden al atributo de la fuente, no a mediciones de los polígonos simplificados. No usar para deslindes, autorizaciones o análisis prediales.</p><a href="${AREA_SOURCE.url}" target="_blank" rel="noopener">Consultar geoportal oficial ↗</a> · <a href="assets/protected-areas.geojson" download>Descargar capa con metadatos</a></details><details class="map-extra-tools" id="comparacion-sig"><summary><span>Comparar áreas protegidas</span><small>Ver fotografías, biodiversidad y datos de cada área</small></summary><div class="compare"><div class="section-top"><div><h3>Compara biodiversidad y cambios en el territorio</h3><p>Contrasta flora, fauna, ecosistemas, superficie y evidencias de dos momentos. ¿Qué cambió y qué falta comprobar?</p></div><div class="compare-actions"><button class="btn secondary small" id="share-compare" type="button">Copiar enlace de comparación</button><button class="btn secondary small" id="clear-compare" type="button">Limpiar comparación</button></div></div><div id="comparison" aria-live="polite"></div><p class="map-guides-link"><a href="../#guias" target="_parent">Ver las cuatro guías didácticas →</a></p></div></details><details class="map-extra-tools" id="descargas-sig"><summary><span>Datos y descargas para QGIS</span><small>Exportar polígonos y consultar recursos técnicos</small></summary><div class="qgis-section" style="margin-top:25px"><div class="panel"><h3>Lleva los polígonos a QGIS</h3><p>Descarga la selección visible en GeoJSON, con su fuente y notas de escala. Sistema de referencia WGS84 (EPSG:4326).</p><button class="btn secondary small" id="export-polygons">Descargar áreas visibles ↓</button><p><a href="../#guias" target="_parent">Aplicar en un estudio de caso →</a></p><p class="small-text">Las fotografías de campo tienen autor y licencia. Las vistas satelitales son mosaicos reales de Esri World Imagery y proveedores; requieren internet, incluyen el entorno del área y no son imágenes en tiempo real.</p></div></div></details></section>`;}

/* Ficha informativa del Atlas SNAP. No modifica atributos ni geometría IDE. */
const ATLAS_PUBLICATION='https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/';
function atlasRecord(a){
 const p=atlasCompareProfile(a);
 if(!p)return null;
 return {p,g:ATLAS_GENERAL[p.page],c:ATLAS_CONSERVATION[p.page],m:ATLAS_METRICS[p.page],images:window.ATLAS_IMAGES?.[p.page]};
}
function atlasDisplayName(a){return a.name.replace('Yasuni','Yasuní').replace('Rio ','Río ');}
function atlasSourceMarkup(p){
 return '<p class="atlas-credit">Fuente: <a href="'+ATLAS_PUBLICATION+'" target="_blank" rel="noopener">Atlas SNAP 2026, página '+Number(p.page)+' ↗</a> · Ministerio de Ambiente y Energía.</p>';
}
function atlasHeroMarkup(a,r,lazy=false){
 const field=window.AREA_PHOTOS?.[a.id],original=r.images?.hero,photo=field||original;
 if(!photo?.src)return '';
 const name=atlasDisplayName(a),caption=field?photo.caption:(photo.alt||'Fotografía de '+name+' en el Atlas SNAP 2026');
 const credit=field
  ?'<a href="'+esc(photo.source)+'" target="_blank" rel="noopener">'+esc(photo.author)+'</a> · <a href="'+esc(photo.licenseUrl||photo.source)+'" target="_blank" rel="noopener">'+esc(photo.license)+'</a>'+(photo.date?'<span class="atlas-photo-date">'+esc(photo.date)+'</span>':'')
  :'<a href="'+ATLAS_PUBLICATION+'" target="_blank" rel="noopener">Atlas SNAP 2026 · Página '+Number(r.p.page)+'</a>'+(photo.credit?'<span class="atlas-photo-date">'+esc(photo.credit)+'</span>':'');
 return '<figure class="atlas-hero '+(field?'atlas-hero-field':'atlas-hero-original')+'"><div class="atlas-hero-media"><img class="atlas-hero-image" src="'+esc(photo.src)+'" alt="'+esc(caption)+'"'+(photo.width?' width="'+Number(photo.width)+'"':'')+(photo.height?' height="'+Number(photo.height)+'"':'')+' loading="'+(lazy?'lazy':'eager')+'" decoding="async"><span class="atlas-hero-label">'+(field?'Paisaje del área':'Fotografía del Atlas')+'</span><span class="atlas-image-fallback" hidden>Imagen no disponible</span></div><figcaption><details class="atlas-image-credit"><summary>Créditos de la fotografía</summary><p>'+credit+'</p></details></figcaption></figure>';
}
function atlasHeadingMarkup(a,r){
 return '<div class="atlas-heading"><span class="atlas-eyebrow">BioSIG · Fichas del territorio</span><h3>'+esc(atlasDisplayName(a))+'</h3><p class="atlas-environment">'+esc(a.environment)+'</p></div>';
}
function atlasGeneralMarkup(g){
 if(!g)return '';
 return '<dl class="atlas-facts"><div class="atlas-fact-primary"><dt>Superficie publicada · Atlas</dt><dd>'+esc(g.areaLabel)+' <span>ha</span></dd></div><div class="atlas-fact-primary"><dt>Fecha de creación</dt><dd>'+esc(g.creation)+'</dd></div><div><dt>Categoría</dt><dd>'+esc(g.category)+'</dd></div><div><dt>Subsistema</dt><dd>'+esc(g.subsystem)+'</dd></div></dl>';
}
function atlasSpeciesImage(v,kind,images){
 const candidates=(images?.species||[]).filter(item=>item.kind===kind&&item.common===v.common);
 return candidates.find(item=>(item.scientific||'')===(v.scientific||''))||candidates[0]||null;
}
function atlasPhotoCreditMarkup(photo){
 if(!photo)return '';
 const credit=photo.author||photo.credit;
 if(!credit&&!photo.source)return '';
 const source=photo.source||ATLAS_PUBLICATION;
 return '<small class="atlas-photo-attribution"><a href="'+esc(source)+'" target="_blank" rel="noopener">'+esc(credit||'Fuente de la fotografía')+'</a>'+(photo.license?' · '+(photo.licenseUrl?'<a href="'+esc(photo.licenseUrl)+'" target="_blank" rel="noopener">'+esc(photo.license)+'</a>':esc(photo.license)):'')+'</small>';
}
function atlasSpeciesList(title,items,emptyText,kind,images){
 return '<section class="atlas-species '+kind+'"><div class="atlas-species-heading"><h5>'+title+'</h5>'+(items.length?'<span>'+items.length+' '+(items.length===1?'destacada':'destacadas')+'</span>':'')+'</div>'+(items.length
 ?'<ul>'+items.map((v,index)=>{
  const photo=atlasSpeciesImage(v,kind,images);
  const visualReview=photo&&[1668,4586,4729].includes(photo.sourceXref);
  const withheld=photo?.status==='withheld',nameInReview=photo?.nameStatus==='review';
  const label=v.common+(v.scientific?' ('+v.scientific+')':'');
  const preserved=typeof compareIds!=='undefined'&&compareIds.length?'&amp;compare='+encodeURIComponent(compareIds.join(',')):'';
  const detailHref=images?.page?'especie.html?page='+encodeURIComponent(images.page)+'&amp;kind='+encodeURIComponent(kind)+'&amp;index='+index+preserved:'';
  const detailLabel='Ampliar información de '+label;
  const link=(markup,cls)=>detailHref?'<a class="'+cls+'" href="'+detailHref+'" target="_top" aria-label="'+esc(detailLabel)+'">'+markup+'</a>':markup;
  const thumbnail=(withheld||visualReview)?'<span class="atlas-species-thumb atlas-species-placeholder atlas-species-review">Fotografía en revisión</span>':photo?.src?'<span class="atlas-species-thumb"><img class="atlas-species-image" src="'+esc(photo.src)+'" width="'+Number(photo.width||64)+'" height="'+Number(photo.height||64)+'" alt="'+esc(photo.alt||(photo.source?'Fotografía de referencia de '+label:label+' · Atlas SNAP 2026'))+'" loading="lazy" decoding="async"><span class="atlas-image-fallback" hidden>Sin imagen</span></span>':'<span class="atlas-species-thumb atlas-species-placeholder" aria-label="Sin fotografía verificada">Sin imagen</span>';
  const scientific=v.scientific?(nameInReview?'<small class="atlas-name-review">Nombre del Atlas en revisión: <i>'+esc(v.scientific)+'</i></small>':'<i>'+esc(v.scientific)+'</i>'):'';
  const reviewNote=withheld&&photo.reviewNote?'<small class="atlas-review-note">'+esc(photo.reviewNote)+'</small>':visualReview?'<small class="atlas-review-note">La imagen original del Atlas se retiró de la vista por revisión visual. Consulta la ficha individual.</small>':'';
  const credit=atlasPhotoCreditMarkup(photo);
  const sourceInfo=photo?.sourceNote||credit?'<details class="atlas-species-credit"><summary>'+(withheld?'Fuente de la ficha':photo?.sourceNote?'Imagen de referencia · fuente':'Créditos de la imagen')+'</summary>'+(photo?.sourceNote?'<small class="atlas-image-note">'+esc(photo.sourceNote)+'</small>':'')+credit+'</details>':'';
  return '<li class="atlas-species-card'+(withheld?' atlas-species-under-review':'')+'">'+link(thumbnail,'atlas-species-photo-link')+'<div>'+link('<strong>'+esc(v.common)+'</strong>','atlas-species-name-link')+scientific+reviewNote+link('Ver ficha de especie ↗','atlas-species-detail-link')+sourceInfo+'</div></li>';
 }).join('')+'</ul>'
 :'<p class="atlas-scope">'+emptyText+'</p>')+'</section>';
}
function atlasBiologyMarkup(c,images){
 if(!c)return '';
 return '<section class="atlas-data-section atlas-biology"><div class="atlas-section-heading"><span class="atlas-section-mark" aria-hidden="true">01</span><div><h4>Valores de conservación</h4><p>Conoce la vida que protege esta área</p></div></div><div class="atlas-species-grid">'
 +atlasSpeciesList('Flora destacada',c.flora,'El recuadro destaca fauna y no enumera plantas. Esto no implica ausencia de flora.','flora',images)
 +atlasSpeciesList('Fauna destacada',c.fauna,'El recuadro no enumera animales. Esto no implica ausencia de fauna.','fauna',images)
 +'</div><p class="atlas-scope atlas-biology-source">Valores destacados del Atlas; las imágenes de referencia indican su procedencia. No es un inventario completo.</p></section>';
}
function atlasMetricNumber(value){
 const n=Number(String(value).replace(/\s/g,'').replace(/\./g,'').replace(',','.'));
 return Number.isFinite(n)&&n>=0?n:0;
}
function atlasMetricIconType(label,kind){
 const n=String(label||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/sin informacion/.test(n))return 'unknown';
 if(kind==='water')return 'drop';
 if(/glaciar|nieve|hielo/.test(n))return 'ice';
 if(/coral|arrecife/.test(n))return 'coral';
 if(/isla|islote/.test(n))return 'island';
 if(/rocoso|roca|sin cobertura vegetal/.test(n))return 'rock';
 if(/manglar/.test(n))return 'mangrove';
 if(/bosque inund.*palma|palma.*bosque inund/.test(n))return 'flooded-palms';
 if(/bosque inund/.test(n))return /choco/.test(n)?'flooded-choco':/inundable/.test(n)?'seasonal-flooded':'flooded-forest';
 if(/bosque|forestal/.test(n))return 'forest';
 if(/paramo/.test(n))return 'paramo';
 if(/pastizal/.test(n))return 'pasture';
 if(/arbustal|vegetacion arbustiva/.test(n))return 'shrub';
 if(/herbazal/.test(n))return 'grass';
 if(/agropecuario|cultivo/.test(n))return 'farm';
 if(/infraestructura|poblada|intervencion/.test(n))return 'buildings';
 if(kind==='marine'||/marina|oceano/.test(n))return 'waves';
 if(/agua|rio|lago/.test(n))return 'waves';
 return 'land';
}
function atlasMetricIcon(type){
 const shapes={
 forest:'<path d="M7 21v-4m10 4v-4M2 17l5-7 5 7H2zm10 0 5-7 5 7H12zM7 10V3m10 7V3M3 10l4-6 4 6m2 0 4-6 4 6"/>',
 grass:'<path d="M3 21h18M6 20c0-6-2-9-4-12m9 12C11 12 8 7 5 4m7 16c0-7 3-12 6-16m-1 16c0-5 2-8 5-11"/>',
 farm:'<path d="M3 21h18M3 16l7-6m-7 11 13-11m-6 11 11-9M14 9V3m0 4c-3 0-4-2-4-4 3 0 4 1 4 4zm0 0c3 0 4-2 4-4-3 0-4 1-4 4z"/>',
 rock:'<path d="M2 20l4-9 5-3 5 4 4 1 2 7H2zm4-9 5 5 5-4m-5 4v4"/>',
 ice:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m10 14-1-4 4-1M4 14l4 1-1 4m10-14-1 4 4 1"/>',
 drop:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13zM8 15a4 4 0 0 0 4 4"/>',
 waves:'<path d="M2 7c3-4 5 4 10 0s7 4 10 0M2 12c3-4 5 4 10 0s7 4 10 0M2 17c3-4 5 4 10 0s7 4 10 0"/>',
 mangrove:'<path d="M12 16V9M7 9a3 3 0 0 1 1-6 4 4 0 0 1 7 0 3 3 0 0 1 2 6H7zm5 5-5 4m5-4 5 4M2 21c3-3 5 3 10 0s7 3 10 0"/>',
 'flooded-forest':'<path d="M6 15V9m0 2-3-3m3 3 3-3M18 15V7m0 4-4-3m4 3 3-3M2 8a4 4 0 0 1 8 0M13 7a5 5 0 0 1 10 0M2 17q3-2 6 0t6 0 8 0M2 21q3-2 6 0t6 0 8 0"/>',
 'seasonal-flooded':'<path d="M6 17V8m0 3-3-3m3 3 3-3M17 17V6m0 5-4-4m4 4 4-4M2 8a4 4 0 0 1 8 0M12 6a5 5 0 0 1 10 0M2 19h7m2 0h4m2 0h5M3 22q3-2 6 0t6 0 6 0"/>',
 'flooded-palms':'<path d="M8 17V7m0 0C4 3 1 5 1 8m7-1C5 2 9 1 12 3M8 7c3-5 7-4 8-1m-8 1c4-1 6 1 7 4M19 17V9m0 0c-3-4-6-3-7 0m7 0c2-4 5-3 5 0M2 19q3-2 6 0t6 0 8 0M2 22q3-2 6 0t6 0 8 0"/>',
 'flooded-choco':'<path d="M6 16V10m12 6V9M2 10c0-3 2-5 5-5s5 2 5 5H2zm11-1c-1-3 1-6 4-6s6 2 6 6H13zM6 12l-2 3m14-3 3 3M2 18q3-3 6 0t6 0 8 0M2 22q3-3 6 0t6 0 8 0"/>',
 paramo:'<path d="M1 14l7-11 5 7 4-5 6 9M6 6l2 2 2-2M2 22h20M5 21c0-4-2-6-4-7m4 7c1-4 3-6 5-7m5 7c0-4-2-6-4-7m4 7c1-4 3-6 5-7"/>',
 pasture:'<path d="M2 20h20M3 16c3-4 7-4 10 0s6 4 9 0M5 20v-6m5 6v-5m8 5v-6M2 8h20M4 6v4m16-4v4"/>',
 shrub:'<path d="M2 21h20M12 21v-8m0 5-5-4m5 2 5-5M3 14a4 4 0 0 1 0-8 5 5 0 0 1 9-1 5 5 0 0 1 8 2 4 4 0 0 1 0 8H3z"/>',
 buildings:'<path d="M3 21V8h8v13M11 21V3h10v18M1 21h22M6 12h2m-2 4h2m6-9h4m-4 4h4m-4 4h4"/>',
 coral:'<path d="M12 22V5m0 10-6-4V6m0 5-3-2m9 8 6-5V6m0 6 3-3M12 9l4-4V2M7 22h10"/>',
 island:'<path d="M2 18c4-2 7-2 10 0s7 2 10 0M4 14c2-4 5-5 8-5s6 1 8 5H4zM12 9V3m0 0c-3-2-5 0-6 2m6-2c3-2 5 0 6 2"/>',
 unknown:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1.5-1 2m0 3h.01"/>',
 land:'<path d="M2 20h20L16 8l-4 5-4-9-6 16zM6 8l2 2 2-2"/>'
 };
 return '<span class="atlas-metric-icon atlas-icon-'+type+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+(shapes[type]||shapes.land)+'</svg></span>';
}

const atlasCoverDefinitions = {
 'Bosque nativo':'Terreno con árboles de especies propias de la zona que forman un bosque natural.',
 'Cuerpo de agua natural':'Superficie ocupada por agua en ríos, lagos o lagunas de origen natural.',
 'Glaciar':'Masa de hielo acumulado que persiste en la alta montaña.',
 'Infraestructura':'Suelo ocupado por obras como vías, instalaciones o construcciones.',
 'Mosaico agropecuario':'Terreno donde se entremezclan cultivos, pastos y otros usos agrícolas o ganaderos.',
 'Otras coberturas':'La ficha agrupa aquí superficies sin detallar cada cobertura.',
 'Pastizal':'Superficie dominada por pastos, habitualmente destinados al ganado.',
 'Plantación forestal':'Terreno con árboles plantados y manejados como cultivo forestal.',
 'Páramo':'Cobertura de alta montaña con vegetación adaptada al frío, como pajonales y arbustos.',
 'Sin información':'La ficha carece de información para identificar esta cobertura.',
 'Vegetación arbustiva y herbácea':'Terreno donde predominan arbustos o plantas de tallo blando.',
 'Área poblada':'Terreno ocupado por asentamientos humanos.',
 'Área sin cobertura vegetal':'Superficie con suelo, roca o arena expuestos.'
};
const atlasWaterDefinitions = {
 'Muy alta':'Es la máxima prioridad para proteger el agua. Un ejemplo son los páramos donde nacen ríos.',
 'Alta':'Es el segundo nivel de prioridad. Incluso una zona pequeña puede ser importante para el abastecimiento de agua.',
 'Moderada':'Es el menor de los tres niveles de prioridad. La zona aún puede contribuir a conservar las fuentes de agua.',
 'Sin información':'El Atlas no asigna un nivel a esta superficie. La falta de datos no significa que falte agua.'
};
const atlasOtherEcosystems = {
 'Agua':'Superficie de agua registrada por el Atlas.',
 'Intervención':'Superficie que el Atlas identifica como transformada por actividades humanas.',
 'Otras áreas':'Superficies agrupadas bajo una categoría general.',
 'Otros ecosistemas':'La ficha reúne aquí ecosistemas sin identificarlos por separado.',
 'Sin información':'La ficha carece de información para asignar un tipo.'
};
function atlasEcosystemExplanation(row){
 const general=atlasOtherEcosystems[row.label];
 if(general)return general+' Esta fila no identifica un tipo concreto de la clasificación nacional.';
 const name=row.label.toLowerCase();
 let type='herbácea';
 let description='Predominan hierbas y otras plantas de tallo blando.';
 if(name.startsWith('bosque')||name.startsWith('manglar')){
  type='boscosa';
  description=name.startsWith('manglar')?'Bosque costero adaptado al agua salobre y a las mareas.':'La vegetación forma un bosque.';
 }else if(name.startsWith('arbustal')){
  type='arbustiva';
  description='Predominan arbustos bajos o medianos.';
 }
 if(name.includes('siempreverde'))description+=' La vegetación conserva follaje durante todo el año.';
 if(name.includes('semideciduo'))description+=' Parte de los árboles pierde las hojas durante la estación seca.';
 else if(name.includes('deciduo'))description+=' Muchos árboles pierden las hojas durante la estación seca.';
 if(name.includes('inundable'))description+=' El terreno puede cubrirse de agua durante las crecidas.';
 if(name.includes('inundado'))description+=' El agua cubre el suelo durante períodos prolongados.';
 if(name.includes('palmas'))description+=' Las palmas destacan entre los árboles.';
 if(name.includes('llanura aluvial'))description+=' Crece en terrenos llanos formados por sedimentos de los ríos.';
 if(name.includes('piemontano'))description+=' Se encuentra al pie de las montañas.';
 if(name.includes('montano')&&!name.includes('piemontano'))description+=' Se desarrolla en las laderas de montaña.';
 if(name.includes('tierras bajas'))description+=' Se desarrolla a baja altitud.';
 if(name.includes('subnival'))description+=' Crece a gran altitud, cerca del límite de las nieves.';
 if(name.includes('frailejones'))description+=' Los frailejones forman rosetas de hojas en la parte alta del tallo.';
 return 'Formación '+type+'. '+description;
}

const atlasHotspotsByArea = {
 "HB01012": [
  "Andes Tropicales"
 ],
 "HB01075": [
  "Andes Tropicales"
 ],
 "HB01013": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01052": [],
 "HB01059": [
  "Andes Tropicales"
 ],
 "HB01001": [
  "Andes Tropicales"
 ],
 "HB01078": [
  "Andes Tropicales",
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01069": [
  "Andes Tropicales"
 ],
 "HB01050": [],
 "HB01015": [
  "Andes Tropicales"
 ],
 "HB01073": [
  "Andes Tropicales",
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01045": [
  "Andes Tropicales"
 ],
 "HB01023": [
  "Andes Tropicales"
 ],
 "HB01017": [
  "Andes Tropicales"
 ],
 "HB01049": [
  "Andes Tropicales"
 ],
 "HB01058": [
  "Andes Tropicales"
 ],
 "HB01018": [
  "Andes Tropicales",
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01002": [
  "Andes Tropicales"
 ],
 "HB01067": [
  "Andes Tropicales"
 ],
 "HB01024": [],
 "HB01014": [
  "Andes Tropicales"
 ],
 "HB01031": [
  "Andes Tropicales"
 ],
 "HB01033": [
  "Andes Tropicales"
 ],
 "HB01043": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01048": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01035": [
  "Andes Tropicales"
 ],
 "HB01034": [
  "Andes Tropicales"
 ],
 "HB01040": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01060": [
  "Andes Tropicales"
 ],
 "HB01029": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01042": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01028": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01054": [
  "Andes Tropicales"
 ],
 "HB01030": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01010": [],
 "HB01004": [
  "Andes Tropicales"
 ],
 "HB01019": [
  "Andes Tropicales"
 ],
 "HB01044": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01005": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01077": [
  "Andes Tropicales"
 ],
 "HB01079": [
  "Andes Tropicales"
 ],
 "HB01020": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01016": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01021": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01036": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01027": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01037": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01025": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01057": [
  "Andes Tropicales"
 ],
 "HB01074": [
  "Andes Tropicales"
 ],
 "HB01062": [
  "Andes Tropicales"
 ],
 "HB01072": [
  "Andes Tropicales"
 ],
 "HB01064": [
  "Andes Tropicales"
 ],
 "HB01065": [
  "Andes Tropicales"
 ],
 "HB01038": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01032": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01026": [
  "Andes Tropicales"
 ],
 "HB01076": [
  "Andes Tropicales"
 ],
 "HB01046": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01006": [
  "Andes Tropicales"
 ],
 "HB01066": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01022": [
  "Andes Tropicales"
 ],
 "HB01039": [
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01047": [
  "Andes Tropicales"
 ],
 "HB01080": [
  "Andes Tropicales"
 ],
 "HB01055": [
  "Andes Tropicales"
 ],
 "HB01070": [
  "Andes Tropicales"
 ],
 "HB01053": [
  "Andes Tropicales",
  "Tumbes-Chocó-Magdalena"
 ],
 "HB01007": [
  "Andes Tropicales"
 ],
 "HB01051": [
  "Andes Tropicales"
 ],
 "HB01008": [
  "Andes Tropicales"
 ],
 "HB01063": [
  "Andes Tropicales"
 ],
 "HB01056": [
  "Andes Tropicales"
 ],
 "HB01071": [
  "Andes Tropicales"
 ],
 "HB01810": [
  "Andes Tropicales"
 ],
 "HB01061": [
  "Andes Tropicales"
 ],
 "HB01041": [
  "Andes Tropicales"
 ],
 "HB01009": []
};

const atlasHotspotDefinitions={
 'Andes Tropicales':'En Ecuador, esta región de montaña reúne bosques nublados y páramos. Al subir por sus laderas cambian la temperatura, la vegetación y las especies que viven allí.',
 'Tumbes-Chocó-Magdalena':'En el occidente del Ecuador, esta región abarca desde los bosques húmedos del Chocó hasta los bosques secos del suroeste. Muchas de sus especies viven únicamente en esta región.'
};
function atlasHotspotMarkup(id){
 const names=atlasHotspotsByArea[id];
 if(!names||!names.length)return '';
 const result='<p>Hotspot presente en la ficha:</p>'+names.map(name=>
  '<details><summary style="cursor:pointer">'+esc(name)+'</summary><p>'+esc(atlasHotspotDefinitions[name])+'</p></details>'
 ).join('');
 return '<section class="atlas-data-section atlas-hotspot"><h4>Hotspots de biodiversidad</h4>'+result+'<details><summary>Fuente del cruce</summary><p><a href="https://www.arcgis.com/home/item.html?id=a94f8dc0cf574b8dae2df04276e1f196">CEPF y Conservation International, versión 2016.1</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></details></section>';
}
const atlasEcotonesByArea={
 "HB01002":"Posible ecotono altitudinal entre páramo y ambiente nival/glaciar; la ficha registra ambos, sin precisar el límite.",
 "HB01018":"Transición entre el bosque húmedo tropical del Chocó biogeográfico y los páramos andinos.",
 "HB01007":"Transición altitudinal desde los Andes volcánicos y nevados hacia bosques montanos y selva amazónica.",
 "HB01008":"Contacto entre la llanura amazónica, los bosques montanos y las laderas del volcán Sumaco.",
 "HB01019":"Gradiente de páramos y cumbres volcánicas hacia bosques montanos y nublados.",
 "HB01049":"Transición entre páramos, bosques de neblina y selvas piemontanas amazónicas.",
 "HB01061":"Transición ecológica entre páramos, bosques húmedos montanos y ambientes amazónicos.",
 "HB01051":"Transición entre páramo, bosque nublado y bosque piemontano amazónico.",
 "HB01028":"Estuario del río Chone: mezcla de agua dulce y marina entre manglares, canales e islas.",
 "HB01025":"Estuarios de los ríos Muisne, Cojimíes y Bunche, donde manglares se desarrollan junto a las desembocaduras.",
 "HB01037":"Transición fluvial-marina del río Esmeraldas, descrita en sus canales e islas sedimentarias.",
 "HB01027":"Estuario del golfo de Guayaquil: encuentro de aguas fluviales y marinas en manglares y planicies lodosas.",
 "HB01016":"Estuarios y canales de manglar del extremo noroccidental, en la transición entre ríos y litoral.",
 "HB01021":"Mosaico de canales de marea, manglares, bosque seco y humedales interiores.",
 "HB01066":"Franja de contacto entre ecosistemas terrestres, costeros y marinos."
};
function atlasEcotoneMarkup(id){
 const detail=atlasEcotonesByArea[id];
 if(!detail)return '';
 return '<section class="atlas-data-section atlas-ecotone"><h4>Ecotono descrito en la ficha</h4><p>'+esc(detail)+'</p><p class="atlas-scope">La ficha describe el encuentro de ambientes; no delimita la extensión exacta de la franja.</p></section>';
}
function atlasServiceEvidence(sources,pattern,positiveOnly=false){
 for(const source of sources){
  const text=Array.isArray(source)?source.join('. '):String(source||'');
  const sentences=text.split(/(?<=[.!?])\s+/).map(part=>part.trim()).filter(Boolean);
  for(const sentence of sentences){
   if(positiveOnly&&/(presi[oó]n|amenaz|sobrepastoreo|incendio|tala|caza|turismo masivo|zona fr[aá]gil|prohibid)/i.test(sentence))continue;
   const clauses=sentence.split(/,\s*mientras que\s*|;\s*/i).map(part=>part.trim()).filter(Boolean);
   const match=clauses.find(part=>pattern.test(part));
   if(match)return match.charAt(0).toUpperCase()+match.slice(1);
  }
 }
 return '';
}
function atlasEcosystemServicesMarkup(id){
 const profile=ATLAS_PROFILES[id];
 if(!profile)return '';
 const visit=window.ATLAS_VISITS?.[String(profile.page)]||{};
 const general=[profile.description];
 const cultural=[visit.attractions,visit.activities,visit.cultural,visit.education,profile.description];
 const carbonTotal=(visit.carbon||[]).find(item=>/carbono total/i.test(item.label||''));
 const regulation=window.BioSIGRegulation?.card(id,{carbon:carbonTotal});
 const items=[
  ['De provisión o abastecimiento',atlasServiceEvidence([...general,visit.cultural,visit.education,visit.attractions,visit.activities],/abastec|consum|riego|pesquer|pesca artesanal|recolec|cosech|alimento|agua dulce|recursos h[ií]dricos/i)],
  ['De regulación',regulation],
  ['Culturales',atlasServiceEvidence(cultural,/cultural|ancestral|tradici|arqueol|hist[oó]ric|patrimonio|recreaci|ecotur|turismo|sender|paisaje|educaci|interpretaci|observaci|mirador|visitantes|identidad|espiritual/i,true)],
  ['De soporte o apoyo',atlasServiceEvidence(general,/h[aá]bitat|refugio|especies|endem|diversidad|biodiversidad|crianza|anid|migr|reprodu|corredor|conectividad|flora|fauna|aves|humedal/i)]
 ].filter(([,evidence])=>evidence);
 const rows=items.map(([label,evidence])=>evidence===regulation
  ?'<li class="reg-service">'+regulation.outerHTML+'</li>'
  :'<li><strong>'+label+':</strong> '+esc(evidence)+'</li>').join('');
 const definitions='<details class="atlas-service-key"><summary>Qué incluye cada tipo</summary><ul><li><strong>Provisión o abastecimiento:</strong> agua, alimentos, fibras, madera, plantas medicinales y otras materias primas.</li><li><strong>Regulación:</strong> procesos naturales que mantienen el equilibrio del entorno y reducen riesgos. Incluyen la regulación del clima y del agua, el almacenamiento de carbono, la purificación del aire y del agua, la polinización y el control de plagas, inundaciones y erosión.</li><li><strong>Culturales:</strong> recreación, ecoturismo, paisaje, educación, identidad y prácticas espirituales.</li><li><strong>Soporte o apoyo:</strong> formación de suelos, ciclo de nutrientes, producción primaria, hábitats y diversidad genética.</li></ul></details>';
 return '<section class="atlas-data-section atlas-ecosystem-services"><h4>Servicios ecosistémicos identificados</h4><p class="atlas-scope">Los servicios ecosistémicos son beneficios que la naturaleza aporta a las personas. Cada ejemplo se relaciona con los ambientes de esta área.</p><ul class="atlas-service-list">'+(rows||'<li>La ficha no aporta una evidencia específica para clasificar servicios.</li>')+'</ul>'+definitions+'</section>';
}
function atlasMetricMarkup(title,rows,kind){
 if(!rows||!rows.length)return '';
 const maximum=Math.max(...rows.map(r=>atlasMetricNumber(r.ha)),0);
 const explanation=kind==='water'?'<details class="atlas-water-explainer"><summary>¿Cómo se interpretan estos niveles?</summary>'
  +'<p>La prioridad de proteger el agua en cada zona depende de cuánta hay disponible, cuánta se necesita y qué riesgos afectan a las fuentes.</p>'
  +'<p>Las hectáreas (ha) indican la superficie de cada zona. Una barra más larga representa una mayor extensión de terreno.</p>'
  +'<a href="https://www.ambiente.gob.ec/wp-content/uploads/downloads/2021/04/MAAE-ANEXO-1-PRIORIZACION-DE-ZONAS-y-AREAS-DE-IMPORTANCIA-HIDRICA.pdf#page=14" target="_blank" rel="noopener">Metodología de priorización hídrica (PDF)</a></details>':'';
 return '<section class="atlas-data-section atlas-metric atlas-metric-'+kind+'"><h4>'+atlasMetricIcon(({coverage:'forest',water:'drop',ecosystems:'land',marine:'waves'})[kind]||'land')+'<span>'+title+'</span></h4>'+explanation+'<dl class="atlas-metric-list">'+rows.map(r=>{
  const width=maximum?Math.max(0,Math.min(100,atlasMetricNumber(r.ha)/maximum*100)):0;
  const label='<span class="atlas-metric-label">'+esc(r.label)+(r.code?'<small>'+esc(r.code)+'</small>':'')+'</span>';
  const definition=kind==='coverage'?atlasCoverDefinitions[r.label]:kind==='water'?atlasWaterDefinitions[r.label]:kind==='ecosystems'?atlasEcosystemExplanation(r):'';
  const term=definition?'<details><summary style="cursor:pointer">'+label+'</summary><p style="text-transform:none;font-weight:normal;letter-spacing:normal">'+esc(definition)+'</p></details>':label;
  return '<div><dt>'+atlasMetricIcon(atlasMetricIconType(r.label,kind))+term+'</dt><dd>'+esc(r.ha)+' <span>ha</span></dd><span class="atlas-metric-track" aria-hidden="true"><span style="width:'+width.toFixed(2)+'%"></span></span></div>';
 }).join('')+'</dl>'+'</section>';
}
function atlasTerritoryMarkup(m,id){
 const additions=atlasEcosystemServicesMarkup(id)+atlasEcotoneMarkup(id)+atlasHotspotMarkup(id);
 if(!m)return additions;
 return '<section class="atlas-territory-section"><div class="atlas-section-heading"><span class="atlas-section-mark" aria-hidden="true">02</span><div><h4>El territorio en cifras</h4><p>Ambientes, coberturas y agua</p></div></div><div class="atlas-territory">'+atlasMetricMarkup('Cobertura de la tierra',m.coverage,'coverage')+atlasMetricMarkup('Zonas de importancia hídrica',m.water,'water')+atlasMetricMarkup('Ecosistemas',m.ecosystems,'ecosystems')+atlasMetricMarkup('Sistemas submareales',m.marine,'marine')+'</div><p class="atlas-scope atlas-bar-legend">Las barras comparan las categorías mostradas con la mayor de cada apartado; no expresan porcentajes del área total.</p><p class="atlas-scope">Selección de categorías y superficies publicadas en las tablas del Atlas. No es una medición nueva ni un desglose exhaustivo; pueden existir otras categorías y diferencias de escala o superficie.</p>'+additions+'</section>';
}
function atlasNotesMarkup(record){
 const {p,g,c,m}=record;
 const notes=[p.warning,g?.note,g?.categoryNote,c?.note,m?.note].filter(Boolean);
 return notes.length?'<aside class="atlas-warning"><strong>Notas de la fuente y verificación</strong>'+notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</aside>':'';
}
function atlasProfileMarkup(a,options={}){
 const r=atlasRecord(a);
 if(!r)return '<section class="atlas-card" aria-label="Información del Atlas"><h4>Información del Atlas SNAP</h4><p>Ficha pendiente de vincular a su página de origen.</p>'+atlasHotspotMarkup(a.id)+'</section>';
 if(options.expanded)return atlasDossierMarkup(a,r);
 return '<section class="atlas-card atlas-rich-profile atlas-compact-profile'+(!window.AREA_PHOTOS?.[a.id]?' atlas-original-layout':'')+'" aria-label="Descripción de '+esc(a.name)+' según el Atlas">'
 +atlasHeroMarkup(a,r)+atlasHeadingMarkup(a,r)
 +'<div class="atlas-profile-actions"><a class="atlas-expand-button" id="open-area-profile" href="index.html?area='+esc(a.id)+'&amp;view=ficha'+(typeof compareIds!=='undefined'&&compareIds.length?'&amp;compare='+encodeURIComponent(compareIds.join(',')):'')+'" target="_top">Ampliar ficha <span aria-hidden="true">↗</span></a><button type="button" class="atlas-compare-button" data-compare="'+esc(a.id)+'">+ Comparar</button></div>'
 +'<div class="atlas-profile-body">'+atlasGeneralMarkup(r.g)
 +'<section class="atlas-introduction"><h4>¿Qué protege esta área?</h4><p class="atlas-description">'+esc(r.p.description)+'</p></section>'
 +atlasNotesMarkup(r)+atlasLegalMarkup(a)+atlasSourceMarkup(r.p)
 +'<p class="atlas-scope">La ficha del Atlas y la capa IDE Ambiente pueden usar delimitaciones o fechas distintas.</p></div></section>';
}

function atlasAlbumMarkup(a,r){
 const items=[];
 const local=window.AREA_PHOTOS?.[a.id];
 if(local?.src)items.push({...local,label:'Paisaje del área'});
 if(r.images?.hero?.src)items.push({...r.images.hero,label:'Fotografía de la ficha del Atlas'});
 // La galería usa las fotografías de paisaje y atractivos de la misma ficha de origen.
 for(const [index,item] of (window.ATLAS_VISIT_IMAGES?.[r.p.page]?.attractions||[]).entries())if(item.src)items.push({...item,label:'Atractivos del área · Fotografía '+(index+1)});
 const seen=new Set(),photos=items.filter(p=>p.status!=='withheld'&&!seen.has(p.src)&&seen.add(p.src));
 if(!photos.length)return '';
 return '<section class="atlas-album" aria-label="Álbum fotográfico de '+esc(atlasDisplayName(a))+'"><div class="atlas-section-heading"><span class="atlas-section-mark" aria-hidden="true">03</span><div><h4>Álbum fotográfico</h4><p>Paisajes y atractivos del área protegida</p></div></div><div class="atlas-album-grid">'+photos.map(p=>{
  const label=p.label||p.alt||atlasDisplayName(a);
  const source=p.source||ATLAS_PUBLICATION;
  const credit=p.author||p.credit||('Atlas SNAP 2026 · p. '+Number(p.sourcePage||r.p.page));
  const attribution='<a href="'+esc(source)+'" target="_blank" rel="noopener">'+esc(credit)+'</a>'+(p.license?' · '+(p.licenseUrl?'<a href="'+esc(p.licenseUrl)+'" target="_blank" rel="noopener">'+esc(p.license)+'</a>':esc(p.license)):'');
  return '<figure class="atlas-album-photo'+(p.reference?' atlas-album-species':'')+'"><a class="atlas-album-image-link" href="'+esc(p.src)+'" target="_blank" rel="noopener" aria-label="Ampliar fotografía: '+esc(label)+'"><img class="atlas-album-image" src="'+esc(p.src)+'" alt="'+esc(p.alt||p.caption||label)+'" loading="lazy" decoding="async"><span class="atlas-image-fallback" hidden>Imagen no disponible</span><span class="atlas-album-expand" aria-hidden="true">↗</span></a><figcaption><strong>'+esc(label)+'</strong>'+(p.scientific?'<i>'+esc(p.scientific)+'</i>':'')+'<small>'+attribution+'</small>'+(p.sourceNote?'<small>'+esc(p.sourceNote)+'</small>':'')+'</figcaption></figure>';
 }).join('')+'</div><p class="atlas-scope">Cada imagen conserva su procedencia. Los créditos identifican la publicación o el autor y la licencia cuando constan en la fuente.</p></section>';
}

function atlasDossierMarkup(a,r){
 const cartography=typeof atlasCartographyMarkup==='function'?atlasCartographyMarkup(a):'<section class="atlas-dossier-map"><h4>Mapa del área protegida</h4><p>La delimitación está disponible en el visor principal.</p></section>';
 return '<section class="atlas-card atlas-rich-profile atlas-expanded-profile atlas-dossier" aria-label="Ficha territorial de '+esc(atlasDisplayName(a))+'">'
 +'<header class="atlas-dossier-heading"><div class="atlas-dossier-brand"><strong>BioSIG</strong><span>Fichas del territorio</span></div><div class="atlas-heading"><span class="atlas-eyebrow">'+esc(r.g?.category||a.category)+'</span><h3>'+esc(atlasDisplayName(a))+'</h3><p class="atlas-environment">'+esc(a.environment)+'</p></div><p class="atlas-dossier-lead">Conoce el territorio, la vida y el agua que protege.</p></header>'
 +'<div class="atlas-dossier-top"><div class="atlas-dossier-summary">'+atlasHeroMarkup(a,r)+atlasGeneralMarkup(r.g)+'<section class="atlas-introduction"><h4>¿Qué protege esta área?</h4><p class="atlas-description">'+esc(r.p.description)+'</p></section></div>'+cartography+'</div>'
 +'<div class="atlas-dossier-body">'+atlasBiologyMarkup(r.c,r.images)+atlasTerritoryMarkup(r.m,a.id)+atlasAlbumMarkup(a,r)+(typeof atlasVisitMarkup==='function'?atlasVisitMarkup(a,r.p.page,{attractionPhotos:false}):'')+'</div>'
 +'<footer class="atlas-dossier-footer">'+atlasNotesMarkup(r)+atlasLegalMarkup(a)+atlasSourceMarkup(r.p)+'<p class="atlas-scope">Diseño y organización didáctica: BioSIG. Los datos y fotografías conservan sus fuentes. La ficha del Atlas y la capa IDE Ambiente pueden usar delimitaciones o fechas distintas.</p></footer></section>';
}
function atlasLegalMarkup(a){
 const ha=a.hectares!=null&&Number.isFinite(Number(a.hectares))?Number(a.hectares).toLocaleString('es-EC',{minimumFractionDigits:2,maximumFractionDigits:2})+' ha':'Atributo sin dato';
 const fields=[['Categoría IDE',a.category],['Subsistema IDE',a.subsystem],['Ambiente general',a.environment],['Superficie de la capa IDE',ha],['Referencia de creación',a.designation],['Última modificación registrada',a.modification],['Estado del límite (no estado ecológico)',a.boundaryStatus]];
 return '<details class="atlas-legal"><summary>Datos cartográficos y referencia legal</summary><dl>'+fields.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'Sin dato en la capa')+'</dd></div>').join('')+'</dl><p class="atlas-credit">Fuente: <a href="'+esc(AREA_SOURCE.url)+'" target="_blank" rel="noopener">IDE Ambiente · capa SNAP</a>. Los atributos pueden diferir del Atlas.</p></details>';
}
function atlasCompareCard(a){
 const r=atlasRecord(a);
 if(!r)return '<article class="atlas-comparison-card"><h3>'+esc(a.name)+'</h3><p>Ficha del Atlas pendiente de vincular.</p></article>';
 return '<article class="atlas-comparison-card"><button type="button" class="btn secondary small compare-remove" data-remove-compare="'+esc(a.id)+'">Quitar '+esc(atlasDisplayName(a))+' de la comparación</button>'+atlasHeroMarkup(a,r,true)+atlasHeadingMarkup(a,r)+'<div class="atlas-compare-body">'
 +atlasGeneralMarkup(r.g)+'<section class="atlas-introduction"><h4>¿Qué protege esta área?</h4><p class="atlas-description">'+esc(r.p.description)+'</p></section>'
 +atlasBiologyMarkup(r.c,r.images)+atlasTerritoryMarkup(r.m,a.id)+atlasNotesMarkup(r)+atlasLegalMarkup(a)+atlasSourceMarkup(r.p)+'</div></article>';
}
function wireAtlasImages(root){
 root.querySelectorAll('.atlas-hero-image,.atlas-species-image,.atlas-album-image,.atlas-visit-image').forEach(img=>{
  const missing=()=>{img.hidden=true;const fallback=img.parentElement.querySelector('.atlas-image-fallback');if(fallback)fallback.hidden=false;};
  img.addEventListener('error',missing,{once:true});
  if(img.complete&&!img.naturalWidth)missing();
 });
}
function atlasProfileURL(href,id,expanded){
 const url=new URL(href);
 if(id)url.searchParams.set('area',id);
 if(expanded)url.searchParams.set('view','ficha');else url.searchParams.delete('view');
 return url.href;
}
function syncAtlasProfileURL(id,expanded){
 if(window.parent!==window)return;
 const url=atlasProfileURL(window.location.href,id,expanded);
 if(url!==window.location.href)window.history.replaceState(window.history.state,'',url);
}
function openAtlasProfile(id){
 const area=AREA_INDEX.get(id)?.properties;if(!area)return;
 let dialog=document.getElementById('atlas-dialog');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='atlas-dialog';dialog.className='atlas-dialog';dialog.setAttribute('aria-labelledby','atlas-dialog-title');
  dialog.innerHTML='<div class="atlas-dialog-toolbar"><h2 id="atlas-dialog-title">Ficha del área protegida</h2><button type="button" class="atlas-dialog-close" aria-label="Cerrar ficha ampliada">Cerrar <span aria-hidden="true">×</span></button></div><div class="atlas-dialog-content"></div>';
  document.body.appendChild(dialog);
  const close=()=>dialog.close();
  dialog.querySelector('.atlas-dialog-close').addEventListener('click',close);
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();});
  dialog.addEventListener('close',()=>{if(typeof disposeAtlasProfileMap==='function')disposeAtlasProfileMap();document.documentElement.classList.remove('atlas-dialog-open');syncAtlasProfileURL(null,false);});
 }
 if(typeof disposeAtlasProfileMap==='function')disposeAtlasProfileMap();
 dialog.querySelector('#atlas-dialog-title').textContent='Ficha · '+atlasDisplayName(area);
 dialog.querySelector('.atlas-dialog-content').innerHTML=atlasProfileMarkup(area,{expanded:true});
 if(!dialog.open)dialog.showModal();
 syncAtlasProfileURL(id,true);
 document.documentElement.classList.add('atlas-dialog-open');
 dialog.scrollTop=0;wireAtlasImages(dialog);
 if(typeof mountAtlasProfileMap==='function')mountAtlasProfileMap(dialog,id);
}
function info(id){
 const f=AREA_INDEX.get(id);if(!f)return;
 const a=f.properties;selectedArea=id;$('#area-select').value=id;
 if(typeof syncStudyState==='function')syncStudyState();
 protectedLayers.forEach((l,k)=>l.setStyle({weight:k===id?3:1.5,color:k===id?'#ecb24b':areaColor(l.feature.properties),fillOpacity:k===id?.38:.2}));
 const selected=protectedLayers.get(id);if(selected)selected.bringToFront();
 const panel=$('#area-info');
 panel.innerHTML=atlasProfileMarkup(a)+'<div class="atlas-map-actions"><button class="btn secondary small" id="zoom-area">Acercar al área en el mapa</button><details class="atlas-satellite"><summary>Observar el entorno desde el satélite</summary><figure class="area-photo satellite-photo"><img src="'+satelliteURL(a)+'" alt="Vista satelital real del ámbito de '+esc(atlasDisplayName(a))+' y su entorno" referrerpolicy="no-referrer" loading="lazy"><figcaption>Vista satelital del área y su entorno · No es una captura en tiempo real.<br>Fuente: <a href="https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer" target="_blank" rel="noopener">Esri, Vantor, Earthstar Geographics y GIS User Community</a>.</figcaption><p class="image-error" hidden>No fue posible cargar la vista satelital. Revisa tu conexión o consulta la fuente enlazada.</p></figure></details><a class="atlas-map-source-link" href="'+AREA_SOURCE.url+'" target="_blank" rel="noopener">Consultar geoportal oficial (código '+esc(id)+') ↗</a></div>';
 panel.scrollTop=0;wireAtlasImages(panel);
 const image=panel.querySelector('.satellite-photo img');
 if(image)image.addEventListener('error',()=>{image.hidden=true;panel.querySelector('.image-error').hidden=false;},{once:true});
 const expand=panel.querySelector('#open-area-profile');if(expand&&window.parent===window)expand.onclick=event=>{event.preventDefault();openAtlasProfile(id);};
 $('#zoom-area').onclick=()=>{if(map&&selected)map.fitBounds(selected.getBounds(),{padding:[35,35],maxZoom:13});};
}
function initMap(){visibleAreas=[...PROTECTED_AREAS.features];protectedLayers=new Map();currentBase=null;const resetBounds=[[-5.2,-81.5],[1.7,-75.1]];let polygonGroup=null,basemapOutline=null;
const select=id=>{info(id);const l=protectedLayers.get(id);if(map&&l)map.fitBounds(l.getBounds(),{padding:[35,35],maxZoom:12});};
const filter=()=>{const needle=$('#area-search').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),cat=$('#category-filter').value,sub=$('#subsystem-filter').value;visibleAreas=PROTECTED_AREAS.features.filter(f=>(!cat||f.properties.category===cat)&&(!sub||f.properties.subsystem===sub)&&(f.properties.name+' '+f.properties.id+' '+atlasDisplayName(f.properties)).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(needle));if(polygonGroup){polygonGroup.clearLayers();visibleAreas.forEach(f=>polygonGroup.addLayer(protectedLayers.get(f.properties.id)));}$('#area-select').innerHTML=areaOptions(visibleAreas);$('#area-count').textContent=`(${visibleAreas.length})`;$('#no-areas').hidden=visibleAreas.length>0;$('#export-polygons').disabled=!visibleAreas.length;if(!visibleAreas.length){$('#area-info').innerHTML='<div class="card-body"><h3>Sin coincidencias</h3><p>Prueba otro nombre o selecciona todas las categorías y subsistemas.</p></div>';return;}if(!visibleAreas.some(f=>f.properties.id===selectedArea))selectedArea=visibleAreas[0].properties.id;info(selectedArea);};
if(window.L){map=L.map('map',{scrollWheelZoom:false,minZoom:5,maxZoom:17,maxBounds:[[-7,-84],[4,-73]],maxBoundsViscosity:.85}).fitBounds(resetBounds);basemapOutline=L.geoJSON(GEOGRAPHY,{style:{color:'#8aa393',weight:1,fillColor:'#d5e1c7',fillOpacity:.5},interactive:false}).addTo(map);polygonGroup=L.layerGroup().addTo(map);for(const feature of PROTECTED_AREAS.features){const a=feature.properties;const layer=L.geoJSON(feature,{style:{color:areaColor(a),weight:1.5,fillColor:areaColor(a),fillOpacity:.2}}).bindTooltip(esc(a.name),{sticky:true}).on('click',()=>{if(!window.BIOSIG_STUDY_ACTIVE?.())select(a.id);});layer.feature=feature;protectedLayers.set(a.id,layer);polygonGroup.addLayer(layer);}L.control.scale({imperial:false}).addTo(map);map.attributionControl.addAttribution('<a href="'+AREA_SOURCE.url+'">IDE Ambiente / SNAP</a> · Natural Earth');
const wind=window.BioSIGWind?.create({L,map,container:$('#wind-details'),onStatus:text=>{
 const status=$('#map-status');
 if(status&&$('#map-basemap')?.value==='wind')status.textContent=text;
}});
if(wind)map.on('unload',()=>wind.destroy());
const baseSelect=$('#map-basemap');
const vectors=BioSIGBasemaps.vectors(map);
function setBasemap(type){
 vectors.clear();
 baseSelect.value=type;
 wind?.deactivate();
 if(currentBase)map.removeLayer(currentBase);
 currentBase=null;
 const status=$('#map-status');
 if(type==='wind'){
  basemapOutline.setStyle({fillOpacity:.5});
  if(wind)wind.activate();
  else status.textContent='Información de viento no disponible. Puedes seguir consultando las áreas protegidas.';
  return;
 }
 if(BioSIGBasemaps.isVector(type)){
  const name=type==='positron'?'Positron':'Liberty';
  basemapOutline.setStyle({fillOpacity:.5});
  status.textContent='Cargando '+name+'…';
  vectors.show(type,()=>{
   basemapOutline.setStyle({fillOpacity:0});
   status.textContent='Fondo de '+name+'.';
  },()=>{
   setBasemap('osm');
   status.textContent='No se pudo cargar '+name+'. Se muestra OpenStreetMap.';
  });
  return;
 }
 if(type==='satellite'||type==='osm'||type==='opentopo'){
  const layer=type==='opentopo'?BioSIGBasemaps.topographic():L.tileLayer(type==='satellite'?'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}':'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   maxZoom:17,
   attribution:type==='satellite'?'Esri, Vantor, Earthstar Geographics, GIS User Community':'&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  });
  currentBase=layer;
  let loaded=false;
  layer.on('loading',()=>{loaded=false;});
  layer.on('tileload',()=>{loaded=true;});
  layer.on('load',()=>{
   if(!loaded&&currentBase===layer&&baseSelect.value===type){
    if(type==='opentopo'){
     setBasemap('osm');
     status.textContent='No se pudo cargar OpenTopoMap. Se muestra OpenStreetMap.';
    }else{
     setBasemap('vector');
     status.textContent='El fondo en línea no está disponible. Se recuperó la cartografía local.';
    }
   }
  });
  basemapOutline.setStyle({fillOpacity:0});
  layer.addTo(map).bringToBack();
 }else basemapOutline.setStyle({fillOpacity:.5});
 status.textContent=type==='vector'?'Cartografía local activa.':type==='osm'?'Fondo de OpenStreetMap.':type==='opentopo'?'Fondo de OpenTopoMap.':'Fondo satelital activo.';
}
baseSelect.addEventListener('change',()=>setBasemap(baseSelect.value));
setBasemap('opentopo');
window.addEventListener('pageshow',event=>{
 if(event.persisted&&baseSelect.value!=='opentopo')setBasemap('opentopo');
});
$('#study-layer').onchange=e=>e.target.checked?map.addLayer(polygonGroup):map.removeLayer(polygonGroup);$('#continental').onclick=()=>map.fitBounds(resetBounds);}else{$('#map').innerHTML='<p class="empty">No pudo cargarse el visor. Puedes consultar todas las fichas y descargar la capa.</p>';}
$('#area-select').onchange=e=>select(e.target.value);$('#area-search').oninput=filter;$('#category-filter').onchange=filter;$('#subsystem-filter').onchange=filter;$('#export-polygons').onclick=()=>download('biosig-areas-continental.geojson',JSON.stringify({type:'FeatureCollection',metadata:{...AREA_SOURCE,count:visibleAreas.length,sourceCoverageCount:AREA_SOURCE.count},features:visibleAreas},null,2),'application/geo+json');info(selectedArea);renderCompare();}

function compareProfile(a){const p=AREA_ECOLOGY[a.id];return p&&p.name===a.name?p:null;}
function atlasCompareProfile(a){return ATLAS_PROFILES[a.id]||null;}
function supplementalResearchMarkup(arr){
 const additional=arr.filter(compareProfile);
 if(!additional.length)return '';
 return '<details class="compare-extra-research"><summary>Ver investigaciones específicas adicionales ('+additional.length+' '+(additional.length===1?'área':'áreas')+')</summary>'
 +'<div class="compare-research-grid">'+additional.map(a=>{
  const p=compareProfile(a);
  const fields=[['Ecosistemas',p.ecosystem],['Flora documentada',p.flora],['Fauna documentada',p.fauna],['Antecedentes',p.past],['Evidencia reciente',p.recent],['Superficie jurídica contrastada',p.official]];
  return '<article><h4>'+esc(a.name)+'</h4><dl>'+fields.map(([label,val])=>'<dt>'+esc(label)+'</dt><dd>'+esc(val)+'</dd>').join('')+'</dl><p class="small-text">Fuentes: '+p.sources.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>').join(' · ')+'</p></article>';
 }).join('')+'</div><p class="small-text">Son estudios y publicaciones adicionales, de fechas y métodos diferentes. No reemplazan la información del Atlas ni permiten extrapolar censos.</p></details>';
}
function historyMarkup(arr){
 if(!arr.length)return '';
 const areas=arr.map(a=>{
 const records=(BIO_HISTORY[a.id]||[]).slice().sort((a,b)=>a.year-b.year);
 const content=records.length?'<ol class="history-timeline">'+records.map(r=>
  '<li class="history-item history-supported"><time datetime="'+esc(r.year)+'">'+esc(r.year)+'</time>'
  +'<span class="history-kind">'+esc(r.kind)+'</span>'
  +(r.dateBasis?'<span class="history-date-basis">'+esc(r.dateBasis)+'</span>':'')
  +'<p>'+esc(r.detail)+'</p>'
  +(r.scope?'<p class="history-scope"><strong>Ámbito:</strong> '+esc(r.scope)+'</p>':'')
  +'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.citation)+'</a></li>'
 ).join('')+'</ol>':'<p class="history-unavailable" role="status">Información no disponible.</p>';
 return '<section class="history-area"><h5>'+esc(a.name)+'</h5>'+content+'</section>';
 }).join('');
 const anyRecords=arr.some(a=>(BIO_HISTORY[a.id]||[]).length);
 return '<section class="history-panel" aria-labelledby="history-title"><div class="history-head"><h4 id="history-title">Antecedentes de flora y fauna · 2000–2025</h4>'
 +(anyRecords?'<p>Consulta los antecedentes encontrados para cada área. Cada registro indica el año de observación o publicación, su ámbito y la fuente original.</p>':'')
 +'</div><div class="history-areas">'+areas+'</div>'
 +(anyRecords?'<p class="history-limit">Un inventario o una publicación aislada no demuestra un aumento o una disminución de especies. Para comparar cambios se necesitan muestreos con territorio, indicadores y métodos comparables.</p>':'')+'</section>';
}
function renderCompare(){
 compareIds=compareIds.filter(id=>AREA_INDEX.has(id));
 const arr=compareIds.map(id=>AREA_INDEX.get(id).properties);
 const atlasCoverage=arr.filter(a=>atlasRecord(a)).length;
 const note='<p class="small-text comparison-note"><strong>Información principal:</strong> las fichas de las 78 áreas proceden del Atlas SNAP 2026. Los valores de conservación y las superficies reproducen datos de su edición; no representan censos, abundancias ni una serie temporal. Los estudios externos se conservan como complemento. Consulta las páginas originales para las categorías y apartados no transcritos.</p>';
 const history=arr.length?'<details class="compare-history"><summary>Ver antecedentes de flora y fauna · 2000–2025</summary>'+historyMarkup(arr)+'</details>':'';
 const subtitle=arr.length?'<p class="small-text atlas-coverage-message">Fichas del Atlas disponibles: <strong>'+atlasCoverage+' de '+arr.length+'</strong> áreas seleccionadas.'+(arr.length===1?' Agrega una segunda área para compararlas.':' Explora ambas fichas por sus apartados de conservación.')+'</p>':'';
 $('#comparison').innerHTML=arr.length
  ?subtitle+'<div class="atlas-compare-grid'+(arr.length===1?' atlas-single':'')+'" aria-label="Fichas comparativas del Atlas SNAP 2026">'+arr.map(atlasCompareCard).join('')+'</div>'+supplementalResearchMarkup(arr)+history+note
  :'<p class="empty">Selecciona un área desde su ficha y pulsa &quot;+ Comparar&quot;. Puedes contrastar dos de las 78 fichas del Atlas, con su flora, fauna, ecosistemas y superficies.</p>'+note;
 const comparison=$('#comparison');if(comparison.querySelectorAll)wireAtlasImages(comparison);
 if(typeof syncStudyState==='function')syncStudyState();
}
