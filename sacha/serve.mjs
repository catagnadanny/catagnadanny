// Independent loopback service: only approved public assets and a constrained chat endpoint.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createChat} from './chat.mjs';
import {createVoice} from './voice.mjs';
const assets=new Map([['/','index.html'],['/index.html','index.html'],['/styles.css','styles.css'],['/app.js','app.js'],['/content.js','content.js'],['/conversation.js','conversation.js'],['/remote-voice.js','remote-voice.js']]);
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'microphone=(), camera=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"};
export function createPreviewServer(options={}){
 const chat=createChat(options),voice=createVoice(options);
 const server=http.createServer(async(req,res)=>{
  const json=(status,data)=>{res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));};
  const expected='127.0.0.1:'+server.address().port;
  if(req.headers.host!==expected){json(403,{error:'origin'});return;}
  const pathname=new URL(req.url,'http://'+expected).pathname;
  if(pathname==='/api/status'&&req.method==='GET'){json(200,{enabled:chat.enabled,provider:'Groq'});return;}
  if(pathname==='/api/voice-status'&&req.method==='GET'){json(200,{enabled:voice.enabled});return;}
  if(pathname==='/api/chat'||pathname==='/api/voice'){
   if(req.method!=='POST'){json(405,{error:'method'});return;}
   if(req.headers.origin!=='http://'+expected||req.headers['x-sacha-request']!=='1'||req.headers['content-type']!=='application/json'||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')){json(403,{error:'origin'});return;}
   if(Number(req.headers['content-length'])>14000){json(413,{error:'size'});return;}
   const controller=new AbortController();res.on('close',()=>controller.abort());
   try{
    let size=0;const parts=[];
    for await(const part of req){size+=part.length;if(size>14000){json(413,{error:'size'});return;}parts.push(part);}
    const body=JSON.parse(Buffer.concat(parts).toString('utf8'));
    if(pathname==='/api/voice'){const result=await voice.synthesize(body,controller.signal);if(res.destroyed)return;if(result.audio){res.writeHead(200,{...headers,'Content-Type':'audio/mpeg'});res.end(result.audio);}else json(503,{error:result.error});return;}
    const result=await chat.respond(body,controller.signal);
    if(!res.destroyed)json(200,result);
   }catch{if(!res.destroyed)json(400,{error:'input'});}
   return;
  }
  const name=assets.get(pathname);
  if(!name||!['GET','HEAD'].includes(req.method)){res.writeHead(404,headers);res.end('No disponible');return;}
  try{const body=await readFile(new URL(name,import.meta.url));res.writeHead(200,{...headers,'Content-Type':mime[name.split('.').at(-1)]});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(500,headers);res.end('No disponible');}
 });
 server.requestTimeout=20000;server.headersTimeout=10000;
 return server;
}
if(process.argv[1]===fileURLToPath(import.meta.url))createPreviewServer().listen(4185,'127.0.0.1',()=>console.log('Sacha: http://127.0.0.1:4185'));
