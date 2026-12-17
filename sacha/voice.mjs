// Server-only ElevenLabs adapter. Single-process preview; persistent conservative budget.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
export function createVoice({env=process.env,fetchImpl=fetch,now=Date.now,usageFile=new URL('./.voice-usage.json',import.meta.url)}={}){
 const enabled=env.SACHA_ELEVEN_ENABLED==='1'&&env.SACHA_ELEVEN_FREE_CONFIRMED==='1'&&!!env.SACHA_ELEVEN_API_KEY&&/^[a-zA-Z0-9]{10,80}$/.test(env.SACHA_ELEVEN_VOICE_ID||'');
 const cache=new Map();let busy=false,last=-Infinity,bytes=0;
 return {enabled,async synthesize(body,signal){
  if(!body||body.consent!==true||typeof body.text!=='string'||!body.text.trim()||body.text.length>2400)throw Error('input');
  if(!enabled)return {error:'disabled'};
  const text=body.text.trim(),style=['alegre','suave','natural'].includes(body.style)?body.style:'alegre';
  const hash=createHash('sha256').update(env.SACHA_ELEVEN_VOICE_ID+style+text).digest('hex');
  if(cache.has(hash))return {audio:cache.get(hash)};
  if(busy||now()-last<10000)return {error:'limit'};
  busy=true;
  try{
   const date=new Date(now()).toISOString(),day=date.slice(0,10),month=date.slice(0,7);
   let usage={};try{usage=JSON.parse(await readFile(usageFile,'utf8'));}catch(e){if(e.code!=='ENOENT')return {error:'budget'};}
   const daily=usage.day===day?usage.daily:0,monthly=usage.month===month?usage.monthly:0;
   if(!Number.isFinite(daily)||!Number.isFinite(monthly)||daily+text.length>3000||monthly+text.length>8000)return {error:'limit'};
   // Reserve before calling provider; failures/cancellation also count conservatively.
   const tmp=new URL('./.voice-usage.tmp',usageFile);
   await writeFile(tmp,JSON.stringify({day,month,daily:daily+text.length,monthly:monthly+text.length}),{mode:0o600});await rename(tmp,usageFile);last=now();
   const settings={alegre:{stability:.35,similarity_boost:.8,style:.35,speed:1.03},suave:{stability:.65,similarity_boost:.8,style:.1,speed:.95},natural:{stability:.5,similarity_boost:.8,style:0,speed:1}}[style];
   const response=await fetchImpl('https://api.elevenlabs.io/v1/text-to-speech/'+env.SACHA_ELEVEN_VOICE_ID+'?output_format=mp3_44100_128',{method:'POST',redirect:'error',signal:AbortSignal.any([signal??new AbortController().signal,AbortSignal.timeout(20000)]),headers:{'xi-api-key':env.SACHA_ELEVEN_API_KEY,'Content-Type':'application/json',Accept:'audio/mpeg'},body:JSON.stringify({text,model_id:'eleven_multilingual_v2',language_code:'es',voice_settings:settings})});
   if(!response.ok||!response.headers.get('content-type')?.startsWith('audio/'))return {error:'unavailable'};
   const chunks=[];let size=0;const reader=response.body.getReader();
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>3000000){await reader.cancel();return {error:'unavailable'};}chunks.push(value);}
   if(!size)return {error:'unavailable'};
   const audio=Buffer.concat(chunks);
   while(cache.size>=30||bytes+size>12000000){const key=cache.keys().next().value;bytes-=cache.get(key).length;cache.delete(key);}
   cache.set(hash,audio);bytes+=size;return {audio};
  }catch{return {error:'unavailable'};}finally{busy=false;}
 }};
}
