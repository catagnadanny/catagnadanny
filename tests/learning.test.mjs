import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bibliography,photos,thesisSections} from '../data.js';
import {lessonFixture} from './lesson-dom.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const lessons=[
 {folder:'ecuador-megadiverso',title:'Ecuador, país megadiverso',chapter:2,firstQuestion:0,reset:'quiz-restart',question:q=>q.q,options:q=>q.a,answer:q=>q.c,explanation:q=>q.why},
 {folder:'conservacion-biodiversidad',title:'Conservación de la biodiversidad en el Ecuador',chapter:3,firstQuestion:1,reset:'quiz-reset',question:q=>q.prompt,options:q=>q.options,answer:q=>q.answer,explanation:q=>q.explanation}
];

function portalFixture(){
 const elements=new Map(),listeners=new Map(),redirects=[],loads=[];
 const element=key=>{if(!elements.has(key))elements.set(key,{innerHTML:'',setAttribute(){},removeAttribute(){},focus(){},classList:{remove(){},toggle(){return false;}}});return elements.get(key);};
 const location={hash:'#inicio',replace(url){redirects.push({method:'replace',url});},assign(url){redirects.push({method:'assign',url});}};
 const context=vm.createContext({bibliography,photos,thesisSections,console,URL,Date,location,window:{location,scrollTo(){},addEventListener(type,handler){listeners.set(type,handler);}},document:{querySelector:element,querySelectorAll:()=>[],addEventListener(){},title:''}});
 vm.runInContext(fs.readFileSync(path.join(root,'app.js'),'utf8').replace(/^import .*?;\n/,''),context);
 context.recordResources=(id,run)=>loads.push({id,run});
 vm.runInContext('loadResources=recordResources',context);
 return {context,redirects,loads,elements,navigate(hash){location.hash=hash;assert.ok(listeners.has('hashchange'),'El portal atiende navegación por hash');listeners.get('hashchange')();}};
}

test('El catálogo abre las dos lecciones locales sin cargar materiales administrados',()=>{
 const app=portalFixture();
 app.navigate('#unidades');
 const html=app.elements.get('main').innerHTML;
 assert.equal((html.match(/<article\b[^>]*class="[^"]*\bunit-card\b[^"]*"/g)||[]).length,2,'Se conservan exactamente los dos temas');
 for(const lesson of lessons){
  const url='/recursos/'+lesson.folder+'/index.html';
  assert.ok(html.includes('href="'+url+'"'),lesson.title+' está listo para abrir');
  for(let section=1;section<=4;section++)assert.ok(html.includes('href="'+url+'#tema-'+lesson.chapter+section+'"'),'Capítulo accesible desde el catálogo');
 }
 assert.equal(app.loads.length,0,'La entrada al aprendizaje no depende del catálogo remoto');
 assert.equal(app.redirects.length,0,'El catálogo sigue siendo una página de elección');
 assert.doesNotMatch(html,/Consultando los recursos|Aún no hay recursos publicados|El espacio está preparado para aprender/);
});

test('Las rutas legadas reemplazan la entrada de historial y los materiales quedan como opción separada',()=>{
 const app=portalFixture();
 for(const [index,lesson] of lessons.entries()){
  app.navigate('#unidad/'+(index+1));
  assert.deepEqual(app.redirects.at(-1),{method:'replace',url:'/recursos/'+lesson.folder+'/index.html'},'Volver no crea un bucle en la ruta legada');
 }
 assert.equal(app.loads.length,0,'Las rutas legadas no esperan a Supabase');
 for(const id of [1,2]){
  app.navigate('#materiales/'+id);
  assert.equal(String(app.loads.at(-1).id),String(id),'Se conserva el catálogo administrado del tema '+id);
  const html=app.elements.get('main').innerHTML;
  assert.match(html,/Materiales complementarios/i);
  assert.ok(html.includes('href="/recursos/'+lessons[id-1].folder+'/index.html"'),'La consulta opcional permite regresar a la lección');
 }
 const redirected=app.redirects.length,loaded=app.loads.length;
 for(const route of ['#unidad/9','#materiales/9']){app.navigate(route);assert.match(app.elements.get('main').innerHTML,/Sección no encontrada/);}
 assert.equal(app.redirects.length,redirected,'Los identificadores desconocidos no redirigen a otra lección');
 assert.equal(app.loads.length,loaded,'Los identificadores desconocidos no consultan datos');
});

