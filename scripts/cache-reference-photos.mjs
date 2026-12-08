import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
function explicitPhotos(source,name){const marker='const '+name+'=Object.freeze(';const start=source.indexOf(marker);if(start<0)return {};const at=start+marker.length,end=source.indexOf('});',at);return JSON.parse(source.slice(at,end+1));}
function allowed(p,explicit=false){
 if(!p?.url||!p.credit||!p.source||!p.licenseURL)return false;
 try{const u=new URL(p.url);if(u.protocol!=='https:'||u.username||u.password)return false;
 if(explicit)return /^CC BY(?:-SA)? (?:2\.0|3\.0|4\.0)$/.test(p.license)&&(u.hostname==='upload.wikimedia.org'||(u.hostname==='commons.wikimedia.org'&&u.pathname.startsWith('/wiki/Special:FilePath/'))||(u.hostname==='binary.pensoft.net'&&/^\/fig\/\d+\/oo\/file\.jpg$/.test(u.pathname))||(u.hostname==='thumb.wikimedia.org'&&u.pathname.startsWith('/wikipedia/commons/thumb/')));
 return ['cc0','cc-by','cc-by-sa'].includes(p.licenseCode)&&p.qualityGrade==='research'&&p.width>=450&&p.height>=450&&Math.max(p.width,p.height)>=800&&['inaturalist-open-data.s3.amazonaws.com','static.inaturalist.org'].includes(u.hostname)&&Number.isSafeInteger(p.photoId)&&u.pathname.startsWith('/photos/'+p.photoId+'/');
 }catch{return false;}
}
function format(bytes,type){if(type==='image/jpeg'&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'jpg';if(type==='image/png'&&bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a')return 'png';if(type==='image/webp'&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')return 'webp';return null;}
async function limitedBytes(response,limit){if(Number(response.headers.get('content-length'))>limit)throw Error('large photo');const chunks=[];let total=0;for await(const chunk of response.body){total+=chunk.length;if(total>limit)throw Error('large photo');chunks.push(Buffer.from(chunk));}return Buffer.concat(chunks,total);}
export async function cacheReferencePhotos({root='.',dist='dist',enabled=false,request=fetch}={}){
 const host=join(dist,'map','assets'),index=join(host,'reference-photo-cache.js'),folder=join(host,'reference-photos');await mkdir(host,{recursive:true});const mapping={};
 if(!enabled){await writeFile(index,'window.BIOSIG_PHOTO_CACHE = {};\n');return {cached:0,candidates:0};}
 const catalog=JSON.parse(await readFile(join(root,'map','assets','inaturalist-photos.json'),'utf8')),source=await readFile(join(root,'map','species-detail.js'),'utf8');
 const reviewed=explicitPhotos(source,'VISUALLY_REVIEWED_PHOTOS'),published=explicitPhotos(source,'PUBLISHED_SPECIES_PHOTOS'),candidates=new Map();
 for(const p of [...Object.values(reviewed),...Object.values(published)].flatMap(p=>[p,...(p.alternatives||[])]))if(allowed(p,true))candidates.set(p.url,p);
 for(const [name,item] of Object.entries(catalog.taxa)){const p=item.photo;if(!reviewed[name]&&item.status==='selected'&&p?.scientific===name&&p.taxonId===item.taxonId&&allowed(p))candidates.set(p.url,p);}
 const queue=[...candidates.values()];await mkdir(folder,{recursive:true});const deadline=Date.now()+35000,global=AbortSignal.timeout(35000);let bytesSaved=0;const maxTotal=90*1024*1024;
 async function worker(){while(queue.length&&Date.now()<deadline){const p=queue.shift();try{const response=await request(p.url,{redirect:'follow',signal:AbortSignal.any([global,AbortSignal.timeout(7000)]),headers:{'User-Agent':'BioSIG educational resource (https://catagnadanny.vercel.app)'}});if(!response.ok||!response.body)continue;const final=new URL(response.url||p.url);if(final.protocol!=='https:'||!['upload.wikimedia.org','thumb.wikimedia.org','binary.pensoft.net','inaturalist-open-data.s3.amazonaws.com','static.inaturalist.org'].includes(final.hostname))continue;const type=response.headers.get('content-type')?.split(';')[0],bytes=await limitedBytes(response,8*1024*1024),ext=format(bytes,type);if(!ext||bytesSaved+bytes.length>maxTotal)continue;const name=createHash('sha256').update(p.url).digest('hex').slice(0,24)+'.'+ext;bytesSaved+=bytes.length;await writeFile(join(folder,name),bytes);mapping[p.url]='assets/reference-photos/'+name;}catch{/* A failed external download never blocks deployment; the original reference remains. */}}}
 await Promise.all(Array.from({length:10},worker));await writeFile(index,'/* Original credits and licenses remain in species-detail.js and inaturalist-photos.json. */\nwindow.BIOSIG_PHOTO_CACHE = '+JSON.stringify(mapping,null,2)+';\n');return {cached:Object.keys(mapping).length,candidates:candidates.size};
}
