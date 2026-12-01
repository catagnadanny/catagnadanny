import http from 'node:http';
import fs from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import config from './api/config.js';
import ova from './api/ova.js';
const base=fileURLToPath(new URL('.',import.meta.url));
if(fs.existsSync(path.join(base,'.env.local')))process.loadEnvFile(path.join(base,'.env.local'));
if(!process.env.SUPABASE_URL)process.loadEnvFile(path.join(base,'.env.example'));
const root=path.resolve(base,'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
http.createServer(async(req,res)=>{
 res.status=n=>{res.statusCode=n;return res;};res.json=value=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));};res.send=value=>res.end(value);
 try{const url=new URL(req.url,'http://localhost');req.query=Object.fromEntries(url.searchParams);
 if(url.pathname==='/api/config')return config(req,res);
 if(url.pathname==='/api/ova')return await ova(req,res);
 if(url.pathname.startsWith('/ova/')){const parts=url.pathname.slice(5).split('/');req.query={material:parts.shift(),asset:decodeURIComponent(parts.join('/'))};return await ova(req,res);}
 const name=decodeURIComponent(url.pathname==='/admin'?'/admin.html':url.pathname);let file=path.resolve(root,'.'+name);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 if((await stat(file)).isDirectory())file=path.join(file,'index.html');
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await readFile(file));
 }catch{res.writeHead(404);res.end('Archivo no encontrado');}
}).listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log(`http://127.0.0.1:${process.env.PORT||4173}`));
