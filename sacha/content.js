// Curated content only. No generated URLs, remote requests or executable input.
export const destinations = Object.freeze({
  mapa: 'https://catagnadanny.vercel.app/map/index.html',
  mapbiomas: 'https://catagnadanny.vercel.app/map/mapbiomas.html',
  guia2a: 'https://catagnadanny.vercel.app/map/guias/guia-2A.html',
  guia2b: 'https://catagnadanny.vercel.app/map/guias/guia-2B.html',
  recursos: 'https://catagnadanny.vercel.app/#unidades'
});
export const topics = Object.freeze([
  {id:'biodiversidad', label:'¿Qué es la biodiversidad?', words:['biodiversidad','diversidad','especies'], text:'La biodiversidad comprende la variedad de seres vivos, sus diferencias genéticas y los ecosistemas de los que forman parte. Compara dos ambientes: ¿qué condiciones podrían explicar las diferencias entre sus especies?', link:'recursos'},
  {id:'mapa', label:'Explorar el mapa', words:['mapa','sig','area','areas','protegida','protegidas'], text:'Busca un área protegida por su nombre. Consulta su ficha y los datos cartográficos; registra la fuente, la fecha y la escala. Puedes pulsar + Comparar para estudiar dos territorios. Un límite en el mapa no demuestra por sí solo el estado de conservación.', link:'mapa'},
  {id:'guia2a', label:'Guía 2A · Territorio y fauna', words:['2a','fauna'], text:'Elige dos áreas protegidas y plantea una hipótesis sobre sus diferencias ambientales. Compara los territorios y una especie de fauna por área. Distingue lo observado de lo supuesto y verifica el alcance espacial de cada fuente. Cierra con una explicación de 200–300 palabras.', link:'guia2a'},
  {id:'guia2b', label:'Guía 2B · Flora y agua', words:['2b','flora','agua'], text:'Elige un área y observa su interior, borde y exterior. Consulta las fichas de biodiversidad y relaciona flora, agua y señales de presión territorial. Separa observaciones e hipótesis: una imagen no demuestra por sí sola la causa de un cambio. Sigue las matrices y preguntas de la guía.', link:'guia2b'},
  {id:'mapbiomas', label:'Comparar con MapBiomas', words:['mapbiomas','cobertura','2000','2025'], text:'En MapBiomas compara la cobertura de 2000 y 2025 para el mismo territorio. Lee la leyenda y registra fuente, fechas y escala. Un cambio de clase es una señal que debes contrastar; no demuestra automáticamente su causa ni pérdida de biodiversidad.', link:'mapbiomas'},
  {id:'conservacion', label:'Pensar la conservación', words:['conservacion','conservar','amenaza'], text:'Conservar implica cuidar especies, hábitats y procesos ecológicos. Propón una acción para el territorio que estudias y justifícala con evidencia. ¿Qué dato te falta y cómo comprobarías si la acción funciona?', link:'recursos'}
]);
export const fallback = Object.freeze({text:'Todavía no tengo una respuesta preparada para esa pregunta. Puedo orientarte sobre biodiversidad, mapa, conservación, MapBiomas y guías 2A y 2B. Elige un tema; para otras dudas, consulta a tu docente.'});
export function answer(input) {
  if (typeof input !== 'string' || input.length > 500) return fallback;
  const words = input.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g) || [];
  // Specific activities take precedence over generic terms such as "mapa".
  return ['guia2a','guia2b','mapbiomas','conservacion','mapa','biodiversidad']
    .map(id=>topics.find(topic=>topic.id===id)).find(topic=>topic.words.some(word=>words.includes(word))) || fallback;
}
export function safeDestination(key) {
  return Object.hasOwn(destinations, key) ? destinations[key] : null;
}
