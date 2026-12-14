import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {once} from 'node:events';
import {answer,topics,destinations,safeDestination,fallback} from '../sacha/content.js';
import {createPreviewServer} from '../sacha/serve.mjs';
const root=new URL('../',import.meta.url);
test('Sacha responde con temas preparados, prioridades y fallback',()=>{
  assert.equal(answer('ÁREAS protegidas').id,'mapa');
  assert.equal(answer('mapa para la guía 2A').id,'guia2a');
  assert.equal(answer('agua en guía 2B').id,'guia2b');
  assert.equal(answer('cobertura MapBiomas').id,'mapbiomas');
  for(const input of ['hola desconocido','<script>alert(1)</script>','javascript:alert(1)',null,'x'.repeat(501)])assert.equal(answer(input),fallback);
});
test('Enlaces limitados a destinos de BioSIG existentes en el repositorio',()=>{
  for(const topic of topics){const url=new URL(safeDestination(topic.link));assert.equal(url.origin,'https://catagnadanny.vercel.app');assert.ok(existsSync(new URL(url.pathname==='/'?'index.html':url.pathname.slice(1),root)));}
  for(const value of ['__proto__','constructor','https://evil.example','javascript:alert(1)',undefined])assert.equal(safeDestination(value),null);
});
function harness({storageBlocked=false,disabled=false,voices=[],speechAvailable=true}={}){
  const elements=new Map(),events={},windowEvents={},utterances=[],storage=new Map(disabled?[['biosig.sacha.disabled.v1','1']]:[]);
  const element=id=>{if(!elements.has(id))elements.set(id,{id,hidden:['closed','destination','question-form','voice-controls','disable','close','minimize'].includes(id),value:'',checked:false,disabled:false,dataset:{},textContent:'Hola, soy Sacha.',children:[],listeners:{},addEventListener(name,fn){this.listeners[name]=fn;},setAttribute(name,value){this[name]=value;},removeAttribute(name){delete this[name];},focus(){this.focused=true;},append(child){this.children.push(child);},replaceChildren(){this.children=[];}});return elements.get(id);};
  let cancelled=0;
  const synth={getVoices:()=>voices,cancel(){cancelled++;},speak(u){utterances.push(u);},addEventListener(){}};
  const window={addEventListener:(name,fn)=>windowEvents[name]=fn,...(speechAvailable?{speechSynthesis:synth,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}}:{})};
  const mountConversation=({respond})=>{element('question-form').addEventListener('submit',event=>{event.preventDefault();respond(null,element('question').value);});return {reset(){},cancel(){},resume(){},choose(result){respond(result);}};};
  const createRemoteVoice=()=>({stop(){},available:false,speak(){}});
  const context=vm.createContext({answer,topics,safeDestination,mountConversation,createRemoteVoice,window,document:{getElementById:element,createElement:()=>({type:'',textContent:'',addEventListener(name,fn){this[name]=fn;}}),addEventListener:(name,fn)=>events[name]=fn},localStorage:{getItem:key=>{if(storageBlocked)throw Error();return storage.get(key);},setItem:(key,value)=>{if(storageBlocked)throw Error();storage.set(key,value);},removeItem:key=>{if(storageBlocked)throw Error();storage.delete(key);}},setTimeout:()=>1,clearTimeout(){}});
  vm.runInContext(readFileSync(new URL('../sacha/app.js',import.meta.url),'utf8').replace(/^import .*\n/gm,''),context);
  return {el:element,storage,events,windowEvents,utterances,get cancelled(){return cancelled;},click:id=>element(id).listeners.click(),change:id=>element(id).listeners.change(),submit:input=>{element('question').value=input;element('question-form').listeners.submit({preventDefault(){}});}};
}
test('Sin permiso no habla; voz local, cancelación y eventos tardíos seguros',()=>{
  const h=harness({voices:[{lang:'es-EC',localService:true}]});h.submit('guía 2A');assert.equal(h.utterances.length,0);
  h.el('voice').checked=true;h.change('voice');h.click('read');assert.equal(h.utterances.length,1);
  const old=h.utterances[0];old.onstart();assert.equal(h.el('character').dataset.state,'speaking');
  h.click('close');assert.equal(h.el('panel').hidden,true);assert.equal(h.el('voice').checked,false);
  old.onstart();assert.equal(h.el('character').dataset.state,'idle');assert.ok(h.cancelled>0);
});
test('Voces remotas o API ausente conservan texto sin emitir audio',()=>{
  for(const options of [{voices:[{lang:'es-ES',localService:false}]},{speechAvailable:false}]){const h=harness(options);h.el('voice').checked=true;h.change('voice');h.submit('mapbiomas');assert.equal(h.utterances.length,0);assert.equal(h.el('read').disabled,true);assert.match(h.el('reply').textContent,/2000 y 2025/);}
});
test('Desactivar persiste, reactivar limpia preferencia y no restaura consentimiento',()=>{
  const h=harness();h.click('disable');assert.equal(h.storage.get('biosig.sacha.disabled.v1'),'1');assert.equal(h.el('closed').hidden,false);
  h.click('reopen');assert.equal(h.storage.size,0);assert.equal(h.el('panel').hidden,false);assert.equal(h.el('voice').checked,false);
  const restored=harness({disabled:true});assert.equal(restored.el('panel').hidden,true);
  const blocked=harness({storageBlocked:true});blocked.click('disable');assert.match(blocked.el('closed-message').textContent,/no permite guardar/);
});
test('Minimizar, Escape, escucha por texto, links y fallback funcionan',()=>{
  const h=harness();h.el('question').value='mapa';h.el('question').listeners.input();assert.equal(h.el('character').dataset.state,'listening');
  h.submit('mapa');assert.equal(h.el('destination').href,destinations.mapa);
  h.submit('<img src=x onerror=alert(1)>');assert.equal(h.el('reply').textContent,fallback.text);assert.equal(h.el('destination').hidden,true);assert.equal(h.el('destination').href,undefined);
  h.click('minimize');assert.equal(h.el('panel').hidden,true);assert.equal(h.el('minimize')['aria-expanded'],'false');h.click('minimize');assert.equal(h.el('panel').hidden,false);
  h.events.keydown({key:'Escape'});assert.equal(h.el('closed').hidden,false);
});
test('Interfaz sin ejecución dinámica, micrófono ni HTML inyectado',()=>{
  for(const name of ['app.js','content.js']){const code=readFileSync(new URL('../sacha/'+name,import.meta.url),'utf8');assert.doesNotMatch(code,/\bfetch\s*\(|XMLHttpRequest|WebSocket|\beval\s*\(|new Function|innerHTML|outerHTML|getUserMedia|SpeechRecognition|document\.cookie/);}
  const html=readFileSync(new URL('../sacha/index.html',import.meta.url),'utf8');assert.match(html,/connect-src 'self'/);assert.match(html,/<noscript>/);assert.match(html,/aria-live="polite"/);
  assert.match(readFileSync(new URL('../sacha/styles.css',import.meta.url),'utf8'),/prefers-reduced-motion:reduce/);
});
test('Preview aislado entrega solo assets permitidos y bloquea código principal/credenciales',async()=>{
  const server=createPreviewServer();server.listen(0,'127.0.0.1');await once(server,'listening');
  try{const origin='http://127.0.0.1:'+server.address().port;
    for(const path of ['/','/app.js','/content.js','/styles.css']){const response=await fetch(origin+path);assert.equal(response.status,200);assert.match(response.headers.get('content-security-policy'),/connect-src 'self'/);assert.match(response.headers.get('permissions-policy'),/microphone=\(\)/);}
    for(const path of ['/api/config','/.env','/.git/config','/serve.mjs','/README.md','/../data.js','/%2e%2e%2fapp.js'])assert.equal((await fetch(origin+path)).status,404,path);
    assert.equal((await fetch(origin+'/',{method:'POST'})).status,404);
  }finally{await new Promise(resolve=>server.close(resolve));}
});

test('Selector respeta voz elegida y estilo; probar requiere consentimiento',()=>{
  const voices=[{name:'Uno',voiceURI:'uno',lang:'es-ES',localService:true},{name:'Dos',voiceURI:'dos',lang:'es-MX',localService:true}];
  const h=harness({voices});h.click('try-voice');assert.equal(h.utterances.length,0);
  assert.equal(h.el('voice-choice').children.length,2);
  h.el('voice').checked=true;h.change('voice');h.el('voice-choice').value='dos';h.change('voice-choice');h.click('try-voice');
  assert.equal(h.utterances[0].voice,voices[1]);assert.equal(h.utterances[0].pitch,1.18);assert.equal(h.utterances[0].rate,1.04);assert.match(h.utterances[0].text,/compañero de exploración/);
  h.el('voice-style').value='suave';h.change('voice-style');h.click('read');assert.equal(h.utterances[1].rate,.94);
  h.el('voice').checked=false;h.change('voice');h.click('try-voice');assert.equal(h.utterances.length,2);assert.equal(h.el('try-voice').disabled,true);
});
