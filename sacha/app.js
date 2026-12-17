import {answer, topics, safeDestination} from './content.js';
import {mountConversation} from './conversation.js';
import {createRemoteVoice} from './remote-voice.js';
const $ = id => document.getElementById(id);
const key = 'biosig.sacha.disabled.v1';
const synth = window.speechSynthesis;
let timer, speechToken = 0, providerTouched = false;
const remote=createRemoteVoice({state,status:text=>$('voice-status').textContent=text,refresh:available=>{if(available&&!providerTouched&&!$('voice').checked)$('voice-provider').value='eleven';voiceAvailability();}});
const labels = {idle:'En reposo', greeting:'¡Hola!', speaking:'Hablando', listening:'Te leo · sin micrófono', thinking:'Consultando materiales'};
function state(name){ $('character').dataset.state=name; $('state').textContent=labels[name]; }
function storedDisabled(){try{return localStorage.getItem(key)==='1';}catch{return false;}}
function remember(disabled){try{if(disabled)localStorage.setItem(key,'1');else localStorage.removeItem(key);return true;}catch{return false;}}
function localVoices(){try{return synth ? synth.getVoices().filter(v=>v.localService && /^es(?:-|_)/i.test(v.lang)) : [];}catch{return [];}}
function stop(){remote.stop();clearTimeout(timer);speechToken++;try{synth?.cancel();}catch{}state('idle');}
function refreshVoices(){
  const selected=$('voice-choice').value;
  const voices=localVoices();
  $('voice-choice').replaceChildren();
  for(const voice of voices){
    const option=document.createElement('option');
    option.value=voice.voiceURI;option.textContent=`${voice.name} (${voice.lang})`;
    $('voice-choice').append(option);
  }
  if(voices.some(voice=>voice.voiceURI===selected))$('voice-choice').value=selected;
  voiceAvailability();
}
function voiceAvailability(){
  const online=$('voice-provider').value==='eleven';
  const available=online?remote.available:localVoices().length>0 && typeof window.SpeechSynthesisUtterance==='function';
  $('read').disabled=!available || !$('voice').checked;
  $('try-voice').disabled=$('read').disabled;
  $('voice-choice').disabled=online||!available;
  if(online){$('voice-status').textContent=available?'ElevenLabs listo. Solo se envía el texto que Sacha va a leer.':'ElevenLabs pendiente de configuración. Puedes elegir voz local.';return available;}
  $('voice-status').textContent=available?'Voz local disponible. Puedes detenerla o retirar el permiso cuando quieras.':'Sin voz local en español disponible. Todas las respuestas siguen disponibles en texto.';
  return available;
}
function speak(text=$('reply').textContent){
  stop();
  if(!$('voice').checked || !voiceAvailability() || $('panel').hidden || $('closed').hidden===false)return;
  if($('voice-provider').value==='eleven'){remote.speak(text,$('voice-style').value);return;}
  const token=speechToken;
  try{
    const utterance=new window.SpeechSynthesisUtterance(text);
    utterance.voice=localVoices().find(voice=>voice.voiceURI===$('voice-choice').value) || localVoices()[0];
    utterance.lang=utterance.voice.lang;
    const style={alegre:{pitch:1.18,rate:1.04},suave:{pitch:1.08,rate:.94},natural:{pitch:1,rate:1}};
    const settings=style[$('voice-style').value] || style.alegre;
    utterance.pitch=settings.pitch;utterance.rate=settings.rate;utterance.volume=.85;
    utterance.onstart=()=>{if(token===speechToken)state('speaking');};
    utterance.onend=()=>{if(token===speechToken)state('idle');};
    utterance.onerror=()=>{if(token===speechToken){state('idle');$('voice-status').textContent='No se pudo reproducir la voz. Puedes leer la respuesta.';}};
    synth.speak(utterance);
  }catch{state('idle');$('voice-status').textContent='La voz no está disponible. Puedes leer la respuesta.';}
}
function respond(result){
  stop();$('reply').textContent=result.text;
  const href=safeDestination(result.link);
  $('destination').hidden=!href;
  if(href)$('destination').href=href;else $('destination').removeAttribute('href');
  $('question').value='';speak();
}
function close(disabled=false){
  conversation.reset();$('settings').open=false;stop();$('voice').checked=false;voiceAvailability();$('question').value='';
  $('panel').hidden=true;$('closed').hidden=false;$('minimize').hidden=true;$('close').hidden=true;
  $('closed-message').textContent=disabled?'Sacha está desactivado en este navegador.':'Sacha está cerrado. Puedes volver cuando quieras.';
  $('closed-message').focus();
}
function open(focus=false){
  remember(false);$('closed').hidden=true;$('panel').hidden=false;$('minimize').hidden=false;$('close').hidden=false;
  $('minimize').textContent='Minimizar';$('minimize').setAttribute('aria-expanded','true');
  conversation.resume();stop();state('greeting');timer=setTimeout(()=>state('idle'),2600);if(focus)$('question').focus();
}
const cloudLabels={biodiversidad:'Biodiversidad',mapa:'Explorar el mapa',guia2a:'Guía 2A',guia2b:'Guía 2B',mapbiomas:'MapBiomas',conservacion:'Conservar la vida'};
for(const topic of topics){const button=document.createElement('button');button.type='button';button.textContent=cloudLabels[topic.id];button.addEventListener('click',()=>conversation.choose(topic));$('topics').append(button);}
const conversation=mountConversation({respond:(result,question)=>respond(result||answer(question)),stop,state});
$('question').addEventListener('input',()=>{stop();state($('question').value.trim()?'listening':'idle');});
$('question').addEventListener('blur',()=>{if($('character').dataset.state==='listening')state('idle');});
$('voice').addEventListener('change',()=>{stop();voiceAvailability();});
$('read').addEventListener('click',()=>speak());
$('try-voice').addEventListener('click',()=>speak('¡Hola! Soy Sacha, tu compañero de exploración. ¿Descubrimos juntos la naturaleza?'));
$('voice-provider').addEventListener('change',()=>{providerTouched=true;stop();$('voice').checked=false;voiceAvailability();});
$('voice-choice').addEventListener('change',stop);
$('voice-style').addEventListener('change',stop);$('stop').addEventListener('click',stop);
$('close').addEventListener('click',()=>close());
$('disable').addEventListener('click',()=>{const saved=remember(true);close(true);if(!saved)$('closed-message').textContent='Sacha está desactivado por ahora. El navegador no permite guardar esta preferencia.';});
$('reopen').addEventListener('click',()=>open(true));
$('minimize').addEventListener('click',()=>{conversation.cancel();stop();const hidden=!$('panel').hidden;$('panel').hidden=hidden;$('minimize').textContent=hidden?'Expandir':'Minimizar';$('minimize').setAttribute('aria-expanded',String(!hidden));});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if($('settings').open){$('settings').open=false;}else if($('closed').hidden)close();}});
document.addEventListener('click',event=>{if(!$('settings').contains(event.target))$('settings').open=false;});
window.addEventListener('pagehide',()=>{conversation.reset();stop();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){conversation.cancel();stop();}});
window.addEventListener('storage',event=>{if(event.key===key && event.newValue==='1')close(true);});
synth?.addEventListener?.('voiceschanged',()=>{stop();refreshVoices();});
for(const id of ['question-form','voice-controls','disable'])$(id).hidden=false;
refreshVoices();
if(storedDisabled())close(true);else open();
