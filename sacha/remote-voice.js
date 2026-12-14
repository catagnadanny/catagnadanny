export function createRemoteVoice({state,status,refresh}){
 let available=false,version=0,controller=null,audio=null,url=null;
 function stop(){version++;controller?.abort();controller=null;if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null;}if(url){URL.revokeObjectURL(url);url=null;}}
 async function speak(text,style){
  stop();const current=version;controller=new AbortController();status('Preparando la voz de Sacha…');
  try{
   const response=await fetch('/api/voice',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','X-Sacha-Request':'1'},body:JSON.stringify({text,style,consent:true}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});
   if(!response.ok||!response.headers.get('content-type')?.startsWith('audio/'))throw Error('voice');
   const blob=await response.blob();if(current!==version)return;
   url=URL.createObjectURL(blob);audio=new Audio(url);
   audio.onplaying=()=>{if(current===version){state('speaking');status('Voz de ElevenLabs');}};
   audio.onended=()=>{if(current===version){stop();state('idle');}};
   audio.onerror=()=>{if(current===version){stop();state('idle');status('No se pudo reproducir el audio. Puedes leer la respuesta o elegir voz local.');}};
   await audio.play();
  }catch{if(current===version){stop();state('idle');status('La voz en línea no está disponible o alcanzó su límite. Puedes leer la respuesta o elegir voz local.');}}
 }
 fetch('/api/voice-status',{credentials:'omit',signal:AbortSignal.timeout(3000)}).then(r=>r.ok?r.json():{}).then(data=>{available=data.enabled===true;refresh(available);}).catch(()=>refresh(false));
 return {stop,speak,get available(){return available;}};
}
