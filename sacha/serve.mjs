// Independent preview: serves only four explicitly allowed public assets.
// Does not import BioSIG, read environment files, or expose repository files.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const assets = new Map([['/','index.html'],['/index.html','index.html'],['/styles.css','styles.css'],['/app.js','app.js'],['/content.js','content.js']]);
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
export function createPreviewServer(){return http.createServer(async(req,res)=>{
  const name=assets.get(new URL(req.url,'http://localhost').pathname);
  if(!name || !['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end('No disponible');return;}
  try{const body=await readFile(new URL(name,import.meta.url));res.writeHead(200,{'Content-Type':mime[name.split('.').at(-1)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'microphone=(), camera=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(500);res.end('No disponible');}
});}
if(process.argv[1]===fileURLToPath(import.meta.url))createPreviewServer().listen(4185,'127.0.0.1',()=>console.log('Sacha: http://127.0.0.1:4185'));
