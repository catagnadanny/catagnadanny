'use strict';
// Recurso autónomo; utiliza las fichas y los atributos existentes en BioSIG.
const CASES={
  HB01002:{name:'Cotopaxi',topic:'Páramo de alta montaña',question:'¿Por qué los suelos del páramo son relevantes para las cuencas de agua?',page:21},
  HB01009:{name:'Yasuní',topic:'Bosque húmedo amazónico',question:'¿Por qué un inventario de especies no es equivalente a una medición de abundancia de poblaciones?',page:25},
  HB01005:{name:'Machalilla',topic:'Bosque seco y ambientes marinos',question:'¿Qué conectividad existe entre la costa, las islas y los organismos migratorios?',page:23},
  HB01001:{name:'Cajas',topic:'Páramos y humedales altoandinos',question:'¿Cómo se relacionan las lagunas glaciares con el suministro de agua a Cuenca?',page:22}
};
const QUIZ=[
  {q:'¿Cuál afirmación expresa mejor la biodiversidad del Ecuador?',a:['Se puede medir únicamente contando áreas protegidas.','Incluye variabilidad de especies, genes y ecosistemas, que requieren evidencias específicas.','Todas las regiones deben tener el mismo número de especies.'],c:1,why:'La biodiversidad incluye distintos niveles; el número de polígonos no representa por sí mismo riqueza de especies.'},
  {q:'¿Qué área de los casos conecta bosques secos costeros con ambientes marinos?',a:['Parque Nacional Cajas.','Parque Nacional Machalilla.','Parque Nacional Cotopaxi.'],c:1,why:'Machalilla conserva bosque seco y áreas marinas; la descripción está documentada en el Atlas SNAP, p. 23.'},
  {q:'¿Qué evidencia permite evaluar un cambio poblacional entre 2005 y 2025?',a:['Dos censos o campañas con territorio, indicador y metodología comparables.','Una foto satelital de un solo año.','La superficie del polígono de un área protegida.'],c:0,why:'La comparación biológica exige registros fechados y métodos consistentes. La presencia de verde o el tamaño del área no cuantifican poblaciones.'},
  {q:'¿Qué función destaca en los páramos y humedales del Parque Nacional Cajas?',a:['Regular el agua que alimenta cuencas cercanas.','Producir corrientes oceánicas.','Garantizar que desaparezcan todas las amenazas ambientales.'],c:0,why:'Los humedales y suelos altoandinos ayudan a almacenar y regular agua; Atlas SNAP 2026, p. 22.'},
  {q:'¿Cuál es la interpretación correcta del endemismo?',a:['Una especie endémica siempre tiene muchos individuos.','Toda especie endémica vive únicamente en reservas marinas.','Su distribución natural está restringida a un área geográfica determinada.'],c:2,why:'Endemismo es una característica de distribución; para determinar estado de amenaza y tamaño poblacional se requieren otros datos.'}
,
  {q:'¿Qué factores contribuyen a crear ambientes tan distintos en el Ecuador?',a:['La combinación de altitud, lluvia, temperatura, suelo y agua.','Que todas las regiones tienen la misma temperatura.','La extensión de los polígonos SNAP, sin considerar el clima.'],c:0,why:'Los Andes, el clima y las condiciones locales modifican los hábitats de la Costa, Sierra, Amazonía y litoral.'},
  {q:'¿Cuál relación entre flora y agua está correctamente planteada?',a:['Todos los bosques garantizan un caudal constante sin importar el clima.','Los suelos, humedales y plantas pueden influir en infiltración, retención y escorrentía.','Una planta endémica demuestra automáticamente que un río es potable.'],c:1,why:'La regulación hídrica depende de vegetación, suelos, lluvia, relieve y usos del territorio; no puede inferirse calidad del agua solo por una fotografía.'},
  {q:'¿Qué diferencia hay entre una especie nativa y una endémica?',a:['Son exactamente lo mismo.','Toda especie nativa está amenazada.','Una especie endémica está restringida naturalmente a una región, mientras una nativa puede vivir naturalmente en varias.'],c:2,why:'Endemismo se refiere a la distribución geográfica natural; amenaza y abundancia requieren evaluaciones independientes.'},
  {q:'¿Qué función ecológica cumple un manglar?',a:['Puede retener sedimentos y ofrecer zonas de refugio a fauna acuática.','Solo funciona como un borde turístico sin interacciones ecológicas.','Demuestra que todas las especies marinas están dentro de la reserva.'],c:0,why:'Los manglares conectan mar y tierra mediante retención de sedimentos, protección costera y hábitats para peces y crustáceos.'},
  {q:'Si WCS no detecta una especie en un recorrido, ¿qué es lo científicamente correcto?',a:['Se confirma su extinción global.','Debe analizarse el esfuerzo de muestreo y repetir registros antes de atribuir una desaparición.','Se deduce que todas las poblaciones de Yasuní se redujeron por igual.'],c:1,why:'No detectar individuos en una campaña no demuestra extinción; el estudio WCS se refiere a un sector y a un esfuerzo de observación determinados.'}

];
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const STEP_TARGETS=['tema-21','tema-23','tema-24','autoevaluacion'];
function showStep(index){
  const value=Number(index);
  const n=Number.isFinite(value)?Math.min(3,Math.max(0,Math.trunc(value))):0;
  $$('.station').forEach((node,i)=>node.hidden=i!==n);
  $$('.step-button').forEach((button,i)=>{
    button.classList.toggle('active',i===n);
    if(i===n)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  $('#progress-label').textContent='Estación '+(n+1)+' de 4';
  $('.progress-track').setAttribute('aria-valuenow',String(n+1));
  $('#progress-fill').style.width=String((n+1)*25)+'%';
  return n;
}
function syncLocation({focus=true,scroll=true}={}){
  let id='';
  try{id=decodeURIComponent(window.location.hash.slice(1));}catch{return;}
  const target=document.getElementById(id||'resource-title');
  if(!target)return;
  const station=target.closest('.station');
  if(station)showStep(station.dataset.panel);
  else if(!id)showStep(0);
  // A heading inside the teaching notes must be visible before receiving focus.
  for(let parent=target.parentElement;parent;parent=parent.parentElement){
    if(parent.tagName==='DETAILS')parent.open=true;
  }
  if(focus){
    if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
  }
  if(scroll)target.scrollIntoView({behavior:'auto',block:'start'});
}
function navigateTo(hash){
  if(window.location.hash!==hash)window.history.pushState(null,'',hash);
  syncLocation();
}
function goStep(index){
  const value=Number(index);
  const n=Number.isFinite(value)?Math.min(3,Math.max(0,Math.trunc(value))):0;
  navigateTo('#'+STEP_TARGETS[n]);
}
$$('[data-step]').forEach(control=>control.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  goStep(control.dataset.step);
}));
$$('a[href^="#"]:not([data-step])').forEach(link=>link.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  navigateTo(link.getAttribute('href'));
}));
window.addEventListener('hashchange',()=>syncLocation());
window.addEventListener('popstate',()=>syncLocation());
if('scrollRestoration' in window.history)window.history.scrollRestoration='manual';

