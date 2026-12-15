(function(){
'use strict';
const S=typeof window!=='undefined'?window.BIOSIG_MB_SERIES:null;
const $=id=>document.getElementById(id);
const hexRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function colorize(codes, palette, enabled){
 const pixels=new Uint8ClampedArray(codes.length*4), lut=new Uint8ClampedArray(256*4);
 for(const [code,rgb] of palette){if(enabled.has(code))lut.set([...rgb,255],code*4);}
 for(let i=0,j=0;i<codes.length;i++,j+=4){const k=codes[i]*4;pixels[j]=lut[k];pixels[j+1]=lut[k+1];pixels[j+2]=lut[k+2];pixels[j+3]=lut[k+3];}
 return pixels;
}
// Los valores de clase son datos categóricos, no colores de pantalla. El PNG
// original tiene un byte por píxel (gris o índice de paleta). Los IDAT de ambos
// formatos son compatibles: cambiar PLTE/tRNS permite filtrar sin leer un canvas.
const PNG_SIGNATURE=Uint8Array.of(137,80,78,71,13,10,26,10);
const CRC_TABLE=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=CRC_TABLE[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function pngChunk(type,data){const chunk=new Uint8Array(data.length+12),view=new DataView(chunk.buffer);view.setUint32(0,data.length);for(let i=0;i<4;i++)chunk[4+i]=type.charCodeAt(i);chunk.set(data,8);view.setUint32(data.length+8,crc32(chunk.subarray(4,data.length+8)));return chunk;}
function joinBytes(parts){const out=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));let offset=0;for(const part of parts){out.set(part,offset);offset+=part.length;}return out;}
function readCoveragePNG(bytes,legacy,expected){
 const fail=()=>{throw Error('Archivo PNG de cobertura inválido o incompatible');};
 if(bytes.length<33||!PNG_SIGNATURE.every((b,i)=>b===bytes[i]))fail();
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let header=null,colors=null,alpha=null,ended=false,compressed=[];
 for(let p=8;p+12<=bytes.length;){const n=view.getUint32(p),end=p+n+12;if(end>bytes.length)fail();const type=String.fromCharCode(...bytes.subarray(p+4,p+8)),data=bytes.subarray(p+8,p+8+n);if(crc32(bytes.subarray(p+4,p+8+n))!==view.getUint32(p+8+n))fail();
  if(type==='IHDR'){if(header||p!==8||n!==13)fail();header=Uint8Array.from(data);}
  else if(type==='PLTE'){if(colors||!n||n>768||n%3)fail();colors=data;}
  else if(type==='tRNS'){if(alpha)fail();alpha=data;}
  else if(type==='IDAT')compressed.push(bytes.subarray(p,end));
  else if(type==='IEND'){if(n||end!==bytes.length)fail();ended=true;break;}
  p=end;
 }
 if(!header||!ended||!compressed.length||header[8]!==8||header[9]!== (legacy?3:0)||header[10]||header[11]||header[12])fail();
 const h=new DataView(header.buffer),width=h.getUint32(0),height=h.getUint32(4);if(!width||!height||(expected&&(width!==expected.width||height!==expected.height)))fail();
 if(legacy?(!colors||(alpha&&alpha.length>colors.length/3)):Boolean(colors||alpha))fail();
 return {header,colors,alpha,compressed,legacy,width,height};
}
function makeFilteredPNG(source,palette,enabled){
 const header=source.header.slice();header[9]=3;
 const colors=source.legacy?source.colors:new Uint8Array(768),alpha=new Uint8Array(colors.length/3);
 if(source.legacy){const reverse=new Map([...palette].map(([code,rgb])=>[rgb.join(','),code]));for(let i=0;i<alpha.length;i++){const code=reverse.get(Array.from(colors.subarray(i*3,i*3+3)).join(','));if(code&&enabled.has(code))alpha[i]=source.alpha&&i<source.alpha.length?source.alpha[i]:255;}}
 else for(const [code,rgb] of palette){if(code>0&&code<256){colors.set(rgb,code*3);if(enabled.has(code))alpha[code]=255;}}
 return joinBytes([PNG_SIGNATURE,pngChunk('IHDR',header),pngChunk('PLTE',colors),pngChunk('tRNS',alpha),...source.compressed,pngChunk('IEND',new Uint8Array(0))]);
}
 const changeFormat=new Intl.NumberFormat('es-EC',{maximumFractionDigits:2,signDisplay:'exceptZero'});
 function mappedChange(first,last){
  const delta=last-first;
  const percent=first>0?delta/first*100:null;
  return {delta,ha:changeFormat.format(delta),
   percentage:percent===null?'Sin base (0 ha)':changeFormat.format(percent)+' %'};
 }
function start(){
 const container=$('mb-map'),status=$('mb-status');
 if(!container||!status)return;
 if(!S||!window.L||!window.GEOGRAPHY||typeof PROTECTED_AREAS==='undefined'){status.textContent='No se pudo cargar la cartografía. Actualiza la página.';return;}
 const years=S.years.map(String), available=[...years,...S.legacyYears.map(String)];
 const items=S.groups.flatMap(g=>g.items), palette=new Map(items.map(i=>[i.code,hexRGB(i.color)]));
 const params=new URLSearchParams(location.search), requested=params.get('mapbiomas');
 const coverage=params.get('coverage');
 const codes=(coverage || '').split(',').map(Number).filter(code=>palette.has(code));
 const enabled=new Set(coverage==='none'?[]:codes.length?codes:[items[0].code]);
 const bounds=S.bounds, attribution='<a href="'+S.source+'" target="_blank" rel="noopener">MapBiomas Ecuador</a> · CC BY 4.0';
 const map=L.map(container,{scrollWheelZoom:false,minZoom:5,maxZoom:15,maxBounds:[[-7,-84],[4,-73]],maxBoundsViscosity:.85}).fitBounds(bounds);
 for(const [name,z] of [['mb-base-land',250],['mb-left-pane',350],['mb-right-pane',351],['mb-snap-borders',450]]){const p=map.createPane(name);p.style.zIndex=String(z);if(name!=='mb-snap-borders')p.style.pointerEvents='none';}
 const local=L.geoJSON(GEOGRAPHY,{pane:'mb-base-land',style:{weight:1,color:'#aec4b0',fillColor:'#e1edda',fillOpacity:1},interactive:false});
 const vectors=BioSIGBasemaps.vectors(map);
 const bases={local:null,opentopo:BioSIGBasemaps.topographic(),satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'Tiles © Esri',maxZoom:18}),osm:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19})};
 const baseSelect=$('mb-basemap');
 function setBasemap(type){
  vectors.clear();
  baseSelect.value=type;
  const next=bases[type]||local;
  const baseStatus=$('mb-basemap-status');
  baseStatus.textContent='';
  for(const layer of [local,bases.osm,bases.satellite,bases.opentopo]){
   if(layer!==next&&map.hasLayer(layer))map.removeLayer(layer);
  }
  if(!map.hasLayer(next))next.addTo(map);
  if(BioSIGBasemaps.isVector(type)){
   const name=type==='positron'?'Positron':'Liberty';
   baseStatus.textContent='Cargando '+name+'…';
   vectors.show(type,()=>{
    if(map.hasLayer(local))map.removeLayer(local);
    baseStatus.textContent='';
   },()=>{
    setBasemap('osm');
    baseStatus.textContent='No se pudo cargar '+name+'. Se muestra OpenStreetMap.';
   });
  }
 }
 for(const layer of [bases.osm,bases.satellite,bases.opentopo]){
  let loaded=false;
  layer.on('loading',()=>{loaded=false;});
  layer.on('tileload',()=>{loaded=true;});
  layer.on('load',()=>{
   if(loaded||!map.hasLayer(layer))return;
   if(layer===bases.opentopo){
    setBasemap('osm');
    $('mb-basemap-status').textContent='No se pudo cargar OpenTopoMap. Se muestra OpenStreetMap.';
   }else{
    setBasemap('local');
    $('mb-basemap-status').textContent='El fondo en línea no está disponible. Se recuperó la cartografía local.';
   }
  });
 }
 baseSelect.addEventListener('change',()=>setBasemap(baseSelect.value));
 const outlines=L.featureGroup().addTo(map), outlineLayers=new Map(), areaById=new Map(PROTECTED_AREAS.features.map(f=>[f.properties.id,f]));
 const displayName=f=>f.properties.name.replace('Yasuni','Yasuní').replace('Rio ','Río ');
 for(const f of [...areaById.values()].sort((a,b)=>displayName(a).localeCompare(displayName(b),'es'))){
  const option=document.createElement('option');option.value=f.properties.id;option.textContent=displayName(f);$('mb-area').append(option);
  const layer=L.geoJSON(f,{pane:'mb-snap-borders',style:{color:'#f7faf4',weight:1.1,fillOpacity:0,opacity:.9}}).bindTooltip(displayName(f),{sticky:true});
  layer.on('click',()=>focusArea(f.properties.id));layer.addTo(outlines);outlineLayers.set(f.properties.id,layer);
 }
 map.attributionControl.addAttribution(attribution+' · <a href="http://ide.ambiente.gob.ec/mapainteractivo/" target="_blank" rel="noopener">IDE Ambiente / SNAP</a>');L.control.scale({imperial:false}).addTo(map);
 const mode=$('mb-mode'),from=$('mb-from'),to=$('mb-to'),opacity=$('mb-opacity'),split=$('mb-split'),swipe=$('mb-swipe'),play=$('mb-play');
 for(const select of [from,to]){
  for(const y of years){const o=document.createElement('option');o.value=y;o.textContent=y;select.append(o);}
  if(S.legacyYears.map(String).some(y=>[requested,params.get('from'),params.get('to')].includes(y))){const extra=document.createElement('optgroup');extra.label='Piloto visual anterior (sin estadísticas)';for(const y of S.legacyYears){const o=document.createElement('option');o.value=String(y);o.textContent=y+' (piloto)';extra.append(o);}select.append(extra);}
 }
 from.value=available.includes(params.get('from'))?params.get('from'):'2000';to.value=available.includes(params.get('to'))?params.get('to'):'2025';
 if(available.includes(requested)){mode.value='single';from.value=requested;}else if(requested==='compare'&&!params.has('to'))to.value='2025';
 if(params.get('mode')==='none'||params.get('mode')==='single')mode.value=params.get('mode');
 const line=document.createElement('div');line.className='mb-map-divider';line.hidden=true;line.setAttribute('aria-hidden','true');container.append(line);
 const cache=new Map();let current=[],generation=0,focused='',playing=false,timer=null,stats=null,statsLoaded=false,trendCode=3;
 const definitions={
  3: "Terreno donde predominan los árboles, como un bosque húmedo amazónico o un bosque seco de la Costa.",
  4: "Bosque con espacios entre las copas de los árboles. Estos claros pueden formar parte de su estructura natural.",
  5: "Bosque de mangles en estuarios y bordes costeros donde entra y sale la marea.",
  6: "Bosque cuyo suelo queda bajo el agua por temporadas o todo el año, por ejemplo cuando se desborda un río.",
  11: "Terreno encharcado o inundable donde abundan plantas bajas, como los juncos.",
  12: "Terreno cubierto principalmente por hierbas y gramíneas que crecen de forma natural. MapBiomas denomina «herbazal» a esta clase.",
  13: "Vegetación natural que se agrupa aparte de las demás formaciones sin bosque, como algunos matorrales secos.",
  81: "Hierbas y arbustos de los Andes, como los pajonales de páramo que crecen por encima del bosque.",
  82: "Vegetación baja andina que crece sobre suelos encharcados o inundables, como en los humedales de páramo.",
  9: "Plantaciones de árboles manejadas para obtener madera u otros productos forestales.",
  21: "Paisaje agrícola donde se combinan cultivos, pastos para el ganado o ambos.",
  74: "Superficie dedicada al cultivo de banano.",
  23: "Acumulaciones de arena, como playas, dunas o bancos de arena.",
  24: "Superficies construidas, como viviendas, calles y otras obras de una población.",
  25: "Suelo que ha quedado descubierto por actividades humanas, como el movimiento de tierras.",
  29: "Lugar donde la roca sale a la superficie y queda visible entre la vegetación o el suelo.",
  30: "Superficie ocupada por la extracción de minerales, como una cantera o una mina a cielo abierto.",
  68: "Terreno que queda descubierto por causas naturales, como ciertas superficies de origen volcánico.",
  31: "Estanques o piscinas donde se crían organismos acuáticos, como los camarones.",
  33: "Agua abierta de ríos, lagos o del mar.",
  34: "Masa de hielo que persiste durante años en alta montaña."
 };
 const groupControls=[];
 function label(text,cls){const el=document.createElement('label');el.className=cls;const cb=document.createElement('input');cb.type='checkbox';el.append(cb,document.createTextNode(text));return [el,cb];}
 for(const group of S.groups){
  const details=document.createElement('details');details.className='mb-layer-group';details.open=group===S.groups[0];const summary=document.createElement('summary');summary.textContent=group.name;details.append(summary);
  const [allLabel,groupBox]=label('Activar grupo','mb-group-toggle');details.append(allLabel);const children=[];
  for(const item of group.items){
   const row=document.createElement('div');
   row.className='mb-layer-item';
   const cb=document.createElement('input');
   cb.type='checkbox';
   cb.setAttribute('aria-label','Mostrar '+item.label);
   const color=document.createElement('span');
   color.className='mb-color';
   color.style.background=item.color;
   color.setAttribute('aria-hidden','true');
   const entry=document.createElement('details');
   entry.className='mb-inline-definition';
   const term=document.createElement('summary');
   term.textContent=item.label;
   const definition=document.createElement('p');
   definition.textContent=definitions[item.code] || 'Consulta la leyenda de MapBiomas Ecuador.';
   entry.append(term,definition);
   const code=document.createElement('small');
   code.textContent=item.code;
   row.append(cb,color,entry,code);
   details.append(row);
   children.push([item.code,cb]);
   cb.addEventListener('change',()=>{
    if(cb.checked) enabled.add(item.code); else enabled.delete(item.code);
    filtersChanged();
   });
  }
  groupBox.addEventListener('change',()=>{for(const [code] of children)if(groupBox.checked)enabled.add(code);else enabled.delete(code);filtersChanged();});groupControls.push({groupBox,children});$('mb-layer-list').append(details);
 }
 const shareStatus=$('mb-copy-status'), shareField=$('mb-share-url');
 $('mb-copy-link').addEventListener('click',async ()=>{
  const url=location.href;
  shareField.hidden=true;
  try{
   await navigator.clipboard.writeText(url);
   shareStatus.textContent='Enlace copiado.';
  }catch{
   shareStatus.textContent='Selecciona y copia este enlace.';
   shareField.value=url;
   shareField.hidden=false;
   shareField.focus();
   shareField.select();
  }
 });
 const coverageChoice=$('mb-coverage-choice');
 for(const item of items)coverageChoice.add(new Option(item.label,String(item.code)));
 coverageChoice.addEventListener('change',()=>{
  enabled.clear();
  if(coverageChoice.value==='all'){
   for(const item of items)enabled.add(item.code);
  }else{
   enabled.add(Number(coverageChoice.value));
  }
  filtersChanged();
 });
 function refreshFilters(){
  coverageChoice.value=enabled.size===1?String([...enabled][0]):enabled.size===items.length?'all':'custom';
for(const {groupBox,children} of groupControls){for(const [code,cb] of children)cb.checked=enabled.has(code);const count=children.filter(([code])=>enabled.has(code)).length;groupBox.checked=count===children.length;groupBox.indeterminate=count>0&&count<children.length;}$('mb-layer-count').textContent=enabled.size+' / '+palette.size+' activas';}
 function filtersChanged(){refreshFilters();render();}
 $('mb-all').addEventListener('click',()=>{for(const code of palette.keys())enabled.add(code);filtersChanged();});$('mb-none').addEventListener('click',()=>{enabled.clear();filtersChanged();});refreshFilters();
 for(const y of years){const b=document.createElement('button');b.type='button';b.textContent=y;b.dataset.year=y;b.addEventListener('click',()=>{stop();from.value=y;mode.value='single';render();});$('mb-timeline').append(b);}
 function syncControls(){const compare=mode.value==='compare';$('mb-to-label').hidden=!compare;to.disabled=!compare;from.disabled=mode.value==='none';swipe.hidden=!compare;line.hidden=!compare;$('mb-split-help').textContent='Hacia la izquierda ves más de '+to.value+'; hacia la derecha, más de '+from.value+'.';updateSplitLabels();split.setAttribute('aria-label','Porcentaje del mapa de '+from.value+' a la izquierda');$('mb-switch').textContent=compare?'Ver solo el año inicial':'Comparar dos años';$('mb-switch').disabled=mode.value==='none';for(const b of $('mb-timeline').children)b.setAttribute('aria-pressed',String(mode.value!=='none'&&(b.dataset.year===from.value||compare&&b.dataset.year===to.value)));}
 function loadCoverage(year){
  if(cache.has(year))return cache.get(year);
  const entry=S.yearsData[year]||S.legacyData[year],legacy=Boolean(S.legacyData[year]);
  if(!entry)return Promise.reject(Error('Año no disponible'));
  const promise=fetch(entry.file).then(r=>{if(!r.ok)throw Error('No se pudo cargar el mapa de '+year);return r.arrayBuffer();}).then(bytes=>readCoveragePNG(new Uint8Array(bytes),legacy,legacy?null:S));
  cache.set(year,promise);promise.catch(()=>cache.delete(year));return promise;
 }
 async function makeURL(year,selection){const source=await loadCoverage(year);return URL.createObjectURL(new Blob([makeFilteredPNG(source,palette,selection)],{type:'image/png'}));}
 function clear(){for(const item of current){map.removeLayer(item.layer);URL.revokeObjectURL(item.url);}current=[];}
 function updateSplitLabels(){
  const left=from.value+' (izquierda): '+split.value+' %';
  const right=to.value+' (derecha): '+(100-Number(split.value))+' %';
  $('mb-left-year').textContent=left;
  $('mb-right-year').textContent=right;
  split.setAttribute('aria-valuetext',left+'; '+right);
 }
 function updateClip(){updateSplitLabels();if(mode.value!=='compare'||current.length!==2)return;const rect=container.getBoundingClientRect();const at=rect.left+rect.width*Number(split.value)/100;for(const item of current){const img=item.layer.getElement();if(!img)continue;const r=img.getBoundingClientRect();if(!r.width)continue;const n=Math.max(0,Math.min(100,(at-r.left)/r.width*100));img.style.clipPath=item.side==='left'?'inset(0 '+(100-n)+'% 0 0)':'inset(0 0 0 '+n+'%)';}line.style.left=split.value+'%';}
 function prefix(){return focused?'Área seleccionada: '+displayName(areaById.get(focused))+'. ':'';}
 function refreshURL(){const u=new URL(location.href);u.searchParams.delete('mapbiomas');u.searchParams.set('coverage',[...enabled].join(',') || 'none');u.searchParams.set('mode',mode.value);u.searchParams.set('from',from.value);u.searchParams.set('to',to.value);if(focused)u.searchParams.set('area',focused);else u.searchParams.delete('area');if(u.href!==location.href){shareStatus.textContent='';shareField.hidden=true;}history.replaceState(history.state,'',u);}
 async function render(){const run=++generation;syncControls();renderStats();refreshURL();clear();if(mode.value==='none'){status.textContent=prefix()+'Sin capa de cobertura.';return;}if(mode.value==='compare'&&from.value===to.value){status.textContent=prefix()+'Selecciona dos años diferentes o activa la vista de un solo año.';return;}
  const list=mode.value==='compare'?[from.value,to.value]:[from.value];status.textContent=prefix()+'Cargando '+list.join(' y ')+'…';const selection=new Set(enabled);
  const results=await Promise.allSettled(list.map(y=>makeURL(y,selection)));const urls=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
  if(run!==generation){urls.forEach(url=>URL.revokeObjectURL(url));return;}const failure=results.find(r=>r.status==='rejected');if(failure){urls.forEach(url=>URL.revokeObjectURL(url));status.textContent=prefix()+'No se pudo mostrar la cobertura: '+failure.reason.message;return;}
  try{current=urls.map((url,i)=>{const layer=L.imageOverlay(url,bounds,{pane:i?'mb-right-pane':'mb-left-pane',opacity:Number(opacity.value)/100,interactive:false,className:'mb-raster-image',alt:'Cobertura del suelo '+list[i]+' según MapBiomas'});layer.on('load',updateClip);layer.on('error',()=>{if(run===generation)status.textContent='Error al mostrar el mapa de '+list[i];});layer.addTo(map);return{url,layer,side:i?'right':'left'};});status.textContent=prefix()+(list.length===2?'Comparación: '+list[0]+' a la izquierda y '+list[1]+' a la derecha.':'Cobertura del año '+list[0]+'.')+' '+enabled.size+' categorías activas.'+(list.includes('2024')?' El año 2024 procede del piloto anterior.':'');requestAnimationFrame(updateClip);}catch(e){clear();urls.forEach(url=>URL.revokeObjectURL(url));status.textContent='No se pudo dibujar el mapa.';}
 }
 const regulationHost=$('mb-regulation');
 const regulationIntro=regulationHost?.cloneNode(true);
 function showRegulation(id){
  if(!regulationHost)return;
  const feature=areaById.get(id);
  const card=feature&&window.BioSIGRegulation?.card(id,{areaName:displayName(feature)});
  if(card)regulationHost.replaceChildren(card);
  else regulationHost.replaceChildren(...regulationIntro.cloneNode(true).childNodes);
 }
 function focusArea(id){focused=areaById.has(id)?id:'';$('mb-area').value=focused;showRegulation(focused);if(focused){map.fitBounds(outlineLayers.get(focused).getBounds(),{padding:[35,35],maxZoom:12});}else map.fitBounds(bounds);for(const [key,layer]of outlineLayers){layer.setStyle({color:key===focused?'#f5bd53':'#f7faf4',weight:key===focused?3.4:1.1,opacity:key===focused?1:.9});if(key===focused)layer.bringToFront();}refreshURL();renderStats();if(!current.length)return;status.textContent=prefix()+(mode.value==='compare'?from.value+' a la izquierda, '+to.value+' a la derecha.':'Cobertura '+from.value+'.')+' '+enabled.size+' categorías activas.';}
 function stop(){playing=false;if(timer!==null)clearTimeout(timer);timer=null;play.textContent='▶ Reproducir serie';play.setAttribute('aria-pressed','false');}
 async function next(){if(!playing)return;const i=years.indexOf(from.value);from.value=years[(i+1)%years.length];await render();if(playing)timer=setTimeout(next,1600);}
 play.addEventListener('click',async()=>{if(playing){stop();return;}playing=true;play.textContent='⏸ Pausar';play.setAttribute('aria-pressed','true');mode.value='single';from.value=years[0];await render();if(playing)timer=setTimeout(next,1600);});
 for(const el of [mode,from,to])el.addEventListener('change',()=>{stop();render();});$('mb-switch').addEventListener('click',()=>{stop();mode.value=mode.value==='compare'?'single':'compare';render();});opacity.addEventListener('input',()=>{$('mb-opacity-value').value=opacity.value+' %';for(const i of current)i.layer.setOpacity(Number(opacity.value)/100);});split.addEventListener('input',updateClip);$('mb-area').addEventListener('change',()=>focusArea($('mb-area').value));$('mb-boundaries').addEventListener('change',()=>{$('mb-boundaries').checked?outlines.addTo(map):map.removeLayer(outlines);});map.on('zoomend moveend resize viewreset',updateClip);window.addEventListener('pagehide',()=>{stop();clear();});
 function coverageFraction(d){const total=d.classifiedHa+d.unclassifiedWithinRasterHa+(d.outsideRasterGeometryHa||0);return total?d.classifiedHa/total:null;}
 function renderTrend(host,data){
  const choices=items.filter(i=>enabled.has(i.code));if(!choices.length)return;
  const series=years.map(y=>data.years[y]);if(series.some(d=>!d||d.classifiedHa<=0))return;
  if(!choices.some(i=>i.code===trendCode))trendCode=choices[0].code;
  const wrap=document.createElement('section');wrap.className='mb-trend';
  const h=document.createElement('h4');h.textContent='Evolución 2000–2025 por cobertura';wrap.append(h);
  const label=document.createElement('label');label.textContent='Categoría del gráfico';
  const sel=document.createElement('select');sel.setAttribute('aria-label','Categoría del gráfico histórico');for(const item of choices){const opt=document.createElement('option');opt.value=item.code;opt.textContent=item.label;sel.append(opt);}sel.value=String(trendCode);label.append(sel);wrap.append(label);
  const graph=document.createElement('div');graph.className='mb-trend-graph';wrap.append(graph);
  const nf=new Intl.NumberFormat('es-EC',{maximumFractionDigits:1});
  function draw(){
   graph.replaceChildren();const item=choices.find(i=>i.code===trendCode);const vals=series.map(d=>d.classes[String(trendCode)]);const maximum=Math.max(...vals,0);
   const desc=document.createElement('p');desc.className='mb-stats-note';desc.textContent=item.label+' · hectáreas clasificadas (eje desde cero).';graph.append(desc);
   const bars=document.createElement('div');bars.className='mb-trend-bars';
   vals.forEach((v,i)=>{const col=document.createElement('div');col.className='mb-trend-col';const amount=document.createElement('span');amount.className='mb-trend-value';amount.textContent=nf.format(v);const track=document.createElement('div');track.className='mb-trend-track';const bar=document.createElement('div');bar.className='mb-trend-bar';bar.style.height=(maximum?v/maximum*100:0)+'%';bar.style.backgroundColor=item.color;bar.setAttribute('aria-hidden','true');track.append(bar);const year=document.createElement('span');year.textContent=years[i];col.append(amount,track,year);bars.append(col);});graph.append(bars);

  }
  sel.addEventListener('change',()=>{trendCode=Number(sel.value);draw();});draw();host.append(wrap);
 }
 function explainComparison(host,data,ys,selected,nf){
  const section=document.createElement('section');
  section.className='mb-trend';
  const heading=document.createElement('h4');
  heading.textContent='Cómo interpretar el cambio';
  section.append(heading);
  const label=document.createElement('label');
  label.textContent='Cobertura que quieres interpretar ';
  const select=document.createElement('select');
  for(const item of selected)select.add(new Option(item.label,String(item.code)));
  label.append(select);
  if(selected.length>1)section.append(label);
  const report=document.createElement('p');
  report.setAttribute('aria-live','polite');
  function describe(){
   const item=selected.find(i=>String(i.code)===select.value);
   const [a,b]=ys.map(y=>data.years[y].classes[item.code]);
   const change=mappedChange(a,b);
   const intro=data.name+' · '+item.label+'. ';
   const amount='El mapa registró '+nf.format(a)+' ha en '+ys[0]+' y '+nf.format(b)+' ha en '+ys[1]+'. ';
   const direction=change.delta>0?'más':'menos';
   const result=change.delta===0?'La superficie cartografiada fue igual en ambos años.':
    'En '+ys[1]+' se cartografiaron '+nf.format(Math.abs(change.delta))+' ha '+direction+' que en '+ys[0]+'.';
   const relative=a===0?' El porcentaje de cambio queda sin definir porque el valor inicial es 0 ha.':
    ' El cambio respecto a '+ys[0]+' fue de '+change.percentage+'.';
   report.textContent=intro+amount+result+relative;
  }
  select.addEventListener('change',describe);describe();section.append(report);
  const interpretation=document.createElement('p');
  interpretation.textContent='Cada fila compara una sola cobertura. El porcentaje de cambio se calcula respecto a las hectáreas de esa misma cobertura en el primer año seleccionado. Por ejemplo, el porcentaje de la fila Manglar usa únicamente las hectáreas de manglar de ambos años, incluso con varias categorías activas. Para saber dónde cambió, compara los mismos sectores en ambos mapas. Para evaluar recuperación o deterioro ecológico, contrasta las imágenes con observaciones de campo.';
  section.append(interpretation);host.append(section);
 }
 function renderStats(){
  const host=$('mb-stats-body');host.replaceChildren();
  if(!focused){host.textContent='Selecciona un área protegida para consultar sus superficies.';return;}
  if(!statsLoaded){host.textContent='Consultando estadísticas…';return;}
  if(!stats?.areas?.[focused]){host.textContent='Información cuantitativa no disponible.';return;}
  const data=stats.areas[focused],ys=mode.value==='compare'&&from.value!==to.value?[from.value,to.value]:[from.value];
  const note=(txt,cls='mb-stats-note')=>{const p=document.createElement('p');p.className=cls;p.textContent=txt;host.append(p);};
  const nf=new Intl.NumberFormat('es-EC',{maximumFractionDigits:2});
  note(data.name+' · Superficies calculadas en los GeoTIFF originales de aproximadamente 30 m. Se aplica la misma delimitación SNAP actual a los seis años. No son superficies legales ni censos de especies.');
  if(mode.value==='none'){note('Activa una cobertura para consultar la comparación.');return;}
  if(ys.some(y=>!data.years[y])){note('El año 2024 es un piloto visual y no dispone de estadísticas de origen. Selecciona uno de los seis cortes principales para comparar superficies.');renderTrend(host,data);return;}
  const selected=items.filter(item=>enabled.has(item.code));
  const partial=ys.some(y=>data.years[y].unclassifiedWithinRasterHa>0 || data.years[y].outsideRasterGeometryHa>0);
  for(const year of ys){
   const d=data.years[year];
   const outside=d.outsideRasterGeometryHa??0;
   const total=d.classifiedHa+d.unclassifiedWithinRasterHa+outside;
   const context='En '+year+', en '+data.name+', ';
   let finding;
   if(d.classifiedHa<=0){
    finding='el mapa carece de superficie clasificada.';
   }else if(!selected.length || selected.length===items.length){
    finding='MapBiomas clasificó '+nf.format(d.classifiedHa)+' ha en total, considerando todas las coberturas del área.';
   }else{
    const hectares=selected.reduce((sum,item)=>sum+d.classes[String(item.code)],0);
    const category=selected.length===1?' exclusivamente de '+selected[0].label.toLocaleLowerCase('es'):' como suma de las '+selected.length+' categorías seleccionadas';
    finding='MapBiomas identificó '+nf.format(hectares)+' ha'+category+' en la superficie clasificada.';
   }
   const missing=d.unclassifiedWithinRasterHa;
   const percent=total>0?' ('+nf.format(missing/total*100)+' % de la superficie evaluada)':'';
   const remainder=missing>0?' Superficie sin clasificar dentro del mapa: '+nf.format(missing)+' ha'+percent+'.':' Toda la superficie evaluada dentro del mapa cuenta con clasificación.';
   const extent=outside>0?' Además, '+nf.format(outside)+' ha quedaron fuera de la extensión del mapa.':'';
   note(context+finding+(total>0 && (missing>0 || d.classifiedHa>0)?remainder:'')+extent);
  }
  if(ys.length===2 && partial)note('La comparación usa las hectáreas cartografiadas en cada año. Hay sectores sin clasificar. Si la zona observada cambia entre fechas, también puede cambiar el total registrado.','mb-stats-warning');
  if(ys.some(y=>data.years[y].classifiedHa<=0))return;
  if(!enabled.size){note('Activa al menos una categoría para ver su superficie.');return;}
  if(ys.length===2)explainComparison(host,data,ys,selected,nf);
  const wrapper=document.createElement('div');wrapper.className='mb-stats-scroll';const table=document.createElement('table');table.className='mb-stats-table';
  const row=(tag,cells)=>{const tr=document.createElement('tr');for(const cell of cells){const td=document.createElement(tag);td.textContent=cell;if(tag==='th')td.scope='col';tr.append(td);}return tr;};
  const head=document.createElement('thead');head.append(row('th',['Cobertura (una por fila)',...ys.map(y=>y+' (ha)'),...(ys.length===2?['Cambio (ha)','Cambio de esa cobertura (%)']:[])]));table.append(head);const body=document.createElement('tbody');
  for(const item of selected){
   const vals=ys.map(y=>data.years[y].classes[item.code]);
   const cells=[item.label,...vals.map(v=>nf.format(v))];
   if(vals.length===2){
    const change=mappedChange(vals[0],vals[1]);
    cells.push(change.ha,change.percentage);
   }
   body.append(row('td',cells));
  }
  table.append(body);wrapper.append(table);host.append(wrapper);
  renderTrend(host,data);
 }
 fetch('assets/mapbiomas/area-stats.json').then(r=>{if(!r.ok)throw Error('No disponible');return r.json();}).then(d=>{stats=d;}).catch(()=>{}).finally(()=>{statsLoaded=true;renderStats();});
 if(areaById.has(params.get('area')))focusArea(params.get('area'));
 setBasemap('positron');
 window.addEventListener('pageshow',event=>{
  if(event.persisted){setBasemap('positron');render();}
 });
 render();requestAnimationFrame(()=>{map.invalidateSize();updateClip();});
}
if(typeof module==='object'&&module.exports)module.exports={mappedChange,colorize,readCoveragePNG,makeFilteredPNG,pngChunk,joinBytes};
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
})();
