// One-time, reproducible acquisition of public taxonomic metadata; no repository write.
import {readFileSync,writeFileSync} from 'node:fs';
const report=JSON.parse(readFileSync('docs/revision-especies-2026-12-08.json','utf8'));
const catalog=JSON.parse(readFileSync('map/assets/inaturalist-photos.json','utf8'));
const names=[...new Set(report.records.filter(r=>r.status==='pendiente'&&!/Octopus vulgaris|Crax globulosa|Buddleja coriaceae|Grallaria squint|Pyrrhura albifrons|Pleurothallis excelsa/.test(r.original)&&/^[A-Z][a-z]+ [a-z-]+(?: [a-z-]+)?$/.test(r.original)&&!r.original.endsWith(' spp')).map(r=>r.original))];
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const esc=encodeURIComponent;
async function json(url){try{const r=await fetch(url,{signal:AbortSignal.timeout(9000),headers:{'User-Agent':'BioSIG educational reference audit (https://catagnadanny.vercel.app)'}});if(!r.ok)return null;return await r.json();}catch{return null;}}
const rows=d=>Array.isArray(d)?d:Array.isArray(d?.results)?d.results:[];
const out={},queue=[...names];
const countries=new Intl.DisplayNames(['es'],{type:'region'});
function location(v){const c=v.country;if(typeof c==='string'&&/^[A-Z]{2}$/.test(c)){try{return countries.of(c);}catch{}}return typeof v.locality==='string'&&v.locality.length<=90?v.locality:null;}
async function work(){while(queue.length){const name=queue.shift();const m=await json('https://api.gbif.org/v1/species/match?strict=true&name='+esc(name));if(!m||m.matchType!=='EXACT'||norm(m.canonicalName)!==norm(name)||!['SPECIES','SUBSPECIES','VARIETY','FORM'].includes(m.rank)||!Number.isSafeInteger(m.usageKey))continue;
 const key=m.acceptedUsageKey||m.usageKey;
 const [details,profiles,distributions,red]=await Promise.all([json('https://api.gbif.org/v1/species/'+key),json('https://api.gbif.org/v1/species/'+key+'/speciesProfiles?limit=20'),json('https://api.gbif.org/v1/species/'+key+'/distributions?limit=30'),json('https://api.gbif.org/v1/species/'+key+'/iucnRedListCategory')]);
 const habitats=new Set();for(const p of rows(profiles)){if(p.terrestrial===true)habitats.add('Terrestre');if(p.freshwater===true)habitats.add('Agua dulce');if(p.marine===true)habitats.add('Marino');}
 const places=[...new Set(rows(distributions).map(location).filter(Boolean))].slice(0,12);
 const record={key,matchedKey:m.usageKey,name,canonical:details?.canonicalName||m.canonicalName,status:m.status||null,rank:m.rank,family:m.family||null,kingdom:m.kingdom||null,phylum:m.phylum||null,order:m.order||null,class:m.class||null,habitats:[...habitats],places,category:typeof red==='string'?red:red?.category||null};
 if(catalog.taxa[name]?.status!=='selected'&&m.status==='ACCEPTED'){
  const t=await json('https://api.inaturalist.org/v1/taxa?q='+esc(name)+'&is_active=true&per_page=15');
  const matches=rows(t).filter(t=>t.is_active===true&&norm(t.name)===norm(name)&&['species','subspecies'].includes(t.rank)&&Number.isSafeInteger(t.id));
  if(matches.length===1){const id=matches[0].id;record.inat=id;const obs=await json('https://api.inaturalist.org/v1/observations?taxon_id='+id+'&quality_grade=research&captive=false&photo_license=cc0,cc-by,cc-by-sa&photos=true&per_page=25&order_by=votes');
   for(const o of rows(obs)){if(o.taxon?.id!==id||o.quality_grade!=='research'||o.captive===true)continue;for(const p of o.photos||[]){const x=p.original_dimensions;if(!x||Math.max(x.width,x.height)<800||Math.min(x.width,x.height)<450||!['cc0','cc-by','cc-by-sa'].includes(p.license_code)||!p.attribution||!Number.isSafeInteger(p.id))continue;try{const u=new URL(p.url);if(u.protocol!=='https:'||!['inaturalist-open-data.s3.amazonaws.com','static.inaturalist.org'].includes(u.hostname)||!u.pathname.startsWith('/photos/'+p.id+'/'))continue;u.pathname=u.pathname.replace(/\/(?:square|thumb|small|medium|large)\.(jpg|jpeg|png|webp)$/i,'/large.$1');record.photo={url:u.href,photoId:p.id,observationId:o.id,credit:p.attribution,licenseCode:p.license_code,width:x.width,height:x.height,taxonId:id};break;}catch{}}if(record.photo)break;}
  }
 }
 out[name]=record;
}}
await Promise.all(Array.from({length:5},work));
const result={date:'2026-12-08',requested:names.length,received:Object.keys(out).length,taxa:out};writeFileSync('species-web-snapshot.json',JSON.stringify(result,null,2));
// Chunked log output permits inspection of the actual public metadata without relying on artifact transfer.
console.log('BIOSIG_SNAPSHOT_START');for(const [name,r] of Object.entries(out).sort())console.log('BIOSIG_ROW '+JSON.stringify([name,r]));console.log('BIOSIG_SNAPSHOT_END '+JSON.stringify({requested:names.length,received:Object.keys(out).length}));