function areaProfile(id){
  const selected=CASES[id];if(!selected)return;
  const source=(typeof PROTECTED_AREAS!=='undefined'&&PROTECTED_AREAS.features||[]).find(f=>f.properties.id===id);
  const atlas=typeof ATLAS_PROFILES!=='undefined'?ATLAS_PROFILES[id]:null;
  if(!source||!atlas){$('#area-explainer').textContent='No fue posible cargar la ficha cartográfica. Consulta el Atlas mediante el enlace de fuentes.';return;}
  const p=source.properties;
  const hectares=Number(p.hectares).toLocaleString('es-EC',{minimumFractionDigits:2,maximumFractionDigits:2});
  $('#area-explainer').innerHTML='<span class="eyebrow">FICHA TERRITORIAL · ATLAS PÁGINA '+Number(atlas.page)+'</span>'
    +'<h3 class="selected-area-name">'+safe(p.name)+'</h3><div class="area-facts">'
    +'<span>'+safe(p.category)+'</span><span>Ambiente de la capa: '+safe(p.environment)+'</span><span>'+safe(hectares)+' ha · IDE Ambiente</span>'
    +'</div><p class="area-summary">'+safe(atlas.description)+'</p>'
    +'<p><strong>Pregunta para investigar:</strong> '+safe(selected.question)+'</p>'
    +'<div class="area-actions"><a class="action action-primary" href="../../map/index.html?area='+encodeURIComponent(id)+'" target="_blank" rel="noopener">Localizar en el mapa SIG ↗</a><span class="area-source">Fuente: Atlas SNAP 2026, página '+Number(atlas.page)+'; superficie de la capa IDE.</span></div>';
  $$('[data-area]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.area===id)));
  $('#area-explainer').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});
}
$$('[data-area]').forEach(button=>button.addEventListener('click',()=>areaProfile(button.dataset.area)));

