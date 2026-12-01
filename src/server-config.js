export function publicConfig(env=process.env){
 const url=env.SUPABASE_URL||'https://uyfissxhducptkltydsn.supabase.co', key=env.SUPABASE_PUBLISHABLE_KEY||'sb_publishable_Jpf2EkJINLhXOAbL1_tEOQ_QoPqhmqc';
 if(!url||!key)return {url:'',key:''};
 const parsed=new URL(url);if(parsed.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(parsed.hostname))throw Error('Supabase requiere HTTPS.');
 if(!key.startsWith('sb_publishable_')){
   let claims;try{claims=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString());}catch{throw Error('Usa una clave pública publishable o anon.');}
   if(claims.role!=='anon')throw Error('No se pueden exponer claves privadas.');
 }
 return {url:parsed.origin,key};
}
