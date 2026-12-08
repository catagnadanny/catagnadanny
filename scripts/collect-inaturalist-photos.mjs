// Run on macOS with Node >=22, curl and sips. Resume from the cache by default.
// Set BIOSIG_PHOTO_CACHE to a fresh directory for a new independent audit.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const cache=path.resolve(root,process.env.BIOSIG_PHOTO_CACHE||'../inat-cache');fs.mkdirSync(cache,{recursive:true});
const ctx=vm.createContext({window:{},module:{exports:{}},URL,URLSearchParams});
for(const p of ['assets/atlas-conservation.js','assets/atlas-profiles.js','assets/atlas-images.js','species-detail.js'])vm.runInContext(fs.readFileSync(path.join(root,'map',p),'utf8'),ctx);
const [catalog,images,profiles]=vm.runInContext('[ATLAS_CONSERVATION,window.ATLAS_IMAGES,ATLAS_PROFILES]',ctx);
const {recordFor,referenceAllowed,exactTaxon,highResolution,openPhoto}=ctx.module.exports;
const entries=[];
for(const [page,v] of Object.entries(catalog))for(const kind of ['flora','fauna'])for(const [index,s] of v[kind].entries()){
 const r=recordFor(new URLSearchParams({page,kind,index}),catalog,images,profiles);
 entries.push({key:`${page}:${kind}:${index}`,page,kind,index,...s,eligible:referenceAllowed(r),reason:r.nameReview||r.photo?.status==='withheld'?'identification_under_review':!referenceAllowed(r)?'no_unambiguous_scientific_name':null});
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));let last=0;
let queue=Promise.resolve();
async function throttle(){const turn=queue.then(async()=>{await delay(Math.max(0,1200-(Date.now()-last)));last=Date.now();});queue=turn.catch(()=>{});await turn;}
async function api(endpoint,params){
 const u=new URL('https://api.inaturalist.org/v1/'+endpoint);for(const [k,v]of Object.entries(params))u.searchParams.set(k,v);
 const file=path.join(cache,createHash('sha256').update(u.href).digest('hex')+'.json');
 if(fs.existsSync(file))return JSON.parse(fs.readFileSync(file));
 for(let retry=0;retry<3;retry++){
  await throttle();
  try{const text=(await run('curl',['--compressed','--fail','--silent','--show-error','--max-time','35',u.href],{maxBuffer:30e6})).stdout;const d=JSON.parse(text);fs.writeFileSync(file,text);return d;}catch(e){if(retry===2)throw e;await delay(5000*(retry+1));}
 }
}
function continental(o){const c=o.geojson?.coordinates;return o.place_ids?.includes(7512)&&c?.length===2&&c[0]>=-82.5&&c[0]<=-75&&c[1]>=-5.2&&c[1]<=1.7;}
async function measure(url,id){
 const file=path.join(cache,String(id)+'.jpg');
 await run('curl',['--compressed','--fail','--silent','--show-error','--max-time','25',url,'-o',file+'.part']);
 fs.renameSync(file+'.part',file);
 const s=(await run('sips',['-g','pixelWidth','-g','pixelHeight',file])).stdout;
 return {width:Number(s.match(/pixelWidth: (\d+)/)?.[1]),height:Number(s.match(/pixelHeight: (\d+)/)?.[1])};
}
const taxa={};const names=[...new Set(entries.filter(x=>x.eligible).map(x=>x.scientific))].sort();
const progress=path.join(cache,'progress.json');if(fs.existsSync(progress))Object.assign(taxa,JSON.parse(fs.readFileSync(progress)));
let next=0;
async function worker(){while(next<names.length){const i=next++,name=names[i];
 if(taxa[name]&&taxa[name].status!=='request_failed')continue;
 try{
 const t=exactTaxon((await api('taxa',{q:name,is_active:true,per_page:100})).results,name);
 if(!t){taxa[name]={status:'no_exact_active_taxon'};continue;}
 const attempts=[];let selected=null;
 for(const local of [true,false]){
  const params={taxon_id:t.id,quality_grade:'research',captive:false,photos:true,photo_license:'cc0,cc-by,cc-by-sa',per_page:100,order_by:'votes',order:'desc'};
  if(local)Object.assign(params,{place_id:7512,swlat:-5.2,swlng:-82.5,nelat:1.7,nelng:-75});
  const d=await api('observations',params);attempts.push({scope:local?'continental_ecuador':'worldwide',totalResults:d.total_results,examined:d.results.length});
  const candidates=[];
  for(const o of d.results){
   if(o.quality_grade!=='research'||o.taxon?.id!==t.id||o.taxon?.name!==t.name||o.captive===true||(local&&!continental(o)))continue;
   for(const p of o.photos||[]){
    const ref=openPhoto({default_photo:p}),dim=p.original_dimensions;
    if(!ref||p.hidden||p.flags?.length||!highResolution(dim?.width,dim?.height))continue;
    candidates.push({o,p,ref,dim});
   }
  }
  // Prefer photographs at least 1200 px within the geographical tier, then votes.
  candidates.sort((a,b)=>(Math.max(b.dim.width,b.dim.height)>=1200)-(Math.max(a.dim.width,a.dim.height)>=1200));
  for(const {o,p,ref,dim}of candidates){
   try{const size=await measure(ref.url,p.id);if(!highResolution(size.width,size.height))continue;
    selected={...ref,...size,photoId:p.id,taxonId:t.id,scientific:t.name,licenseCode:p.license_code,author:p.attribution,originalWidth:dim.width,originalHeight:dim.height,observation:'https://www.inaturalist.org/observations/'+o.id,observationId:o.id,qualityGrade:o.quality_grade,continentalEcuador:continental(o),context:continental(o)?'Referencia de una observación de Ecuador continental y litoral; no acredita presencia en esta área protegida.':'Referencia del mismo taxón fuera de la selección continental; no acredita presencia en esta área protegida.',verifiedAt:new Date().toISOString()};break;
   }catch(e){attempts.push({photoId:p.id,error:'image_unavailable'});}
  }
  if(selected)break;
 }
 taxa[name]={status:selected?'selected':'no_qualifying_photo_in_search',taxonId:t.id,attempts,photo:selected};
 }catch(e){taxa[name]={status:'request_failed',error:String(e.message).slice(0,250)};}
 finally{fs.writeFileSync(progress,JSON.stringify(taxa,null,2));console.log(`${i+1}/${names.length} ${name}: ${taxa[name]?.status}`);}
}
}
await Promise.all(Array.from({length:4},()=>worker()));
for(const e of entries){e.status=e.eligible?taxa[e.scientific]?.status:e.reason;}
const data={schemaVersion:1,generatedAt:new Date().toISOString(),policy:{licenses:['cc0','cc-by','cc-by-sa'],minLongSide:800,minShortSide:450,qualityGrade:'research',exactTaxon:true,searchLimitPerScope:100},taxa,entries};
fs.writeFileSync(path.join(root,'map/assets/inaturalist-photos.json'),JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify({entries:entries.length,covered:entries.filter(e=>e.status==='selected').length,taxa:names.length,statuses:entries.reduce((a,e)=>(a[e.status]=(a[e.status]||0)+1,a),{})}));