const keyMap={m1:['HB01009','Bosque húmedo tropical en Yasuní (Atlas, p. 25).'],m2:['HB01001','Lagunas, páramos y bosques altoandinos en Cajas (Atlas, p. 22).'],m3:['HB01005','Bosque seco y ecosistemas marinos en Machalilla (Atlas, p. 23).'],m4:['HB01002','Volcán y páramos del Cotopaxi (Atlas, p. 21).']};
$('#matching-form').addEventListener('submit',event=>{
 event.preventDefault();
 const values=new FormData(event.currentTarget);
 const feedback=$('#matching-feedback');
 const missing=Object.keys(keyMap).find(k=>!values.get(k));
 if(missing){feedback.classList.add('needs-work');feedback.textContent='Completa las cuatro relaciones antes de comprobar.';event.currentTarget.querySelector('[name="'+missing+'"]')?.focus();return}
 let correct=0;
 const details=Object.entries(keyMap).map(([key,[answer,why]],index)=>{
  const ok=values.get(key)===answer;if(ok)correct++;
  return '<li><strong>Relación '+(index+1)+': '+(ok?'correcta':'por revisar')+'.</strong> '+safe(why)+'</li>';
 });
 feedback.classList.toggle('needs-work',correct<4);
 feedback.innerHTML='<strong>'+correct+'/4 relaciones correctas.</strong><ul>'+details.join('')+'</ul>';
});
$('#scenario-form').addEventListener('submit',event=>{
 event.preventDefault();
 const value=new FormData(event.currentTarget).get('scenario');
 const feedback=$('#scenario-feedback');
 if(!value){feedback.classList.add('needs-work');feedback.textContent='Selecciona una interpretación antes de comprobar.';event.currentTarget.querySelector('input')?.focus();return}
 const ok=value==='b';
 feedback.classList.toggle('needs-work',!ok);
 feedback.innerHTML='<strong>'+(ok?'Interpretación justificada.':'Esta conclusión excede la evidencia disponible.')+'</strong> La respuesta mejor respaldada es revisar fechas, condiciones de toma, escala y series biológicas comparables. Una diferencia visual es un indicio, no una cifra de pérdida ni de recuperación de especies.';
});

function renderQuiz(){
 $('#quiz-questions').innerHTML=QUIZ.map((q,i)=>
  '<fieldset class="quiz-question"><legend>'+(i+1)+'. '+safe(q.q)+'</legend><div role="group" aria-label="Opciones pregunta '+(i+1)+'">'
  +q.a.map((option,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"><span>'+safe(option)+'</span></label>').join('')
  +'</div></fieldset>').join('');
}
renderQuiz();
$('#quiz-form').addEventListener('submit',event=>{
 event.preventDefault();
 const values=new FormData(event.currentTarget);
 const missing=QUIZ.findIndex((_,i)=>values.get('q'+i)===null);
 if(missing!==-1){
   $('#quiz-result').innerHTML='<h3>Faltan respuestas</h3><p>Completa las diez preguntas para obtener tu retroalimentación.</p>';
   event.currentTarget.querySelector('[name="q'+missing+'"]')?.focus();
   return;
 }
 let total=0;
 const explanations=QUIZ.map((q,i)=>{
   const selected=Number(values.get('q'+i)),ok=selected===q.c;
   if(ok)total++;
   return '<li><strong>Pregunta '+(i+1)+': '+(ok?'correcta':'por revisar')+'.</strong> '+safe(q.why)+'</li>';
 });
 const badge=total===10?'Excelente razonamiento territorial.':total>=7?'Buen dominio de los conceptos.':'Revisa las explicaciones y vuelve a intentarlo.';
 $('#quiz-result').innerHTML='<h3>Resultado: '+total+'/10</h3><p><strong>'+safe(badge)+'</strong> La autoevaluación es formativa y no registra datos personales ni notas.</p>'
   +'<ol>'+explanations.join('')+'</ol><p>Para profundizar, compara dos áreas en el mapa y consulta las Guías 2A y 2B.</p>';
 $('#quiz-result').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});
});
$('#quiz-restart').addEventListener('click',()=>{
 $('#quiz-form').reset();$('#quiz-result').innerHTML='';$('#quiz-form').querySelector('input')?.focus();
});

// Open direct chapter links after the forms have been initialized.
syncLocation({focus:Boolean(window.location.hash),scroll:Boolean(window.location.hash)});
