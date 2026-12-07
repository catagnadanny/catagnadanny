import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));

// The archive is the source; this directory is regenerated before checks/builds.
function materializeArchive(root,name){
 let archiveBytes;
 if(name==='atlas-visit-images'){
  const manifest=JSON.parse(readFileSync(join(root,'source-assets',name+'.parts.json'),'utf8'));
  if(manifest.version!==1||!Array.isArray(manifest.parts)||!manifest.parts.length||manifest.parts.length>64||!/^[a-f0-9]{64}$/.test(manifest.sha256))throw new Error('Invalid visit-image archive index.');
  const seen=new Set();
  archiveBytes=Buffer.concat(manifest.parts.map(part=>{
   if(typeof part!=='string'||!/^atlas-visit-images\.part[0-9]{2}$/.test(part)||seen.has(part))throw new Error('Invalid visit-image archive part.');
   seen.add(part);return readFileSync(join(root,'source-assets',part));
  }));
  if(createHash('sha256').update(archiveBytes).digest('hex')!==manifest.sha256)throw new Error('Visit-image archive checksum mismatch.');
 }else archiveBytes=readFileSync(join(root,'source-assets',name+'.json.gz'));
 const payload=JSON.parse(gunzipSync(archiveBytes,{maxOutputLength:64*1024*1024}).toString('utf8'));
 if(payload.version!==1||!Array.isArray(payload.files)||!payload.files.length)throw new Error('Invalid Atlas image archive.');
 const names=new Set();
 const files=payload.files.map(entry=>{
  if(!entry||typeof entry.name!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,190}\.webp$/.test(entry.name)||names.has(entry.name))throw new Error('Unsafe or repeated Atlas image filename.');
  names.add(entry.name);
  if(typeof entry.data!=='string'||typeof entry.sha256!=='string'||!/^[a-f0-9]{64}$/.test(entry.sha256))throw new Error('Invalid image metadata: '+entry.name);
  const bytes=Buffer.from(entry.data,'base64');
  if(bytes.toString('base64')!==entry.data||createHash('sha256').update(bytes).digest('hex')!==entry.sha256)throw new Error('Atlas image checksum mismatch: '+entry.name);
  if(bytes.length<12||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw new Error('Invalid WebP image: '+entry.name);
  return {name:entry.name,bytes};
 });
 // Validate the whole archive before replacing generated assets.
 const destination=join(root,'map','assets',name);
 rmSync(destination,{recursive:true,force:true});
 mkdirSync(destination,{recursive:true});
 for(const file of files)writeFileSync(join(destination,file.name),file.bytes);
 return files.length;
}

export function materializeAtlasImages(root=projectRoot){
 return materializeArchive(root,'atlas-images')+materializeArchive(root,'atlas-visit-images');
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 console.log('Atlas: '+materializeAtlasImages()+' fotografías preparadas.');
}
