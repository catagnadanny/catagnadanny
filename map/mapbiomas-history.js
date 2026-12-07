(function(){
 'use strict';
 // Vistas MapBiomas Ecuador Coleccion 4: 2000 y 2024.
 // Raster web generalizado (900 x 864 pixeles). NO calcular hectareas con estas vistas.
 const BOUNDS=[[-5.153275458880048,-82.000195428055],[1.469823467876361,-75.1043679810399]];
 const FILES={'2000':'assets/mapbiomas/coverage-2000.png','2024':'assets/mapbiomas/coverage-2024.png'};
 const ATTRIBUTION='<a href="https://ecuador.mapbiomas.org/iniciativas-y-productos/cobertura-y-uso-del-suelo/cobertura-30m/" target="_blank" rel="noopener">MapBiomas Ecuador</a> · CC BY 4.0';
 const COLORS=[
  ['#1f8d49','Bosque'],
  ['#7dc975','Bosque abierto'],
  ['#04381d','Manglar'],
  ['#026975','Bosque inundable'],
  ['#d6bc74','Vegetacion natural no forestal'],
  ['#ffefc3','Mosaico de usos'],
  ['#d4271e','Infraestructura urbana'],
  ['#9c0027','Mineria'],
  ['#2532e4','Agua'],
  ['#93dfe6','Glaciar'],
  ['#dfeb62','Vegetacion herbacea andina']
 ];
 function init(){
  if(typeof map==='undefined'||!map||!window.L)return;
  const anchor=document.querySelector('.toolbar.map-filters');
  if(!anchor||!anchor.parentElement||document.getElementById('mapbiomas-history'))return;
  const panel=document.createElement('section');
  panel.id='mapbiomas-history';
  panel.className='mapbiomas-history';
  panel.setAttribute('aria-labelledby','mb-title');
  panel.innerHTML=
   '<div class="mb-head"><div><span class="mb-kicker">MapBiomas Ecuador · Coleccion 4</span>'
   +'<h3 id="mb-title">Cómo cambió la cobertura del suelo: 2000 y 2024</h3>'
   +'<p>Activa mapas clasificados de ambos años para observar diferencias de cobertura. Los límites SNAP permanecen visibles por encima.</p></div></div>'
   +'<div class="mb-controls">'
   +'<label for="mb-mode">Visualización<select id="mb-mode"><option value="">Sin capa histórica</option><option value="2000">Año 2000</option><option value="2024">Año 2024</option><option value="compare">Comparar 2000 y 2024</option></select></label>'
   +'<label for="mb-opacity">Intensidad del mapa: <output id="mb-opacity-value" for="mb-opacity">75 %</output><input id="mb-opacity" type="range" min="25" max="100" value="75" step="5"></label>'
   +'<button type="button" class="btn secondary small" id="mb-switch" disabled>Alternar año</button></div>'
   +'<div class="mb-swipe" id="mb-swipe" hidden><label for="mb-split">Desliza la división entre los años</label>'
   +'<input type="range" id="mb-split" min="0" max="100" value="50" step="1" aria-label="Porcentaje visible de la imagen de 2024">'
   +'<div class="mb-swipe-hints"><span>2024 a la izquierda</span><output id="mb-split-value" for="mb-split">50 %</output><span>2000 a la derecha</span></div></div>'
   +'<p class="mb-live" role="status" aria-live="polite" id="mb-status">Selecciona un año para mostrar su cobertura en el mapa.</p>'
   +'<details class="mb-legend"><summary>Leyenda resumida de cobertura</summary><div class="mb-swatches">'
   +COLORS.map(c=>'<span><i style="background:'+c[0]+'"></i>'+c[1]+'</span>').join('')+'</div>'
   +'<p>Los colores corresponden a clases representativas. Para identificar cada código utiliza la leyenda oficial.</p></details>'
   +'<p class="mb-disclaimer"><strong>Importante:</strong> vistas nacionales reducidas para navegación (~850 m por pixel), derivadas de GeoTIFF MapBiomas de ~30 m. No sirven para calcular hectáreas, porcentajes de cambio ni censos de especies. Sectores marinos pueden carecer de clasificacion.</p>'
   +'<div class="mb-links"><a href="https://ecuador.mapbiomas.org/iniciativas-y-productos/cobertura-y-uso-del-suelo/cobertura-30m/" rel="noopener" target="_blank">Fuente MapBiomas Ecuador · CC BY 4.0</a>'
   +'<a href="assets/guides/guia-2B.md" download>Guía 2B</a><a href="assets/guides/guia-3A.md" download>Guía 3A</a></div>';
  anchor.insertAdjacentElement('afterend',panel);
  const pane2000=map.createPane('biosig-mb-2000');
  const pane2024=map.createPane('biosig-mb-2024');
  for(const [pane,z]of [[pane2000,'350'],[pane2024,'351']]){pane.style.zIndex=z;pane.style.pointerEvents='none';}
  const layers={
   '2000':L.imageOverlay(FILES['2000'],BOUNDS,{pane:'biosig-mb-2000',opacity:.75,interactive:false,className:'mb-raster-image',attribution:ATTRIBUTION,alt:'Mapa de cobertura y uso del suelo en el año 2000 según MapBiomas Ecuador'}),
   '2024':L.imageOverlay(FILES['2024'],BOUNDS,{pane:'biosig-mb-2024',opacity:.75,interactive:false,className:'mb-raster-image',attribution:ATTRIBUTION,alt:'Mapa de cobertura y uso del suelo en el año 2024 según MapBiomas Ecuador'})
  };
  const container=map.getContainer();
  const splitLine=document.createElement('div');
  splitLine.className='mb-map-divider';
  splitLine.setAttribute('aria-hidden','true');
  splitLine.hidden=true;
  container.appendChild(splitLine);
  const mode=document.getElementById('mb-mode');
  const opacity=document.getElementById('mb-opacity');
  const opacityValue=document.getElementById('mb-opacity-value');
  const split=document.getElementById('mb-split');
  const splitValue=document.getElementById('mb-split-value');
  const swipe=document.getElementById('mb-swipe');
  const status=document.getElementById('mb-status');
  const switcher=document.getElementById('mb-switch');
  let active='';
  function updateClip(){
   if(active!=='compare')return;
   const image=layers['2024'].getElement();
   if(!image)return;
   const rect=image.getBoundingClientRect();
   const mapRect=container.getBoundingClientRect();
   if(!rect.width)return;
   const splitPos=mapRect.left+mapRect.width*Number(split.value)/100;
   const percent=Math.max(0,Math.min(100,(splitPos-rect.left)/rect.width*100));
   image.style.clipPath='inset(0 '+(100-percent)+'% 0 0)';
   splitLine.style.left=split.value+'%';
   splitValue.value=split.value+' %';
  }
  function setMode(value){
   active=(value==='2000'||value==='2024'||value==='compare')?value:'';
   mode.value=active;
   for(const layer of Object.values(layers))if(map.hasLayer(layer))map.removeLayer(layer);
   layers['2024'].getElement()?.style.removeProperty('clip-path');
   if(active==='2000'||active==='compare')layers['2000'].addTo(map);
   if(active==='2024'||active==='compare')layers['2024'].addTo(map);
   swipe.hidden=active!=='compare';
   splitLine.hidden=active!=='compare';
   switcher.disabled=!active;
   switcher.textContent=active==='compare'?'Ver solo 2000':'Alternar año';
   if(active==='compare'){status.textContent='Comparación activa: 2024 a la izquierda, 2000 a la derecha. Ajusta el deslizador.';updateClip();}
   else if(active)status.textContent='Capa de cobertura '+active+' activa. Puedes cambiar de año sin salir del área seleccionada.';
   else status.textContent='Sin capa histórica. Las delimitaciones de las areas protegidas continuan visibles.';
  }
  Object.entries(layers).forEach(([year,layer])=>{
   layer.on('load',updateClip);
   layer.on('error',()=>{
    status.textContent='No se pudo cargar el mapa de '+year+'. Comprueba la conexion y que sus archivos esten disponibles.';
    const mapStatus=document.getElementById('map-status');
    if(mapStatus)mapStatus.textContent='Error al cargar una vista histórica de MapBiomas; los poligonos SNAP siguen disponibles.';
   });
  });
  mode.addEventListener('change',()=>setMode(mode.value));
  opacity.addEventListener('input',()=>{
   opacityValue.value=opacity.value+' %';
   for(const layer of Object.values(layers))layer.setOpacity(Number(opacity.value)/100);
  });
  split.addEventListener('input',updateClip);
  switcher.addEventListener('click',()=>setMode(active==='2000'?'2024':'2000'));
  map.on('moveend zoomend resize viewreset',updateClip);
  // Parametros opcionales para abrir el visor desde las guias sin modificar la capa SNAP.
  const params=new URLSearchParams(window.location.search);
  const year=params.get('mapbiomas');
  setMode(year==='2000'||year==='2024'||year==='compare'?year:'');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();