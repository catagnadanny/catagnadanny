import {buildStudyGuides} from './scripts/render-study-guides.mjs';
import {materializeAtlasImages} from './scripts/materialize-atlas-images.mjs';
import {build} from 'esbuild';
import {cacheReferencePhotos} from './scripts/cache-reference-photos.mjs';
import {cp,mkdir,rm,stat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
materializeAtlasImages();
await buildStudyGuides();
execFileSync(process.execPath,['--test','tests/audit-fixes.test.mjs'],{stdio:'inherit'});
await mkdir('vendor',{recursive:true});
await build({entryPoints:{'supabase-client':'src/client.js','admin':'src/admin.js'},outdir:'vendor',bundle:true,format:'esm',target:'es2022',minify:true});
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const name of ['index.html','google19453a19da490f25.html','app.js','styles.css','admin.html','admin.css','assets','map','recursos','vendor','data.js','config.js']){try{await stat(name);await cp(name,'dist/'+name,{recursive:true});}catch(e){if(e.code!=='ENOENT')throw e;}}
try{const photos=await cacheReferencePhotos({enabled:process.env.VERCEL==='1'});console.log('BioSIG: fotografías de referencia locales '+photos.cached+'/'+photos.candidates);}catch(error){console.warn('BioSIG: caché fotográfica opcional no disponible:',error.message);}
console.log('BioSIG compilado en dist; administrador y cliente listos.');
