import {createClient} from '@supabase/supabase-js';
let promise;
export function getClient(){
 return promise??=(async()=>{
  const response=await fetch('/api/config',{cache:'no-store'});
  if(!response.ok)throw Error('No se pudo conectar con el repositorio. Revisa la configuración del nuevo proyecto.');
  const c=await response.json();
  if(!c.url||!c.key){const error=Error('Conexión pendiente: configura la URL y la clave pública del nuevo proyecto de Supabase.');error.code='CONFIG_REQUIRED';throw error;}
  // Cada proyecto conserva su propia sesión; no reutilizar la del repositorio anterior.
  const storageKey='biosig-admin-'+new URL(c.url).hostname;
  return createClient(c.url,c.key,{auth:{storageKey,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 })().catch(error=>{promise=undefined;throw error;});
}
