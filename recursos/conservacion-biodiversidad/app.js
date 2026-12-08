'use strict';
// Lecturas y actividades locales: no requieren cuenta ni servicios externos.
const CASES={
  "cajas": {
    "eyebrow": "Estatal · Atlas, p. 22",
    "title": "Parque Nacional Cajas",
    "description": "Protege páramos, lagunas y bosques altoandinos vinculados con la regulación del agua y el abastecimiento de Cuenca. La gestión local participa mediante acuerdos institucionales.",
    "question": "¿Qué relación encuentras entre los ecosistemas del parque y el abastecimiento de agua?",
    "task": "Consulta las fichas de especies, el límite y las coberturas del suelo. Propón un indicador de conservación de humedales.",
    "source": "https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/",
    "sourceLabel": "Atlas SNAP 2026 · p. 22",
    "map": "../../map/index.html?area=HB01001",
    "mapLabel": "Abrir Parque Nacional Cajas en BioSIG"
  },
  "siete": {
    "eyebrow": "Autónomo descentralizado · Atlas, p. 89",
    "title": "Siete Iglesias",
    "description": "Conserva una transición entre páramos y bosques de montaña y nacientes asociadas al abastecimiento de agua. Es un ejemplo de gestión territorial por un GAD.",
    "question": "¿Qué responsabilidades tiene un gobierno local en la protección de las nacientes?",
    "task": "Consulta categoría, subsistema, ecosistemas y especies. Propón una medida de manejo.",
    "source": "https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/",
    "sourceLabel": "Atlas SNAP 2026 · p. 89",
    "map": "../../map/index.html?area=HB01051",
    "mapLabel": "Abrir Siete Iglesias en BioSIG"
  },
  "tambillo": {
    "eyebrow": "Comunitario · Atlas, p. 91",
    "title": "Tambillo",
    "description": "Sus bosques nublados y nacientes sustentan recursos hídricos y hábitats de especies andinas. El Atlas destaca la participación de la comunidad en su conservación.",
    "question": "¿Cómo pueden los acuerdos comunitarios contribuir al mantenimiento del bosque y del agua?",
    "task": "Examina el límite y las fichas de especies. Propón un indicador ecológico y uno de participación.",
    "source": "https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/",
    "sourceLabel": "Atlas SNAP 2026 · p. 91",
    "map": "../../map/index.html?area=HB01056",
    "mapLabel": "Abrir Tambillo en BioSIG"
  },
  "bellavista": {
    "eyebrow": "Privado · Atlas, p. 42",
    "title": "Bellavista–Tandayapa",
    "description": "Protege bosque nublado del Chocó Andino, epífitas, aves y mamíferos de montaña. La conservación privada aporta a la investigación y protección de hábitats.",
    "question": "¿Cómo contribuye una iniciativa privada a los objetivos nacionales de conservación?",
    "task": "Compara sus ecosistemas, coberturas y especies con otro subsistema. Identifica una acción de seguimiento.",
    "source": "https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/",
    "sourceLabel": "Atlas SNAP 2026 · p. 42",
    "map": "../../map/index.html?area=HB01059",
    "mapLabel": "Abrir Bellavista–Tandayapa en BioSIG"
  }
};
const QUIZ=[
 {id:'q1',prompt:'Antes de diseñar una práctica de campo en un área protegida, ¿qué lectura está mejor fundamentada?',options:['Usar solo una noticia reciente: resume todos los requisitos del lugar.','Relacionar el marco normativo con la declaratoria, el plan de manejo y los requisitos de la actividad.','Suponer que el polígono del mapa autoriza cualquier práctica educativa.'],answer:1,explanation:'Las fuentes resuelven preguntas diferentes: los derechos y responsabilidades, el régimen del área y las condiciones de una actividad. Un mapa localiza; una noticia informa. Ninguno reemplaza por sí solo los instrumentos aplicables.',source:'#tema-31'},
 {id:'q2',prompt:'¿Qué conjunto corresponde a los subsistemas previstos en el artículo 405 de la Constitución?',options:['Estatal, autónomo descentralizado, comunitario y privado.','Costa, Sierra, Amazonía y litoral.','Parque nacional, manglar, páramo y bosque.'],answer:0,explanation:'Los cuatro subsistemas se refieren a la organización del SNAP. Regiones, ecosistemas y categorías de manejo describen otras dimensiones; mezclarlos impide identificar responsabilidades.',source:'https://www.asambleanacional.gob.ec/es/contenido/constitucion-de-la-republica-del-ecuador'},
 {id:'q3',prompt:'Una institución municipal participa en el manejo de un parque nacional. ¿Qué puedes concluir solo con ese dato?',options:['Que la categoría pasa a ser reserva privada.','Que todo su territorio pertenece automáticamente al subsistema autónomo descentralizado.','Que existe participación institucional; debes consultar la declaratoria para identificar el subsistema.'],answer:2,explanation:'Categoría, subsistema y participación en la gestión son dimensiones relacionadas pero distintas. El caso de Cajas permite estudiar esta diferencia sin reclasificar un área a partir del nombre de una entidad colaboradora.',source:'#tema-32'},
 {id:'q4',prompt:'BioSIG muestra 78 fichas. ¿Cuál es la interpretación correcta?',options:['Es el total nacional actualizado del SNAP.','Es la selección continental y litoral utilizada por este recurso; el total nacional requiere una fuente específica.','Es el número de especies amenazadas del país.'],answer:1,explanation:'El conteo describe el conjunto de fichas del visor. Para comunicar una cifra nacional necesitas definir cobertura, fecha y fuente. El número de áreas tampoco equivale a riqueza de especies ni a efectividad de manejo.',source:'../../map/assets/protected-areas.geojson'},
 {id:'q5',prompt:'¿Qué acción corresponde principalmente a conservación in situ?',options:['Mantener tejidos vegetales en una colección de laboratorio.','Conservar semillas documentadas en una cámara.','Reducir una presión y recuperar hábitat nativo para sostener poblaciones e interacciones.'],answer:2,explanation:'La estrategia in situ actúa en el ambiente donde se mantienen los organismos y sus procesos. Las colecciones de semillas o tejidos son ejemplos ex situ. La elección depende del problema que se pretende resolver.',source:'https://www.cbd.int/convention/articles?a=cbd-08'},
 {id:'q6',prompt:'Un banco conserva semillas de una planta amenazada. ¿Qué conclusión es razonable?',options:['Existe un respaldo de material, pero todavía deben abordarse las amenazas de su hábitat.','El ecosistema original ya se ha recuperado.','La población silvestre ha aumentado aunque no se haya monitoreado.'],answer:0,explanation:'La conservación ex situ puede apoyar recuperación e investigación. Su resultado no demuestra por sí solo recuperación del ambiente ni crecimiento de poblaciones silvestres; esos resultados necesitan medidas y evidencias propias.',source:'https://www.cbd.int/convention/articles?a=cbd-09'},
 {id:'q7',prompt:'¿Por qué INIAP utiliza diferentes métodos de conservación del germoplasma?',options:['Porque la viabilidad no importa si las muestras tienen etiqueta.','Porque el comportamiento de las semillas y de otros materiales exige condiciones distintas.','Porque cualquier muestra se conserva igual con suficiente frío.'],answer:1,explanation:'La tolerancia a desecación y temperatura varía según el material. El banco describe semillas ortodoxas, colecciones de campo, cultivo in vitro y crioconservación. Seleccionar el método y comprobar viabilidad son parte de la conservación.',source:'https://bancogermoplasma.iniap.gob.ec/procesos/conservacion-ex-situ/'},
 {id:'q8',prompt:'En el caso didáctico del páramo, ¿qué propuesta combina mejor las estrategias?',options:['Guardar semillas y dar por solucionada la erosión.','Plantar la especie de crecimiento más rápido sin estudiar el sitio.','Reducir presiones, recuperar vegetación nativa, usar el vivero como apoyo y evaluar resultados con actores locales.'],answer:2,explanation:'La propuesta conecta la causa del deterioro con acciones sobre el hábitat y un respaldo de material. Incluye seguimiento y responsabilidades; el vivero tiene una función concreta dentro del plan, no reemplaza el trabajo en la cuenca.',source:'#tema-33'},
 {id:'q9',prompt:'¿Qué evidencia permite reconocer una participación comunitaria más sustantiva?',options:['Un registro de firmas, aunque el plan ya estuviera decidido.','La incorporación documentada de aportes, acuerdos sobre responsabilidades y un mecanismo para revisar desacuerdos.','Que una sola persona hable en nombre de todos sin verificar representación.'],answer:1,explanation:'La participación se relaciona con la capacidad de influir y revisar las decisiones. Es necesario conocer quién intervino, cómo se incorporaron aportes y cómo se devolverán resultados. El número de asistentes es una evidencia insuficiente por sí sola.',source:'#tema-34'},
 {id:'q10',prompt:'¿Qué diseño permite evaluar mejor una acción de conservación?',options:['Comparar indicadores antes y después, con métodos y esfuerzo compatibles, e interpretar otras posibles causas del cambio.','Contar únicamente cuántos talleres se realizaron.','Elegir una foto que muestre el paisaje más verde.'],answer:0,explanation:'Una evaluación necesita indicadores relacionados con el objetivo y registros comparables. Las actividades realizadas, la apariencia visual y los cambios ecológicos son evidencias diferentes. Explicar límites e hipótesis alternativas fortalece el argumento.',source:'#tema-34'}
];
const DECISIONS={
 strategy:{a:{ok:false,title:'El respaldo no recupera por sí solo la cuenca.',text:'Guardar semillas puede aportar material, pero no reduce la erosión ni restablece las interacciones del páramo. Vincula el vivero con acciones sobre las presiones y con indicadores del hábitat. La alternativa B presenta esa relación.'},b:{ok:true,title:'La estrategia conecta presión, acciones y evaluación.',text:'Reducir el deterioro y recuperar vegetación nativa atiende el hábitat; el vivero aporta un apoyo ex situ. El seguimiento debe comprobar resultados, y la participación local ayuda a acordar responsabilidades. Aún habría que precisar procedencia del material, métodos y condiciones del sitio.'},c:{ok:false,title:'La rapidez de crecimiento es un criterio insuficiente.',text:'Antes de elegir material hay que estudiar su compatibilidad con el ecosistema y el objetivo de recuperación. Crecer rápido no demuestra restauración. La alternativa B relaciona hábitat, apoyo ex situ y evaluación.'}},
 participation:{a:{ok:false,title:'La asistencia no demuestra influencia en las decisiones.',text:'Las firmas pueden documentar presencia, pero el plan ya cerrado impide construir el diagnóstico y revisar alternativas. La opción C incorpora acuerdos y devolución de resultados.'},b:{ok:false,title:'Una voz no representa automáticamente a todos los actores.',text:'Reconoce diversidad de usos, responsabilidades y perspectivas. Verifica representación y espacios para discutir desacuerdos. La opción C propone ese proceso compartido.'},c:{ok:true,title:'La propuesta permite construir y revisar acuerdos.',text:'El diagnóstico compartido y la devolución de resultados conectan conocimientos, responsabilidades y decisiones. Después debe documentarse cómo se incorporan aportes y cómo se resuelven desacuerdos; convocar una reunión es solo el comienzo.'}}
};
const STEP_HASHES=['#tema-31','#tema-33','#tema-34','#autoevaluacion'];
const STEP_LABELS=['Normas y SNAP','In situ y ex situ','Manejo participativo','Autoevaluación'];
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function destination(hash){
 let id;try{id=decodeURIComponent(String(hash||'').replace(/^#/,''));}catch{return null;}
 return id?document.getElementById(id):null;
}
function focusTarget(node,scroll=true){
 if(!node)return;
 if(typeof node.focus==='function')node.focus({preventScroll:true});
 if(scroll&&typeof node.scrollIntoView==='function')node.scrollIntoView({behavior:'auto',block:'start'});
}
function showStep(index,{focus=true,updateHash=true,hash=null}={}){
 const parsed=Number(index);if(!Number.isFinite(parsed))return;
 const n=Math.max(0,Math.min(3,Math.trunc(parsed)));
 $$('.station').forEach(panel=>{panel.hidden=Number(panel.dataset.panel)!==n;});
 $$('.step-button').forEach(button=>{const active=Number(button.dataset.step)===n;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
 $('#progress-label').textContent='Estación '+(n+1)+' de 4 · '+STEP_LABELS[n];
 $('.progress-track').setAttribute('aria-valuenow',String(n+1));
 $('#progress-fill').style.width=String((n+1)*25)+'%';
 const targetHash=hash||STEP_HASHES[n];
 if(updateHash&&window.location.hash!==targetHash)window.history.pushState({step:n},'',targetHash);
 if(focus)focusTarget(destination(targetHash)||destination(STEP_HASHES[n]));
}
function openHash({focus=true}={}){
 const target=destination(window.location.hash);
 if(!target){showStep(0,{focus:false,updateHash:false});return;}
 const panel=target.closest('.station');
 if(panel)showStep(panel.dataset.panel,{focus:false,updateHash:false});
 let ancestor=target;
 while(ancestor){if(ancestor.tagName==='DETAILS')ancestor.open=true;ancestor=ancestor.parentElement;}
 if(focus)focusTarget(target);
}
$$('[data-step]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();showStep(link.dataset.step,{hash:link.getAttribute('href')||null});}));
window.addEventListener('hashchange',()=>openHash());
window.addEventListener('popstate',()=>openHash());
if(window.location.hash){openHash({focus:false});const next=window.requestAnimationFrame||((fn)=>fn());next(()=>focusTarget(destination(window.location.hash)));}
else showStep(0,{focus:false,updateHash:false});

function renderCase(id){
 const item=CASES[id];if(!item)return;
 $$('[data-case]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.case===id)));
 const map=$('#case-map');if(map&&map.getAttribute('src')!==item.map)map.setAttribute('src',item.map);
 $('#case-detail').innerHTML='<span class="eyebrow">'+safe(item.eyebrow)+'</span><h4>'+safe(item.title)+'</h4><p>'+safe(item.description)+'</p><p><strong>Pregunta para investigar:</strong> '+safe(item.question)+'</p><p><strong>Tu propuesta:</strong> '+safe(item.task)+'</p><div class="case-links">'+(item.map?'<a class="action action-outline" href="'+safe(item.map)+'">'+safe(item.mapLabel)+'</a>':'')+'<a href="'+safe(item.source)+'" target="_blank" rel="noopener">'+safe(item.sourceLabel)+'</a></div>';
}
$$('[data-case]').forEach(button=>button.addEventListener('click',()=>renderCase(button.dataset.case)));


function wireDecision(formId,field,feedbackId){
 const form=document.getElementById(formId),feedback=document.getElementById(feedbackId);
 form.addEventListener('submit',event=>{
  event.preventDefault();const selected=new FormData(form).get(field);
  if(!selected){feedback.classList.add('needs-work');feedback.textContent='Selecciona una opción antes de comprobar tu argumento.';form.querySelector('input')?.focus();return;}
  const response=DECISIONS[field][selected];if(!response)return;
  feedback.classList.toggle('needs-work',!response.ok);
  feedback.innerHTML='<strong>'+safe(response.title)+'</strong><p>'+safe(response.text)+'</p>';
  focusTarget(feedback,false);
 });
 form.addEventListener('change',()=>{feedback.innerHTML='';feedback.classList.remove('needs-work');});
}
wireDecision('decision-form','strategy','decision-feedback');
wireDecision('participation-form','participation','participation-feedback');

function renderQuiz(){
 $('#quiz-questions').innerHTML=QUIZ.map((q,i)=>'<fieldset class="quiz-question" id="question-'+safe(q.id)+'"><legend>'+(i+1)+'. '+safe(q.prompt)+'</legend><div class="quiz-options">'+q.options.map((option,j)=>'<label class="option"><input type="radio" name="'+safe(q.id)+'" value="'+j+'"><span>'+safe(option)+'</span></label>').join('')+'</div></fieldset>').join('');
}
renderQuiz();
const quizForm=$('#quiz-form'),quizResult=$('#quiz-result');
quizForm.addEventListener('submit',event=>{
 event.preventDefault();const values=new FormData(quizForm);
 const missing=QUIZ.filter(q=>values.get(q.id)===null);
 QUIZ.forEach(q=>$('#question-'+q.id).classList.toggle('unanswered',values.get(q.id)===null));
 if(missing.length){
  quizResult.innerHTML='<h3>Faltan '+missing.length+' respuesta'+(missing.length===1?'':'s')+'</h3><p>Completa las diez preguntas para recibir la corrección. Tus respuestas seleccionadas se conservan.</p>';
  focusTarget(quizForm.querySelector('input[name="'+missing[0].id+'"]'));
  return;
 }
 let score=0;
 const details=QUIZ.map((q,i)=>{
  const chosen=Number(values.get(q.id)),correct=chosen===q.answer;if(correct)score++;
  const source=q.source.startsWith('#')?'<a href="'+safe(q.source)+'">Revisar la lectura</a>':'<a href="'+safe(q.source)+'" target="_blank" rel="noopener">Consultar la fuente</a>';
  return '<li><strong><span class="result-tag'+(correct?'':' review')+'">'+(correct?'Correcta':'Por revisar')+'</span>Pregunta '+(i+1)+'</strong><p>Tu respuesta: '+safe(q.options[chosen])+'</p>'+(!correct?'<p><strong>Respuesta mejor fundamentada:</strong> '+safe(q.options[q.answer])+'</p>':'')+'<p>'+safe(q.explanation)+'</p>'+source+'</li>';
 });
 const guidance=score===10?'Ahora explica una decisión con tus propias palabras.':score>=7?'Revisa los argumentos señalados y relaciona cada uno con el caso.':'Vuelve a las lecturas indicadas y contrasta las razones antes de intentarlo otra vez.';
 quizResult.innerHTML='<h3>Resultado: '+score+'/10</h3><p class="result-summary">'+safe(guidance)+'</p><p>La autoevaluación es formativa. La explicación de tu razonamiento completa lo que muestra la puntuación.</p><ol>'+details.join('')+'</ol>';
 focusTarget(quizResult);
});
quizForm.addEventListener('change',event=>{
 const field=event.target.name;if(field)$('#question-'+field)?.classList.remove('unanswered');
 if(quizResult.innerHTML)quizResult.innerHTML='<p>Has cambiado una respuesta. Vuelve a comprobar el cuestionario para actualizar la retroalimentación.</p>';
});
$('#quiz-reset').addEventListener('click',()=>{
 quizForm.reset();quizResult.innerHTML='';$$('.quiz-question').forEach(fieldset=>fieldset.classList.remove('unanswered'));
 quizForm.querySelector('input')?.focus();
});
$('#print-lesson').addEventListener('click',()=>window.print());
