export const courseIds=['unidad-1','unidad-2'];
export const types={'html':'text/html; charset=utf-8','htm':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','mjs':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','json':'application/json; charset=utf-8','svg':'image/svg+xml','png':'image/png','jpg':'image/jpeg','jpeg':'image/jpeg','webp':'image/webp','gif':'image/gif','ico':'image/x-icon','pdf':'application/pdf','docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','doc':'application/msword','pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation','xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','txt':'text/plain; charset=utf-8','csv':'text/csv; charset=utf-8','woff':'font/woff','woff2':'font/woff2','ttf':'font/ttf','mp3':'audio/mpeg','mp4':'video/mp4','ogg':'audio/ogg','webm':'video/webm','wasm':'application/wasm','glb':'model/gltf-binary','gltf':'model/gltf+json'};
export function validPath(path){return typeof path==='string'&&path.length>0&&path.length<=400&&!/[\\\x00-\x1f?#]/.test(path)&&!path.startsWith('/')&&path.split('/').every(s=>s&&s!=='.'&&s!=='..'&&!s.startsWith('.'));}
export function mime(path){return types[path.split('.').pop().toLowerCase()];}
// Normalizar solo archivos individuales: las carpetas OVA conservan sus rutas internas.
export function uploadFilename(name){
 const dot=name.lastIndexOf('.');
 const extension=name.slice(dot).toLowerCase();
 const stem=name.slice(0,dot).normalize('NFKD').replace(/\p{M}/gu,'').replace(/[°º]/g,'o').replace(/[^A-Za-z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,150)||'material';
 return stem+extension;
}
export function prepareFiles(files,folder=false){
 const entries=Array.from(files).map(file=>({file,path:folder?file.webkitRelativePath.split('/').slice(1).join('/'):file.name})).filter(x=>!x.path.split('/').some(s=>s.startsWith('.')||s==='__MACOSX'));
 if(!entries.length||entries.length>200)throw Error('Selecciona entre 1 y 200 archivos.');
 if(entries.reduce((n,e)=>n+e.file.size,0)>100*1024*1024)throw Error('La carpeta supera el límite de 100 MB.');
 const seen=new Set();
 for(const e of entries){
   if(!validPath(e.path)||!mime(e.path))throw Error(`Archivo no admitido: ${e.path}`);
   if(e.file.size>20*1024*1024)throw Error(`El archivo ${e.path} supera 20 MB.`);
   e.originalPath=e.path;
   if(folder){
     if(!e.path.split('/').every(segment=>/^[A-Za-z0-9_ .,'!*&$@=;:+()-]+$/.test(segment)))throw Error(`El nombre «${e.path}» contiene caracteres que Supabase no admite. Renómbralo usando letras sin tildes, números, guiones o guiones bajos y actualiza las referencias dentro del recurso antes de seleccionar la carpeta otra vez.`);
   }else e.path=uploadFilename(e.path);
   if(seen.has(e.path.toLowerCase()))throw Error('Hay nombres duplicados después de preparar los archivos. Renombra uno de ellos.');
   seen.add(e.path.toLowerCase());
 }
 return entries;
}
export function materialUrl(row){return '/api/ova?id='+encodeURIComponent(row.id);}
