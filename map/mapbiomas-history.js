(function(){
 'use strict';
 // La cartografía histórica tiene su propio apartado; el SIG SNAP no cambia.
 const params=new URLSearchParams(window.location.search);
 const requested=params.get('mapbiomas');
 if(requested==='2000'||requested==='2024'||requested==='compare'){
  const destination=new URL('mapbiomas.html',window.location.href);
  destination.searchParams.set('mapbiomas',requested);
  const area=params.get('area');
  if(area&&typeof PROTECTED_AREAS!=='undefined'&&PROTECTED_AREAS.features.some(f=>f.properties.id===area)){
   destination.searchParams.set('area',area);
  }
  window.location.replace(destination.href);
  return;
 }
 function insertLink(){
  const anchor=document.querySelector('.map-layout');
  if(!anchor||!anchor.parentNode||document.getElementById('mapbiomas-entry'))return;
  const section=document.createElement('section');
  section.id='mapbiomas-entry';
  section.className='mb-entry';
  section.setAttribute('aria-labelledby','mb-entry-title');
  section.innerHTML='<div><span class="mb-kicker">Apartado independiente · MapBiomas Ecuador</span>'
   +'<h3 id="mb-entry-title">Cambios de cobertura del suelo · 2000–2024</h3>'
   +'<p>Explora los mapas clasificados de ambos años en un visor propio, con comparador y leyenda junto al mapa. El mapa de áreas protegidas que estás utilizando se mantiene sin cambios.</p></div>'
   +'<a class="btn mb-entry-link" href="mapbiomas.html" target="_top">Abrir comparación temporal ↗</a>';
  anchor.insertAdjacentElement('afterend',section);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',insertLink,{once:true});
 else insertLink();
})();