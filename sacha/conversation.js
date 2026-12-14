// Browser only: consent, bounded in-memory history and a same-origin endpoint.
export function mountConversation({respond,stop,state}){
 const $=id=>document.getElementById(id);
 let history=[],controller=null,version=0,enabled=false;
 const clean=()=>{$('reply').textContent='¡Hola! Soy Sacha. ¿Qué quieres explorar en BioSIG?';$('destination').hidden=true;$('destination').removeAttribute('href');history=[];$('chat-history').replaceChildren();$('sources').replaceChildren();};
 function cancel(){version++;controller?.abort();controller=null;$('send-question').disabled=false;$('cancel-chat').hidden=true;$('question-form').setAttribute('aria-busy','false');stop();}
 function reset(){cancel();clean();$('chat-consent').checked=false;$('chat-status').textContent='Elige un tema o escribe una pregunta para seguir explorando.';}
 function append(role,text){const p=document.createElement('p');p.textContent=(role==='user'?'Tú: ':'Sacha: ')+text;$('chat-history').append(p);while($('chat-history').children.length>8)$('chat-history').firstChild.remove();}
 function sources(items){
  $('sources').replaceChildren();
  const allowed=new Set(['/map/guias/guia-2A.html','/map/guias/guia-2B.html','/map/guias/guia-3A.html','/map/guias/guia-3B.html','/recursos/ecuador-megadiverso/ficha-de-trabajo.html','/recursos/conservacion-biodiversidad/ficha-de-trabajo.html','/map/mapbiomas.html']);
  for(const item of items.slice(0,3)){
   try{const url=new URL(item.url);if(url.origin!=='https://catagnadanny.vercel.app'||!allowed.has(url.pathname)||url.search||url.hash)continue;
    const a=document.createElement('a');a.href=url.href;a.rel='noopener noreferrer';a.target='_blank';a.textContent=item.title;$('sources').append(a);
   }catch{}
  }
 }
 $('chat-consent').addEventListener('change',()=>{cancel();clean();$('chat-status').textContent=$('chat-consent').checked?'Podemos conversar sobre los materiales de BioSIG.':'Seguimos con las explicaciones disponibles en este equipo.';});
 $('clear-chat').addEventListener('click',()=>{cancel();clean();$('chat-status').textContent='Conversación borrada de esta página. Empecemos una nueva exploración.';});
 $('cancel-chat').addEventListener('click',()=>{cancel();$('chat-status').textContent='Consulta detenida. Puedes escribir otra pregunta.';});
 $('question-form').addEventListener('submit',async event=>{
  event.preventDefault();const question=$('question').value.trim();if(!question)return;
  cancel();$('sources').replaceChildren();
  if(!enabled||!$('chat-consent').checked){respond(null,question);return;}
  const requestVersion=version;const requestController=new AbortController();controller=requestController;
  const deadline=setTimeout(()=>requestController.abort(),20000);
  $('send-question').disabled=true;$('cancel-chat').hidden=false;$('question-form').setAttribute('aria-busy','true');$('chat-status').textContent='Estoy consultando los materiales de BioSIG…';state('thinking');
  try{
   const response=await fetch('/api/chat',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','X-Sacha-Request':'1'},body:JSON.stringify({question,history,consent:true}),signal:requestController.signal});
   const data=await response.json();if(version!==requestVersion)return;
   if(!response.ok||data.mode!=='grounded'||typeof data.text!=='string'||data.text.length>2400||!Array.isArray(data.sources)){
    $('chat-status').textContent='La conversación en línea no está disponible ahora. Sigamos con esta orientación de BioSIG.';respond(null,question);return;
   }
   append('user',question);append('assistant',data.text);
   history=[...history,{role:'user',content:question},{role:'assistant',content:data.text}].slice(-6);
   respond({text:data.text});sources(data.sources);$('chat-status').textContent=data.sources.length?'Materiales consultados:':'Sigamos explorando.';
  }catch{
   if(version===requestVersion){$('chat-status').textContent='No se pudo completar la conexión. Sigamos con esta orientación de BioSIG.';respond(null,question);}
  }finally{clearTimeout(deadline);if(version===requestVersion){controller=null;$('send-question').disabled=false;$('cancel-chat').hidden=true;$('question-form').setAttribute('aria-busy','false');if($('character').dataset.state==='thinking')state('idle');}}
 });
 fetch('/api/status',{credentials:'omit',signal:AbortSignal.timeout(3000)}).then(r=>r.ok?r.json():{}).then(data=>{
  enabled=data.enabled===true;$('chat-consent').disabled=!enabled;
  $('chat-setup').hidden=enabled;
 }).catch(()=>{$('chat-consent').disabled=true;$('chat-setup').hidden=false;});
 return {reset,cancel};
}
