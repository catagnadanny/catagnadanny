import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {once} from 'node:events';
import vm from 'node:vm';
import {createPreviewServer} from '../sacha/serve.mjs';
import {createVoice} from '../sacha/voice.mjs';
const env={SACHA_ELEVEN_API_KEY:'test-key',SACHA_ELEVEN_VOICE_ID:'testvoice123456',SACHA_ELEVEN_ENABLED:'1',SACHA_ELEVEN_FREE_CONFIRMED:'1'};
const body={text:'¡Hola! Soy Sacha, vamos a explorar.',consent:true,style:'alegre'};
async function fixture(fn){const dir=await mkdtemp(tmpdir()+'/sacha-voice-');try{await fn(pathToFileURL(dir+'/usage.json'));}finally{await rm(dir,{recursive:true,force:true});}}
test('Voz desactivada no usa proveedor y exige consentimiento',async()=>{
 const voice=createVoice({env:{},fetchImpl:()=>assert.fail('network')});assert.equal((await voice.synthesize(body)).error,'disabled');await assert.rejects(()=>voice.synthesize({...body,consent:false}));await assert.rejects(()=>voice.synthesize({...body,text:'a'.repeat(2401)}));
});
test('Envía voz fija, español y estilo alegre; cache evita nuevos cargos',()=>fixture(async usageFile=>{
 let calls=0;const voice=createVoice({env,usageFile,fetchImpl:async(url,options)=>{calls++;assert.match(url,/api.elevenlabs.io\/v1\/text-to-speech\/testvoice123456/);assert.equal(options.headers['xi-api-key'],'test-key');const payload=JSON.parse(options.body);assert.equal(payload.language_code,'es');assert.equal(payload.model_id,'eleven_multilingual_v2');assert.equal(payload.voice_settings.style,.35);assert.doesNotMatch(options.body,/test-key/);return new Response(new Uint8Array([73,68,51,0]),{headers:{'Content-Type':'audio/mpeg'}});}});
 assert.equal((await voice.synthesize(body)).audio.length,4);assert.equal((await voice.synthesize(body)).audio.length,4);assert.equal(calls,1);
 const usage=JSON.parse(await readFile(usageFile));assert.equal(usage.monthly,body.text.length);assert.doesNotMatch(JSON.stringify(usage),/Sacha|test-key/);
}));
test('Presupuesto persiste al reiniciar y limita texto sin nuevos cargos',()=>fixture(async usageFile=>{
 let time=Date.now(),calls=0;const options={env,usageFile,now:()=>time,fetchImpl:async()=>{calls++;return new Response('audio',{headers:{'Content-Type':'audio/mpeg'}});}};
 await createVoice(options).synthesize({...body,text:'a'.repeat(2400)});time+=11000;
 assert.equal((await createVoice(options).synthesize({...body,text:'b'.repeat(1000)})).error,'limit');assert.equal(calls,1);
}));
test('Errores del proveedor producen fallback y no reintentan',()=>fixture(async usageFile=>{
 let calls=0;const voice=createVoice({env,usageFile,fetchImpl:async()=>{calls++;return new Response('private error',{status:429});}});const result=await voice.synthesize(body);assert.equal(result.error,'unavailable');assert.equal(calls,1);assert.doesNotMatch(JSON.stringify(result),/private/);
}));

test('Cancelar aborta al proveedor sin reintentar',()=>fixture(async usageFile=>{
 const controller=new AbortController();let started;const ready=new Promise(resolve=>started=resolve);
 const voice=createVoice({env,usageFile,fetchImpl:async(url,options)=>new Promise((resolve,reject)=>{options.signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true});started();})});
 const pending=voice.synthesize(body,controller.signal);await ready;controller.abort();assert.equal((await pending).error,'unavailable');
}));
test('HTTP de voz exige origen y permiso; entrega audio y oculta configuración',()=>fixture(async usageFile=>{
 let calls=0;const server=createPreviewServer({env,usageFile,fetchImpl:async()=>{calls++;return new Response('audio',{headers:{'Content-Type':'audio/mpeg'}});}});server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const origin='http://127.0.0.1:'+server.address().port;
  assert.deepEqual(await(await fetch(origin+'/api/voice-status')).json(),{enabled:true});
  for(const path of ['/.env.eleven.local','/.voice-usage.json','/voice.mjs'])assert.equal((await fetch(origin+path)).status,404);
  const headers={'Content-Type':'application/json','X-Sacha-Request':'1',Origin:origin};
  const request=(input,extra={})=>fetch(origin+'/api/voice',{method:'POST',headers:{...headers,...extra},body:JSON.stringify(input)});
  assert.equal((await request(body,{Origin:'https://untrusted.example'})).status,403);
  assert.equal((await request({...body,consent:false})).status,400);assert.equal(calls,0);
  const response=await request(body);assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'audio/mpeg');assert.equal(await response.text(),'audio');assert.equal(calls,1);
 }finally{await new Promise(resolve=>server.close(resolve));}
}));
test('Cliente de audio: no reproduce al cargar, cancela y descarta resultados tardíos',async()=>{
 const states=[],statuses=[],requests=[],audios=[],revoked=[];let resolvePending;
 class FakeAudio{constructor(url){this.url=url;audios.push(this);}async play(){this.onplaying();}pause(){this.paused=true;}removeAttribute(){}load(){}}
 const context=vm.createContext({AbortController,AbortSignal,Audio:FakeAudio,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL:url=>revoked.push(url)},fetch:async(url,options)=>{requests.push({url,options});if(url==='/api/voice-status')return {ok:true,json:async()=>({enabled:true})};return new Promise(resolve=>resolvePending=resolve);}});
 vm.runInContext((await readFile(new URL('../sacha/remote-voice.js',import.meta.url),'utf8')).replace('export function','function'),context);
 const voice=context.createRemoteVoice({state:s=>states.push(s),status:s=>statuses.push(s),refresh(){}});await new Promise(resolve=>setImmediate(resolve));
 assert.equal(voice.available,true);assert.equal(requests.length,1);assert.equal(audios.length,0);
 const audioResponse=()=>({ok:true,headers:new Headers({'Content-Type':'audio/mpeg'}),blob:async()=>new Blob(['test'])});
 const first=voice.speak('Hola','alegre');assert.equal(JSON.parse(requests.at(-1).options.body).consent,true);voice.stop();assert.equal(requests.at(-1).options.signal.aborted,true);resolvePending(audioResponse());await first;assert.equal(audios.length,0);
 const next=voice.speak('Hola otra vez','alegre');resolvePending(audioResponse());await next;assert.equal(states.at(-1),'speaking');assert.equal(audios.length,1);
 voice.stop();assert.equal(audios[0].paused,true);assert.deepEqual(revoked,['blob:test']);const count=states.length;audios[0].onplaying();assert.equal(states.length,count);
 const error=voice.speak('Hola','alegre');resolvePending({ok:false});await error;assert.equal(states.at(-1),'idle');assert.match(statuses.at(-1),/leer la respuesta/);
});
