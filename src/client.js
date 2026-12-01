import {createClient} from '@supabase/supabase-js';
let promise;
export function getClient(){return promise??=(async()=>{const response=await fetch('/api/config',{cache:'no-store'});if(!response.ok)throw Error('No se pudo conectar con el repositorio.');const c=await response.json();if(!c.url||!c.key)throw Error('El repositorio requiere la configuración de Supabase en el servidor.');return createClient(c.url,c.key,{auth:{storageKey:'biosig-admin-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});})();}
