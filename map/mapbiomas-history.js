(function(){
 'use strict';
 const params=new URLSearchParams(window.location.search);
 const requested=params.get('mapbiomas');
 if(['2000','2005','2010','2015','2020','2024','2025','compare'].includes(requested)||params.has('from')||params.has('to')){
  const destination=new URL('mapbiomas.html',window.location.href);
  for(const k of ['mapbiomas','from','to','mode','area'])if(params.has(k))destination.searchParams.set(k,params.get(k));
  window.location.replace(destination.href);return;
 }
 // MapBiomas conserva su página independiente y los enlaces históricos; no se inserta una tarjeta en el SIG.
})();
