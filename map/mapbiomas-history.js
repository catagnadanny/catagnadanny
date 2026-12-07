(function(){
 'use strict';
 const params=new URLSearchParams(window.location.search);
 const requested=params.get('mapbiomas');
 if(['2000','2005','2010','2015','2020','2024','2025','compare'].includes(requested)||params.has('from')||params.has('to')){
  const destination=new URL('mapbiomas.html',window.location.href);
  for(const k of ['mapbiomas','from','to','mode','area'])if(params.has(k))destination.searchParams.set(k,params.get(k));
  window.location.replace(destination.href);return;
 }
 function insertLink(){
  const anchor=document.querySelector('.map-layout');
  if(!anchor||!anchor.parentNode||document.getElementById('mapbiomas-entry'))return;
  const section=document.createElement('section');section.id='mapbiomas-entry';section.className='mb-entry';section.setAttribute('aria-labelledby','mb-entry-title');
  section.innerHTML='<div><span class="mb-kicker">Apartado independiente · MapBiomas Ecuador</span><h3 id="mb-entry-title">Evolución de la cobertura del suelo · 2000–2025</h3><p>Compara seis cortes temporales, activa o desactiva categorías y localiza las áreas protegidas. El mapa SNAP se mantiene sin cambios.</p></div><a class="btn mb-entry-link" href="mapbiomas.html" target="_top">Abrir comparación temporal ↗</a>';
  anchor.insertAdjacentElement('afterend',section);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',insertLink,{once:true});else insertLink();
})();
