/* Fondos compartidos por los dos visores Leaflet de BioSIG. */
(function () {
 'use strict';
 const styles = {
  positron: 'https://tiles.openfreemap.org/styles/positron',
  liberty: 'https://tiles.openfreemap.org/styles/liberty'
 };
 const osm = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
 const credits = '<a href="https://openfreemap.org/">OpenFreeMap</a> · ' +
  '<a href="https://openmaptiles.org/">&copy; OpenMapTiles</a> · Datos de ' + osm;
 const glDist = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.15.0/dist/';
 const adapter = 'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.3/leaflet-maplibre-gl.js';
 let library;

 function topographic() {
  return L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
   subdomains: 'abc', maxNativeZoom: 17, maxZoom: 19,
   attribution: 'Datos ' + osm + ' · SRTM · &copy; <a href="https://opentopomap.org/">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA</a>)'
  });
 }

 function asset(url, css = false) {
  return new Promise((resolve, reject) => {
   const tag = document.createElement(css ? 'link' : 'script');
   if (css) { tag.rel = 'stylesheet'; tag.href = url; }
   else { tag.src = url; tag.async = true; }
   tag.onload = resolve;
   tag.onerror = () => { tag.remove(); reject(new Error('No se pudo cargar ' + url)); };
   document.head.appendChild(tag);
  });
 }

 // Cargar MapLibre solo para los estilos vectoriales, sin bloquear el mapa local.
 function loadLibrary() {
  if (!library) {
   library = (async () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) throw new Error('WebGL 2 no disponible');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    await Promise.all([
     asset(glDist + 'maplibre-gl.css', true),
     window.maplibregl ? Promise.resolve() : asset(glDist + 'maplibre-gl.js')
    ]);
    if (!L.maplibreGL) await asset(adapter);
   })().catch(error => { library = null; throw error; });
  }
  return library;
 }

 function vectors(map) {
  let active;
  function clear() {
   const old = active;
   active = null;
   if (!old) return;
   old.stopTimer();
   if (old.layer && map.hasLayer(old.layer)) map.removeLayer(old.layer);
  }
  function show(type, ready, fallback) {
   clear();
   const request = {};
   active = request;
   const fail = () => {
    if (active !== request) return;
    clear();
    fallback();
   };
   // Las pestañas en segundo plano pueden suspender el dibujo del mapa.
   function schedule() {
    clearTimeout(request.timer);
    if (!document.hidden) request.timer = setTimeout(fail, 30000);
   }
   request.stopTimer = () => {
    clearTimeout(request.timer);
    document.removeEventListener('visibilitychange', schedule);
   };
   document.addEventListener('visibilitychange', schedule);
   schedule();
   loadLibrary().then(() => {
    // Una selección más reciente siempre tiene prioridad.
    if (active !== request) return;
    const layer = L.maplibreGL({
     style: styles[type], pane: 'tilePane', interactive: false,
     attributionControl: {customAttribution: credits}
    });
    request.layer = layer;
    // Si el dispositivo se queda sin contexto gráfico durante el inicio,
    // Leaflet también debe poder retirar la capa a medio construir.
    const remove = layer.onRemove;
    layer.onRemove = function (owner) {
     if (this.getMaplibreMap()) remove.call(this, owner);
     else this.getContainer()?.remove();
    };
    layer.addTo(map);
    const container = layer.getContainer();
    container.style.pointerEvents = 'none';
    container.setAttribute('aria-hidden', 'true');
    const gl = layer.getMaplibreMap();
    gl.once('load', () => {
     if (active !== request) return;
     request.stopTimer();
     ready();
    });
    gl.on('error', event => {
     // Evitar perder el fondo entero si solo falla una tesela o un icono.
     if (!event.tile && !event.sourceId && !gl.getStyle()?.layers?.length) fail();
    });
    gl.once('webglcontextlost', fail);
   }).catch(fail);
  }
  map.on('unload', clear);
  return {show, clear};
 }

 window.BioSIGBasemaps = Object.freeze({topographic, vectors, isVector: type => Object.hasOwn(styles, type)});
})();