function visiblePanels(fixture){return fixture.document.querySelectorAll('.station').filter(node=>!node.hidden).map(node=>Number(node.dataset.panel));}

for(const lesson of lessons){
 test(lesson.title+': los capítulos y la evaluación abren la estación correcta mediante enlace directo',()=>{
  const destinations=[['tema-'+lesson.chapter+'1',0],['tema-'+lesson.chapter+'2',0],['tema-'+lesson.chapter+'3',1],['tema-'+lesson.chapter+'4',2],['autoevaluacion',3]];
  for(const [id,panel] of destinations){
   const fixture=lessonFixture(root,lesson.folder,'#'+id),target=fixture.document.getElementById(id);
   assert.ok(target,'Existe el destino '+id);
   assert.deepEqual(visiblePanels(fixture),[panel],'Solo está visible la estación de '+id);
   assert.equal(target.closest('.station')?.hidden,false,'El título enlazado no queda dentro de contenido oculto');
   assert.equal(fixture.document.activeElement,target,'El foco llega al título enlazado: '+id);
   const active=fixture.document.querySelectorAll('.step-button').filter(node=>node.getAttribute('aria-current')==='step');
   assert.equal(active.length,1,'Una sola estación se anuncia como actual');
   assert.equal(Number(active[0].dataset.step),panel);
   assert.equal(fixture.networkCalls.length,0,'Los capítulos se cargan con recursos locales');
  }
  const unknown=lessonFixture(root,lesson.folder,'#capitulo-inexistente');
  assert.deepEqual(visiblePanels(unknown),[0],'Un fragmento desconocido deja disponible el comienzo');
 });

 test(lesson.title+': navegación, historial y regreso no pierden las respuestas',()=>{
  const fixture=lessonFixture(root,lesson.folder,'#tema-'+lesson.chapter+'1');
  fixture.answer('q'+lesson.firstQuestion,0);
  const button=fixture.document.querySelector('.step-button[data-step="2"]');
  assert.ok(button);button.click();
  assert.deepEqual(visiblePanels(fixture),[2]);
  assert.equal(fixture.window.location.hash,'#tema-'+lesson.chapter+'4');
  fixture.history.back();
  assert.equal(fixture.window.location.hash,'#tema-'+lesson.chapter+'1');
  assert.deepEqual(visiblePanels(fixture),[0],'Atrás recupera la estación anterior');
  fixture.window.navigate('#autoevaluacion');
  assert.deepEqual(visiblePanels(fixture),[3],'Cambiar el hash también abre la evaluación');
  assert.equal(fixture.document.querySelector('input[name="q'+lesson.firstQuestion+'"]')?.checked,true,'Las respuestas permanecen al cambiar de estación');
  const backLinks=fixture.document.querySelectorAll('a[href="../../#unidades"]');
  assert.ok(backLinks.length>0,'La lección regresa al catálogo de temas');
  assert.ok(!fixture.document.querySelectorAll('a').some(a=>/^\.\.\/\.\.\/#unidad\/[12]$/.test(a.href)),'Los regresos no reabren la misma lección por su ruta legada');
 });

 test(lesson.title+': las diez preguntas explican respuestas, rechazan envíos incompletos y se reinician',()=>{
  const fixture=lessonFixture(root,lesson.folder,'#autoevaluacion'),quiz=fixture.quiz();
  const result=fixture.document.getElementById('quiz-result'),form=fixture.document.getElementById('quiz-form');
  assert.equal(quiz.length,10,'La autoevaluación tiene diez preguntas');
  assert.equal(new Set(quiz.map(lesson.question)).size,10,'Las preguntas no están duplicadas');
  for(const [index,question] of quiz.entries()){
   const options=lesson.options(question),answer=lesson.answer(question);
   assert.ok(lesson.question(question)?.trim());
   assert.ok(Array.isArray(options)&&options.length>=2);
   assert.ok(Number.isInteger(answer)&&answer>=0&&answer<options.length,'Respuesta válida en pregunta '+(index+1));
   assert.ok(lesson.explanation(question)?.trim(),'Cada pregunta tiene una razón explicada');
   assert.equal(form.querySelectorAll('input[name="q'+(index+lesson.firstQuestion)+'"]').length,options.length,'Todas las opciones están disponibles');
  }
  fixture.answer('q'+lesson.firstQuestion,lesson.answer(quiz[0]));
  fixture.submit('quiz-form');
  assert.match(result.textContent,/faltan|completa|pendiente/i,'El estudiante conoce que faltan respuestas');
  assert.doesNotMatch(result.textContent,/\b\d+\s*\/\s*10(?!\d)/,'No se asigna puntuación a un envío incompleto');
  assert.equal(form.querySelectorAll('input:checked').length,1,'La respuesta ya marcada no se borra');
  assert.equal(fixture.document.activeElement?.name,'q'+(lesson.firstQuestion+1),'El foco lleva a la primera pregunta pendiente');
  for(const [index,question] of quiz.entries())fixture.answer('q'+(index+lesson.firstQuestion),(lesson.answer(question)+1)%lesson.options(question).length);
  fixture.submit('quiz-form');
  assert.match(result.textContent,/\b0\s*\/\s*10(?!\d)/,'Todas las respuestas incorrectas producen cero aciertos');
  for(const question of quiz)assert.ok(result.textContent.includes(lesson.explanation(question)),'Se explica cada error sin limitarse a marcarlo');
  for(const [index,question] of quiz.entries())fixture.answer('q'+(index+lesson.firstQuestion),lesson.answer(question));
  fixture.submit('quiz-form');
  assert.match(result.textContent,/\b10\s*\/\s*10(?!\d)/,'Las diez respuestas correctas se cuentan, incluidas las opciones de índice cero');
  for(const question of quiz)assert.ok(result.textContent.includes(lesson.explanation(question)),'Las respuestas correctas también se explican');
  fixture.document.getElementById(lesson.reset).click();
  assert.equal(form.querySelectorAll('input:checked').length,0,'Reiniciar borra las respuestas');
  assert.equal(result.textContent.trim(),'','Reiniciar borra la puntuación y las explicaciones anteriores');
  assert.deepEqual(visiblePanels(fixture),[3],'Reiniciar conserva la estación de evaluación');
  assert.equal(fixture.document.activeElement,form.querySelector('input'),'El foco vuelve al comienzo de la autoevaluación');
  assert.equal(fixture.networkCalls.length,0,'Responder y reiniciar no requieren conexión ni registran respuestas en un servidor');
 });

 test(lesson.title+': los recursos, destinos internos y fuentes están disponibles desde la página local',()=>{
  const fixture=lessonFixture(root,lesson.folder),directory=path.join(root,'recursos',lesson.folder);
  assert.equal(fixture.document.querySelector('html').getAttribute('lang'),'es');
  assert.match(fixture.document.querySelector('meta[name="viewport"]').getAttribute('content'),/width=device-width/);
  assert.equal(fixture.document.querySelectorAll('.station').length,4);
  const ids=fixture.document.querySelectorAll('[id]').map(node=>node.id);
  assert.equal(ids.length,new Set(ids).size,'Los destinos tienen identificadores únicos');
  let sources=0;
  for(const element of fixture.document.querySelectorAll('a[href],img[src],script[src],link[href]')){
   const value=element.getAttribute('src')||element.getAttribute('href');
   if(!value||/^(?:mailto:|tel:|data:)/.test(value))continue;
   const url=new URL(value,fixture.window.location);
   if(url.origin!==fixture.window.location.origin){
    assert.ok(['http:','https:'].includes(url.protocol),'Las fuentes usan enlaces web');
    if(element.tagName==='A'){sources++;if(element.getAttribute('target')==='_blank')assert.ok((element.getAttribute('rel')||'').split(/\s+/).includes('noopener'),'Las fuentes externas se abren de forma segura');}
    continue;
   }
   const target=path.join(root,decodeURIComponent(url.pathname));
   assert.ok(fs.existsSync(target),'Existe el recurso enlazado: '+value);
   if(url.pathname===fixture.window.location.pathname&&url.hash)assert.ok(fixture.document.getElementById(decodeURIComponent(url.hash.slice(1))),'El enlace interno tiene destino: '+value);
  }
  assert.ok(sources>=3,'La lección ofrece fuentes para contrastar el contenido');
  assert.ok(fs.existsSync(path.join(directory,'ficha-de-trabajo.html')),'La ficha imprimible abre sin un editor de Markdown');
  const worksheet=fs.readFileSync(path.join(directory,'ficha-de-trabajo.html'),'utf8');
  assert.match(worksheet,/print|imprim/i,'La ficha ofrece una presentación para imprimir');
 });
}
