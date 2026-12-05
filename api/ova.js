import {createClient} from '@supabase/supabase-js';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {mime,validPath} from '../src/shared.js';
import {publicConfig} from '../src/server-config.js';
export function createOvaHandler(makeClient=createClient,request=fetch){return async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"sandbox allow-scripts allow-forms allow-downloads; frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
 if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');return res.status(204).end();}
 if(!['GET','HEAD'].includes(req.method))return res.status(405).end();
 const material=req.query.material||req.query.id,asset=req.query.asset;
 if(typeof material!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(material)||(asset!==undefined&&(!validPath(asset)||!mime(asset))))return res.status(400).end('Ruta no válida');
 try{const c=publicConfig();if(!c.url||!c.key)return res.status(503).end('Repositorio pendiente de configuración');
 const client=makeClient(c.url,c.key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:row,error}=await client.from('biosig_resources').select('storage_prefix,entry_path,files').eq('id',material).eq('published',true).maybeSingle();if(error)throw error;
 if(!row?.storage_prefix)return res.status(404).end('Recurso no publicado o no disponible');
 if(asset===undefined){if(!validPath(row.entry_path)||!mime(row.entry_path))return res.status(404).end('Entrada no disponible');res.setHeader('Location','/ova/'+material+'/'+row.entry_path.split('/').map(encodeURIComponent).join('/'));return res.status(302).end();}
 const name=row.storage_prefix+'/'+asset;if(!row.files.includes(name))return res.status(404).end('Archivo no disponible');
 const {data:signed,error:downloadError}=await client.storage.from('biosig-ovas').createSignedUrl(name,60);if(downloadError)throw downloadError;
 const upstream=await request(signed.signedUrl,{signal:AbortSignal.timeout(45000)});if(!upstream.ok||!upstream.body)return res.status(404).end('Archivo no disponible');
 res.setHeader('Content-Type',mime(asset));if(/\.(docx?|pptx|xlsx|csv|txt)$/i.test(asset))res.setHeader('Content-Disposition',`attachment; filename*=UTF-8''${encodeURIComponent(asset.split('/').pop())}`);
 if(req.method==='HEAD'){await upstream.body.cancel();return res.status(200).end();}
 res.status(200);await pipeline(Readable.fromWeb(upstream.body),res);
 }catch{if(res.headersSent)res.destroy();else res.status(502).end('No se pudo obtener el recurso. Vuelve a intentarlo.');}
};}
export default createOvaHandler();
