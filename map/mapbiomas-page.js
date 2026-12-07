(function(){
 'use strict';
 // Visor independiente de MapBiomas. Las capas SNAP originales no se modifican.
 const BOUNDS=[[-5.153275458880048,-82.000195428055],[1.469823467876361,-75.1043679810399]];
 const FILES={'2000':'assets/mapbiomas/coverage-2000.png','2024':'assets/mapbiomas/coverage-2024.png'};
 const ATTRIBUTION='<a href="https://ecuador.mapbiomas.org/iniciativas-y-productos/cobertura-y-uso-del-suelo/cobertura-30m/" target="_blank" rel="noopener">MapBiomas Ecuador</a> · CC BY 4.0';
 function start(){
  const container=document.getElementById('mb-map');
  const status=document.getElementById('mb-status');
  if(!container||!status)return;
  if(!window.L||!window.GEOGRAPHY||typeof PROTECTED_AREAS==='undefined'){
   status.textContent='No se pudo cargar la cartografía. Revisa la conexión y actualiza la página.';
   return;
  }
  const params=new URLSearchParams(window.location.search);
  const map=L.map(container,{scrollWheelZoom:false,minZoom:5,maxZoom:15,maxBounds:[[-7,-84],[4,-73]],maxBoundsViscosity:.85}).fitBounds(BOUNDS);
  const basePane=map.createPane('mb-base-land');
  basePane.style.zIndex='250';
  basePane.style.pointerEvents='none';
  L.geoJSON(GEOGRAPHY,{pane:'mb-base-land',style:{weight:1,color:'#aec4b0',fillColor:'#e1edda',fillOpacity:1},interactive:false}).addTo(map);
  const pane2000=map.createPane('biosig-mb-2000');
  const pane2024=map.createPane('biosig-mb-2024');
  for(const [pane,z]of [[pane2000,'350'],[pane2024,'351']]){
   pane.style.zIndex=z;
   pane.style.pointerEvents='none';
  }
  const outlinesPane=map.createPane('mb-snap-borders');
  outlinesPane.style.zIndex='450';
  const outlineLayers=new Map();
  const features=PROTECTED_AREAS.features;
  const areaSelect=document.getElementById('mb-area');
  const areaById=new Map(features.map(f=>[f.properties.id,f]));
  const displayName=f=>f.properties.name.replace('Yasuni','Yasuní').replace('Rio ','Río ');
  for(const f of [...features].sort((a,b)=>a.properties.name.localeCompare(b.properties.name,'es'))){
   const option=document.createElement('option');
   option.value=f.properties.id;
   option.textContent=displayName(f);
   areaSelect.appendChild(option);
  }
  const outlines=L.featureGroup().addTo(map);
  for(const feature of features){
   const a=feature.properties;
   const shape=L.geoJSON(feature,{
    pane:'mb-snap-borders',
    style:{color:'#f7faf4',weight:1.1,fillColor:'#ffffff',fillOpacity:0,opacity:.9}
   });
   shape.bindTooltip(displayName(feature),{sticky:true});
   shape.on('click',()=>focusArea(a.id));
   shape.addTo(outlines);
   outlineLayers.set(a.id,shape);
  }
  map.attributionControl.addAttribution(ATTRIBUTION+' · <a href="http://ide.ambiente.gob.ec/mapainteractivo/" target="_blank" rel="noopener">IDE Ambiente / SNAP</a>');
  L.control.scale({imperial:false}).addTo(map);
  const opacity=document.getElementById('mb-opacity');
  const opacityValue=document.getElementById('mb-opacity-value');
  const mode=document.getElementById('mb-mode');
  const split=document.getElementById('mb-split');
  const splitValue=document.getElementById('mb-split-value');
  const swipe=document.getElementById('mb-swipe');
  const switcher=document.getElementById('mb-switch');
  const layers={
   '2000':L.imageOverlay(FILES['2000'],BOUNDS,{pane:'biosig-mb-2000',opacity:.8,interactive:false,className:'mb-raster-image',attribution:ATTRIBUTION,alt:'Cobertura del suelo de 2000 según MapBiomas Ecuador'}),
   '2024':L.imageOverlay(FILES['2024'],BOUNDS,{pane:'biosig-mb-2024',opacity:.8,interactive:false,className:'mb-raster-image',attribution:ATTRIBUTION,alt:'Cobertura del suelo de 2024 según MapBiomas Ecuador'})
  };
  const splitLine=document.createElement('div');
  splitLine.className='mb-map-divider';
  splitLine.hidden=true;
  splitLine.setAttribute('aria-hidden','true');
  container.appendChild(splitLine);
  let active='';
  let focusedArea='';
  function updateClip(){
   if(active!=='compare')return;
   const image=layers['2024'].getElement();
   if(!image)return;
   const rect=image.getBoundingClientRect();
   const mapRect=container.getBoundingClientRect();
   if(!rect.width||!mapRect.width)return;
   const splitAt=mapRect.left+mapRect.width*Number(split.value)/100;
   const percent=Math.max(0,Math.min(100,(splitAt-rect.left)/rect.width*100));
   image.style.clipPath='inset(0 '+(100-percent)+'% 0 0)';
   splitLine.style.left=split.value+'%';
   splitValue.value=split.value+' %';
  }
  function refreshStatus(){
   const name=focusedArea?displayName(areaById.get(focusedArea)):null;
   const prefix=name?'Área seleccionada: '+name+'. ':'';
   const explanation=active==='compare'
     ?'Comparación activa: 2024 a la izquierda y 2000 a la derecha. Ajusta el deslizador.'
     :active?'Capa de cobertura '+active+' activa.':'Sin capa histórica; las delimitaciones SNAP siguen visibles.';
   status.textContent=prefix+explanation;
  }
  function setMode(value){
   active=['2000','2024','compare'].includes(value)?value:'';
   mode.value=active;
   for(const layer of Object.values(layers)){
    if(map.hasLayer(layer))map.removeLayer(layer);
    layer.getElement()?.style.removeProperty('clip-path');
   }
   if(active==='2000'||active==='compare')layers['2000'].addTo(map);
   if(active==='2024'||active==='compare')layers['2024'].addTo(map);
   swipe.hidden=active!=='compare';
   splitLine.hidden=active!=='compare';
   switcher.disabled=!active;
   switcher.textContent=active==='compare'?'Ver solo 2000':'Alternar año';
   refreshStatus();
   requestAnimationFrame(updateClip);
  }
  function focusArea(id){
   if(!areaById.has(id)){
    focusedArea='';
    areaSelect.value='';
    map.fitBounds(BOUNDS);
   }else{
    focusedArea=id;
    areaSelect.value=id;
    const layer=outlineLayers.get(id);
    if(layer)map.fitBounds(layer.getBounds(),{padding:[35,35],maxZoom:12});
   }
   for(const [key,layer]of outlineLayers){
    layer.setStyle({
     color:key===focusedArea?'#f5bd53':'#f7faf4',
     weight:key===focusedArea?3.4:1.1,
     opacity:key===focusedArea?1:.9
    });
    if(key===focusedArea)layer.bringToFront();
   }
   refreshStatus();
  }
  Object.entries(layers).forEach(([year,layer])=>{
   layer.on('load',updateClip);
   layer.on('error',()=>{status.textContent='Error al cargar la cobertura de '+year+'. Verifica la conexión y que los PNG estén disponibles.';});
  });
  mode.addEventListener('change',()=>setMode(mode.value));
  opacity.addEventListener('input',()=>{
   opacityValue.value=opacity.value+' %';
   for(const layer of Object.values(layers))layer.setOpacity(Number(opacity.value)/100);
  });
  split.addEventListener('input',updateClip);
  switcher.addEventListener('click',()=>setMode(active==='2000'?'2024':'2000'));
  areaSelect.addEventListener('change',()=>focusArea(areaSelect.value));
  map.on('zoomend moveend resize viewreset',updateClip);
  const requested=params.get('mapbiomas');
  setMode(['2000','2024','compare'].includes(requested)?requested:'compare');
  const initialArea=params.get('area');
  if(areaById.has(initialArea))focusArea(initialArea);
  requestAnimationFrame(()=>{map.invalidateSize();updateClip();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
 else start();
})();