/* Cartografía de las fichas BioSIG. Geometrías locales SNAP; fondos en línea opcionales. */
let atlasProfileMapInstance=null;
let atlasProfileMapResize=null;
let atlasProfileMapFrame=null;

function atlasMapEsc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function atlasMapFeature(id){return PROTECTED_AREAS.features.find(feature=>feature.properties.id===id)||null;}
function atlasMapMercatorY(latitude){return Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,latitude))*Math.PI/360));}
function atlasMapProject(point,bounds,width,height){
 const [west,south,east,north]=bounds,top=atlasMapMercatorY(north),bottom=atlasMapMercatorY(south);
 const spanX=(east-west)*Math.PI/180,spanY=top-bottom,scale=Math.min(width/spanX,height/spanY);
 return [(width-spanX*scale)/2+(point[0]-west)*Math.PI/180*scale,(height-spanY*scale)/2+(top-atlasMapMercatorY(point[1]))*scale];
}
function atlasMapGeometryPath(geometry,bounds,width,height){
 if(!geometry)return '';
 const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.type==='MultiPolygon'?geometry.coordinates:[];
 return polygons.flatMap(polygon=>polygon.map(ring=>ring.map((point,index)=>{
  const [x,y]=atlasMapProject(point,bounds,width,height);
  return (index?'L':'M')+x.toFixed(2)+','+y.toFixed(2);
 }).join('')+'Z')).join('');
}
function atlasMapMainlandGeometry(){
 const country=GEOGRAPHY.features.find(feature=>feature.properties['ISO3166-1-Alpha-3']==='ECU'||feature.properties.name==='Ecuador');
 if(!country)return null;
 const polygons=country.geometry.type==='Polygon'?[country.geometry.coordinates]:country.geometry.coordinates;
 return {type:'MultiPolygon',coordinates:polygons.filter(polygon=>polygon[0].some(point=>point[0]>-82&&point[0]<-74&&point[1]>-6&&point[1]<2))};
}
function atlasMapLocatorMarkup(a){
 const feature=atlasMapFeature(a.id);if(!feature)return '';
 const bounds=[-82,-5.65,-74.5,1.85],size=150;
 const country=atlasMapGeometryPath(atlasMapMainlandGeometry(),bounds,size,size);
 const area=atlasMapGeometryPath(feature.geometry,bounds,size,size);
 const [x,y]=atlasMapProject([a.lng,a.lat],bounds,size,size);
 return '<aside class="atlas-locator" aria-label="Ubicación de '+atlasMapEsc(a.name)+' en Ecuador continental"><span class="atlas-locator-title">En Ecuador</span><svg viewBox="0 0 150 150" role="img" aria-label="Localizador de '+atlasMapEsc(a.name)+'" preserveAspectRatio="xMidYMid meet"><rect width="150" height="150" fill="#e7f1f1"/><path d="'+country+'" fill="#d5dfd1" stroke="#849b87" stroke-width=".7" fill-rule="evenodd"/><path data-area-id="'+atlasMapEsc(a.id)+'" d="'+area+'" fill="#b87931" stroke="#80501d" stroke-width=".8" fill-rule="evenodd"/><circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="4.6" fill="none" stroke="#fff" stroke-width="2.3"/><circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="3.2" fill="none" stroke="#b87931" stroke-width="1.5"/></svg></aside>';
}
function atlasMapFallbackMarkup(a){
 const feature=atlasMapFeature(a.id);if(!feature)return '';
 const b=a.bbox,dx=Math.max(b[2]-b[0],.015),dy=Math.max(b[3]-b[1],.015);
 const center=[(b[0]+b[2])/2,(b[1]+b[3])/2];
 const span=Math.max(dx/1.45,dy)*1.4;
 const bounds=[center[0]-span*.725,center[1]-span*.5,center[0]+span*.725,center[1]+span*.5];
 const width=725,height=500,country=atlasMapGeometryPath(atlasMapMainlandGeometry(),bounds,width,height),area=atlasMapGeometryPath(feature.geometry,bounds,width,height);
 let grid='';
 for(let i=1;i<5;i++)grid+='<path d="M'+(width*i/5)+' 0V500M0 '+(height*i/5)+'H725"/>';
 return '<div class="atlas-map-fallback"><svg viewBox="0 0 725 500" role="img" aria-label="Contorno cartográfico de '+atlasMapEsc(a.name)+'" preserveAspectRatio="xMidYMid meet"><rect width="725" height="500" fill="#e7f1f1"/><path d="'+country+'" fill="#e5ebdc" stroke="#a4b6a1" stroke-width="1.2" fill-rule="evenodd"/><g stroke="#879f97" stroke-opacity=".16" stroke-width="1">'+grid+'</g><path data-area-id="'+atlasMapEsc(a.id)+'" d="'+area+'" fill="#67a58b" fill-opacity=".35" stroke="#145b48" stroke-width="2.8" fill-rule="evenodd"/></svg></div>';
}
function atlasCartographyMarkup(a){
 return '<section class="atlas-dossier-map" aria-label="Cartografía de '+atlasMapEsc(a.name)+'"><header class="atlas-map-heading"><div><span class="atlas-eyebrow">Explora su ubicación</span><h4>Territorio protegido</h4></div><div class="atlas-map-controls" role="group" aria-label="Fondo del mapa"><button type="button" data-atlas-base="osm" aria-pressed="true" class="active">Mapa</button><button type="button" data-atlas-base="satellite" aria-pressed="false">Satélite</button><button type="button" data-atlas-base="local" aria-pressed="false">Solo límites</button></div></header><div class="atlas-map-stage"><div class="atlas-profile-map" role="region" aria-label="Mapa interactivo de '+atlasMapEsc(a.name)+'" hidden></div>'+atlasMapFallbackMarkup(a)+atlasMapLocatorMarkup(a)+'<div class="atlas-north" aria-label="Norte"><span>N</span><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1L18 24L10 18L2 24Z" fill="currentColor"/></svg></div></div><footer class="atlas-map-footer"><div class="atlas-map-legend-row"><span class="atlas-map-key"><span class="atlas-map-selected-key" aria-hidden="true"></span>Límite del área protegida</span><span class="atlas-map-key atlas-map-nearby-legend"><span class="atlas-map-nearby-key" aria-hidden="true"></span>Otras áreas protegidas</span><button type="button" class="atlas-map-reset">Ajustar vista ↗</button></div><p class="atlas-map-status" role="status">Cartografía de referencia · Límite SNAP</p><p class="atlas-map-instruction">Acerca el mapa y recorre el territorio. El localizador muestra su ubicación en Ecuador.</p><p class="atlas-map-source">Delimitación: <a href="'+atlasMapEsc(PROTECTED_AREAS.metadata.url)+'" target="_blank" rel="noopener">IDE Ambiente · SNAP</a>. Contexto continental: Natural Earth.</p></footer></section>';
}
function disposeAtlasProfileMap(){
 if(atlasProfileMapFrame!==null){cancelAnimationFrame(atlasProfileMapFrame);atlasProfileMapFrame=null;}
 if(atlasProfileMapResize){atlasProfileMapResize.disconnect();atlasProfileMapResize=null;}
 if(atlasProfileMapInstance){atlasProfileMapInstance.remove();atlasProfileMapInstance=null;}
}
function mountAtlasProfileMap(root,id){
 disposeAtlasProfileMap();
 const feature=atlasMapFeature(id),element=root.querySelector('.atlas-profile-map');
 if(!feature||!element)return null;
 const fallback=root.querySelector('.atlas-map-fallback'),status=root.querySelector('.atlas-map-status');
 if(!window.L){
  if(status)status.textContent='Vista local del límite del área. El mapa interactivo no está disponible.';
  root.querySelectorAll('[data-atlas-base],.atlas-map-reset').forEach(button=>{button.disabled=true;});
  return null;
 }
 const a=feature.properties;
 element.hidden=false;
 const detail=L.map(element,{scrollWheelZoom:false,minZoom:5,maxZoom:17,preferCanvas:true,attributionControl:true});
 atlasProfileMapInstance=detail;
 const mainland=L.geoJSON(GEOGRAPHY,{style:{color:'#9bad9c',weight:1,fillColor:'#e2e9d9',fillOpacity:.8},interactive:false}).addTo(detail);
 const b=a.bbox,dx=Math.max(b[2]-b[0],.05),dy=Math.max(b[3]-b[1],.05),nearBounds=[b[0]-dx,b[1]-dy,b[2]+dx,b[3]+dy];
 const nearby=PROTECTED_AREAS.features.filter(other=>{const box=other.properties.bbox;return other.properties.id!==id&&box[0]<=nearBounds[2]&&box[2]>=nearBounds[0]&&box[1]<=nearBounds[3]&&box[3]>=nearBounds[1];});
 L.geoJSON({type:'FeatureCollection',features:nearby},{style:{color:'#4b866e',weight:1,fillColor:'#92baa5',fillOpacity:.08,dashArray:'3 3'},interactive:false}).addTo(detail);
 const boundary=L.geoJSON(feature,{style:{color:'#145b48',weight:3,fillColor:'#6ba68a',fillOpacity:.22}}).addTo(detail);
 const fit=()=>detail.fitBounds(boundary.getBounds(),{padding:[28,34],maxZoom:13,animate:false});
 fit();L.control.scale({imperial:false,position:'bottomleft',maxWidth:110}).addTo(detail);
 detail.attributionControl.addAttribution('<a href="'+atlasMapEsc(PROTECTED_AREAS.metadata.url)+'" target="_blank" rel="noopener">IDE Ambiente / SNAP</a> · Natural Earth');
 let base=null;
 const setBase=kind=>{
  if(base){detail.removeLayer(base);base=null;}
  root.querySelectorAll('[data-atlas-base]').forEach(button=>{const selected=button.dataset.atlasBase===kind;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
  mainland.setStyle({fillOpacity:kind==='local'?.85:0});
  boundary.setStyle({color:kind==='satellite'?'#ffd786':'#145b48',fillColor:kind==='satellite'?'#ffd786':'#6ba68a',fillOpacity:kind==='local'?.3:.16});
  const key=root.querySelector('.atlas-map-selected-key');if(key){key.style.borderColor=kind==='satellite'?'#b87931':'#145b48';key.style.background=kind==='satellite'?'#ffe3ad':'#b8d4c3';}
  if(kind==='local'){status.textContent='Cartografía local · límites del área y contexto continental.';return;}
  const satellite=kind==='satellite';
  const layer=L.tileLayer(satellite?'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}':'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:satellite?'Esri, Vantor, Earthstar Geographics, GIS User Community':'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});
  let failed=false,loaded=false;
  layer.on('tileload',()=>{if(base===layer){loaded=true;mainland.setStyle({fillOpacity:0});}});
  layer.on('tileerror',()=>{if(base!==layer)return;failed=true;if(!loaded)mainland.setStyle({fillOpacity:.85});status.textContent='No se cargó parte del fondo. El límite local sigue disponible; también puedes usar «Solo límites».';});
  layer.on('load',()=>{if(base===layer&&!failed)status.textContent=satellite?'Vista satelital del territorio · no es una imagen en tiempo real.':'Mapa de referencia · lugares, caminos y límite protegido.';});
  base=layer;status.textContent=satellite?'Cargando el fondo satelital…':'Cargando el mapa de referencia…';layer.addTo(detail).bringToBack();
 };
 root.querySelectorAll('[data-atlas-base]').forEach(button=>button.addEventListener('click',()=>setBase(button.dataset.atlasBase)));
 root.querySelector('.atlas-map-reset')?.addEventListener('click',fit);
 if(fallback)fallback.hidden=true;
 setBase('osm');
 atlasProfileMapFrame=requestAnimationFrame(()=>{atlasProfileMapFrame=null;if(atlasProfileMapInstance===detail){detail.invalidateSize({pan:false});fit();}});
 if(typeof ResizeObserver!=='undefined'){atlasProfileMapResize=new ResizeObserver(()=>{if(atlasProfileMapInstance===detail)detail.invalidateSize({pan:false});});atlasProfileMapResize.observe(element);}
 return detail;
}
