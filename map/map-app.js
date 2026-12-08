'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const linkedParams=new URLSearchParams(window.location.search);
const validAreaIds=new Set(PROTECTED_AREAS.features.map(f=>f.properties.id));
const initialCompare=(linkedParams.get('compare')||'').split(',').filter((id,i,list)=>validAreaIds.has(id)&&list.indexOf(id)===i).slice(0,2);
const requestedArea=linkedParams.get('area');
let map=null,selectedArea=validAreaIds.has(requestedArea)?requestedArea:(initialCompare[0]||'HB01002'),compareIds=initialCompare;
function syncStudyState(){
 try{const u=new URL(window.location.href);if(validAreaIds.has(selectedArea))u.searchParams.set('area',selectedArea);if(compareIds.length)u.searchParams.set('compare',compareIds.join(','));else u.searchParams.delete('compare');if(u.href!==window.location.href)history.replaceState(history.state,'',u.href);}catch{}
}
function title(){return ''}
function download(name,text,type='text/plain;charset=utf-8'){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),3000)}
$('#main').innerHTML=explorer();initMap();
if(initialCompare.length){const d=document.getElementById('comparacion-sig');if(d)d.open=true;}
if(validAreaIds.has(requestedArea)||initialCompare.length){
 const layer=protectedLayers.get(selectedArea);
 if(layer&&map)map.fitBounds(layer.getBounds(),{padding:[35,35],maxZoom:12});
}
// Enlaces compartibles que abren directamente la ficha visual de cada área.
if(linkedParams.get('view')==='ficha')openAtlasProfile(selectedArea);
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-compare]');
 if(b){if(compareIds.includes(b.dataset.compare))return toast('Esta área ya está seleccionada.');if(compareIds.length===2)return toast('Quita una de las dos áreas para agregar otra.');if(!validAreaIds.has(b.dataset.compare))return;compareIds.push(b.dataset.compare);const panel=document.getElementById('comparacion-sig');if(panel)panel.open=true;renderCompare();return;}
 const remove=e.target.closest('[data-remove-compare]');if(remove){compareIds=compareIds.filter(id=>id!==remove.dataset.removeCompare);renderCompare();return;}
 if(e.target.closest('#clear-compare')){compareIds=[];renderCompare();return;}
 if(e.target.closest('#share-compare')){if(!compareIds.length)return toast('Selecciona al menos un área.');const u=new URL(window.location.href);u.searchParams.delete('view');u.hash='comparacion-sig';try{await navigator.clipboard.writeText(u.href);toast('Enlace copiado.');}catch{window.prompt('Copia el enlace de tu comparación:',u.href);}}
});

// Preparar el caso de la guía en el propio visor, sin descartar ni alterar datos SIG.
function startGuideCase(code){
 const guide=GUIDE_CASES.find(g=>g.id===code);if(!guide)return;
 const ids=guide.areas.filter(id=>AREA_INDEX.has(id));if(!ids.length)return;
 $('#area-search').value='';$('#category-filter').value='';$('#subsystem-filter').value='';
 $('#area-search').dispatchEvent(new Event('input',{bubbles:true}));
 compareIds=ids.slice(0,2);
 info(ids[0]);const panel=document.getElementById('comparacion-sig');if(panel)panel.open=true;renderCompare();
 if(map&&window.L){
  let bounds=null;
  for(const id of ids){const l=protectedLayers.get(id);if(l&&l.getBounds){bounds=bounds?bounds.extend(l.getBounds()):l.getBounds()}}
  if(bounds)map.fitBounds(bounds,{padding:[35,35],maxZoom:11});
 }
 $('#map').scrollIntoView({behavior:'smooth',block:'start'});
 toast('Guía '+guide.id+': áreas preparadas en el SIG.');
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-guide-start]');
 if(button)startGuideCase(button.dataset.guideStart);
});

(function reportViewerHeight(){
 if(window.parent===window||typeof ResizeObserver!=='function')return;
 const main=document.getElementById('main');
 if(!main)return;
 let previousHeight=0;
 const emit=()=>{
  const height=Math.ceil(main.getBoundingClientRect().bottom+window.scrollY+12);
  if(height===previousHeight)return;
  previousHeight=height;
  window.parent.postMessage({type:'biosig-map-height',height},window.location.origin);
 };
 new ResizeObserver(emit).observe(main);
 document.addEventListener('toggle',emit,true);
 window.addEventListener('load',emit);
 requestAnimationFrame(emit);
})();
