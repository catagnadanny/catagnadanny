(function(){
'use strict';
const ATLAS='https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/';
const UNAVAILABLE='Información específica no disponible.';
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
const isBinomial=s=>/^[A-Z][a-z][A-Za-z-]* [a-z][a-z-]+(?: [a-z][a-z-]+)?$/.test(String(s||'').trim());
function recordFor(params,conservation,images,profiles){
 const page=params.get('page'),kind=params.get('kind'),index=params.get('index');
 if(!/^\d+$/.test(page||'')||!['flora','fauna'].includes(kind)||!(/^(0|[1-9]\d*)$/.test(index||'')))return null;
 const catalog=images[page],v=conservation[page]?.[kind]?.[Number(index)];
 if(!v||!catalog?.areaId||!profiles[catalog.areaId]||profiles[catalog.areaId].page!==Number(page))return null;
 const candidates=(catalog.species||[]).filter(x=>x.kind===kind&&x.common===v.common);
 const photo=candidates.find(x=>norm(x.scientific)===norm(v.scientific))||candidates[0]||null;
 return {page,kind,index:Number(index),species:v,photo,catalog,profile:profiles[catalog.areaId],nameReview:photo?.nameStatus==='review'};
}
function exactTaxon(results,name){
 if(!isBinomial(name)||!Array.isArray(results))return null;
 const matches=results.filter(t=>t?.is_active===true&&['species','subspecies','variety','form'].includes(t.rank)&&norm(t.name)===norm(name)&&Number.isSafeInteger(t.id)&&t.id>0);
 return matches.length===1?matches[0]:null;
}
function gbifMatch(t,name){
 if(!isBinomial(name)||!t||t.matchType!=='EXACT'||!['SPECIES','SUBSPECIES','VARIETY','FORM'].includes(t.rank)||!Number.isSafeInteger(t.usageKey)||t.usageKey<1)return null;
 const canonical=norm(t.canonicalName||t.species||'');
 if(canonical!==norm(name))return null;
 return t;
}
function openPhoto(t){
 const p=t?.default_photo,code=norm(p?.license_code);
 const licenses={'cc0':['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],'cc-by':['CC BY (según iNaturalist)','https://www.inaturalist.org/pages/licenses'],'cc-by-sa':['CC BY-SA (según iNaturalist)','https://www.inaturalist.org/pages/licenses']};
 if(!p||!licenses[code]||typeof p.attribution!=='string'||!p.attribution.trim()||!Number.isSafeInteger(p.id)||p.id<1)return null;
 try{const u=new URL(p.large_url||p.medium_url||p.url);if(u.protocol!=='https:'||!['inaturalist-open-data.s3.amazonaws.com','static.inaturalist.org'].includes(u.hostname)||!new RegExp('^/photos/'+p.id+'/').test(u.pathname))return null;
 u.pathname=u.pathname.replace(/\/(?:square|thumb|small|medium|large)\.(jpg|jpeg|png|webp)$/i,'/large.$1');
 return {url:u.href,source:'https://www.inaturalist.org/photos/'+p.id,credit:p.attribution,license:licenses[code][0],licenseURL:licenses[code][1]};
 }catch{return null;}
}

function highResolution(width,height){return Number.isFinite(width)&&Number.isFinite(height)&&Math.max(width,height)>=800&&Math.min(width,height)>=450;}
function reviewFor(rec){return typeof window==='undefined'?null:window.BIOSIG_NAME_REVIEW?.[rec.page+':'+rec.kind+':'+rec.index];}
function referenceAllowed(rec){return !rec.nameReview&&!reviewFor(rec)?.blockReference&&rec.photo?.status!=='withheld'&&isBinomial(rec.species.scientific);}
 // Keep the existing Atlas asset available even when external services are down.
 // Do not revive images withheld after the earlier identification audit.
 function localPhoto(rec){
  const p=rec.photo;
  if(!p||rec.nameReview||p.status==='withheld'||[1668,4586,4729].includes(p.sourceXref)||!/^assets\/atlas-images\/[A-Za-z0-9][A-Za-z0-9_-]{0,190}\.webp$/.test(p.src||''))return null;
  if(p.kind!==rec.kind||p.common!==rec.species.common||norm(p.scientific)!==norm(rec.species.scientific))return null;
  return p;
 }
 function localPhotoFigure(rec,p){
  const external=p.sourceType==='reference'||!!p.source;
  const caption=external?[p.author||p.credit,p.license,p.sourceNote].filter(Boolean).join(' · '):'Imagen original del Atlas SNAP 2026, página '+rec.page+' · Resolución original: '+p.width+' × '+p.height+' px.';
  const links=external?[['Fuente de la imagen',p.source],['Licencia',p.licenseUrl]].filter(([,url])=>url):[['Atlas SNAP 2026',ATLAS]];
  return figure(p.src,p.alt||rec.species.common,caption,links,true);
 }

function observationPhotos(results,taxon,local){
 if(!Array.isArray(results)||!taxon)return [];
 const out=[],seen=new Set();
 for(const obs of results){
  if(obs?.quality_grade!=='research'||obs.taxon?.id!==taxon.id||obs.captive===true||!Number.isSafeInteger(obs.id)||obs.id<1)continue;
  for(const p of Array.isArray(obs.photos)?obs.photos:[]){
   const photo=openPhoto({default_photo:p});
   if(!photo||seen.has(p.id))continue;
   const d=p.original_dimensions;
   if(d&&Number.isFinite(d.width)&&Number.isFinite(d.height)&&!highResolution(d.width,d.height))continue;
   seen.add(p.id);
   out.push({...photo,observation:'https://www.inaturalist.org/observations/'+obs.id,context:local?'Imagen de referencia de una observación de Ecuador continental y litoral, no necesariamente de esta área.':'Imagen de referencia del mismo taxón. No documenta presencia dentro de esta área.'});
  }
 }
 return out;
}
function getTaxon(name){
 return json(endpoint('https://api.inaturalist.org/v1/taxa',{q:name,locale:'es',is_active:true,per_page:15})).then(d=>exactTaxon(d.results,name));
}
function moderateResolution(width,height){return Number.isFinite(width)&&Number.isFinite(height)&&Math.max(width,height)>=700&&Math.min(width,height)>=450;}
function probePhoto(url,allowModerate=false){
 return new Promise(resolve=>{
  const img=new Image();img.referrerPolicy='no-referrer';img.decoding='async';
  let done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);img.onload=null;img.onerror=null;resolve(value);};
  const timer=setTimeout(()=>finish(null),15000);
  img.onload=()=>finish((highResolution(img.naturalWidth,img.naturalHeight)||(allowModerate&&moderateResolution(img.naturalWidth,img.naturalHeight)))?img:null);
  img.onerror=()=>finish(null);img.src=url;
 });
}
async function probeCachedPhoto(record){
 const local=window.BIOSIG_PHOTO_CACHE?.[record.url];
 if(typeof local==='string'&&/^assets\/reference-photos\/[a-f0-9]{24}\.(?:jpg|png|webp)$/.test(local)){const img=await probePhoto(local,record.moderateResolution===true);if(img)return img;}
 if(record.moderateResolution===true)return probePhoto(record.url,true);
 return probePhoto(record.url);
}
async function showReference(host,record,img,name){
 const caption=record.credit+' · '+record.context;
 const links=[['Fuente de la fotografía',record.source],[record.license,record.licenseURL]];
 if(record.observation)links.push(['Observación original',record.observation]);
 const label=record.mediaKind==='fotograma'?'Fotograma de referencia':'Fotografía de referencia';
 host.replaceChildren(el('h3',label),figure(record.url,name+' — '+label.toLowerCase(),caption,links,false,img),el('p','Resolución de la imagen cargada: '+img.naturalWidth+' × '+img.naturalHeight+' px.','sp-note'));
}
// A visual check is distinct from taxon, license and resolution checks.
const VISUALLY_REVIEWED_PHOTOS=Object.freeze({
  "Panthera onca": {
    "scientific": "Panthera onca",
    "url": "https://upload.wikimedia.org/wikipedia/commons/1/11/Jaguar_%28Panthera_onca_palustris%29_male_Three_Brothers_River_2_%28cropped%29.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Jaguar_(Panthera_onca_palustris)_male_Three_Brothers_River_2_(cropped).jpg",
    "credit": "Charles J. Sharp",
    "license": "CC BY-SA 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by-sa/4.0/",
    "width": 3217,
    "height": 1934,
    "context": "Fotografía de referencia de un jaguar silvestre en el Pantanal, Brasil, 10 de septiembre de 2015. Versión recortada publicada en Wikimedia Commons; no acredita presencia en esta área. Fotografía comprobada visualmente.",
    "visualStatus": "photograph",
    "replacesPhotoId": 53458442
  }
});
function reviewedPhoto(rec){
 if(!referenceAllowed(rec))return null;
 return Object.hasOwn(VISUALLY_REVIEWED_PHOTOS,rec.species.scientific)?VISUALLY_REVIEWED_PHOTOS[rec.species.scientific]:null;
}
const PUBLISHED_SPECIES_PHOTOS=Object.freeze({
"Pristimantis petersioides": {
    "scientific": "Pristimantis petersioides",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/Pristimantis_petersioides_(10.3897-evolsyst.5.62661)_Figure_3.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Pristimantis_petersioides_(10.3897-evolsyst.5.62661)_Figure_3.jpg",
    "credit": "Juan Carlos Sánchez (vistas vivas A/B) y Julio C. Carrión-Olmedo (vistas preservadas C/D); Carrión-Olmedo y Ron (2021), Evolutionary Systematics",
    "license": "CC BY 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Lámina original del holotipo, incluye vistas del ejemplar vivo y preservado; sin modificaciones. Ver descripción DOI 10.3897/evolsyst.5.62661."
  },
"Centrolene zarza": {
    "scientific": "Centrolene zarza",
    "url": "https://binary.pensoft.net/fig/814297/oo/file.jpg",
    "source": "https://doi.org/10.3897/zookeys.1149.96134",
    "credit": "Paul Székely, María Córdova-Díaz, Daniel Hualpa-Vega, Santiago Hualpa-Vega y Diana Székely · ZooKeys (2023)",
    "license": "CC BY 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Lámina fotográfica original de la descripción científica; vistas de ejemplares vivos, sin modificaciones. No representa todos los registros del área."
  },
  "Coendou sangay": {
    "scientific": "Coendou sangay",
    "url": "https://upload.wikimedia.org/wikipedia/commons/4/4c/Coendou_sangay.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Coendou_sangay.jpg",
    "credit": "Brito et al. (2026), PeerJ 14:e21382, fotografías de J. Brito en la publicación original; Wikimedia Commons no individualiza el autor de este archivo.",
    "license": "CC BY 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Referencia derivada de la publicación original (DOI 10.7717/peerj.21382), con resolución moderada de 727 × 621 px. BioSIG conserva el archivo sin ampliarlo ni modificarlo.",
    "moderateResolution": true,
    "width": 727,
    "height": 621
  },
  "Pristimantis erythros": {
    "scientific": "Pristimantis erythros",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/Pristimantis_erythros_-_2.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Pristimantis_erythros_-_2.jpg",
    "credit": "Juan C. Sánchez-Nivicela, Elvis Celi-Piedra, Valentina Posse-Sarmiento, Verónica L. Urgilés, Mario Yánez-Muñoz y Diego F. Cisneros-Heredia · ZooKeys (2018)",
    "license": "CC BY-SA 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by-sa/4.0/",
    "context": "Fotografía de referencia publicada en Wikimedia Commons a partir del artículo 10.3897/zookeys.751.20541. Resolución moderada (730 × 522 px); sin modificaciones de BioSIG.",
    "moderateResolution": true,
    "width": 730,
    "height": 522
  },
  "Neomorphus radiolosus": {
    "scientific": "Neomorphus radiolosus",
    "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/At_eye_level_with_the_Banded_Ground-Cuckoo_-_Un_poco_del_Choc%C3%B3.webm/960px-At_eye_level_with_the_Banded_Ground-Cuckoo_-_Un_poco_del_Choc%C3%B3.webm.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:At_eye_level_with_the_Banded_Ground-Cuckoo_-_Un_poco_del_Choc%C3%B3.webm",
    "credit": "Un poco del Chocó (2013)",
    "license": "CC BY 3.0",
    "licenseURL": "https://creativecommons.org/licenses/by/3.0/",
    "context": "Fotograma de vista previa generado por Wikimedia del video de alimentación. No es una fotografía de campo independiente. Enlace al video original en la fuente.",
    "mediaKind": "fotograma"
  },
"Lycalopex culpaeus": {
  "scientific": "Lycalopex culpaeus",
  "url": "https://upload.wikimedia.org/wikipedia/commons/7/7c/The_Culpeo_or_Andean_Fox_%28Lycalopex_culpaeus%29_14%2C000_ft_up_on_Mt._Cotopaxi%2C_Ecuador.jpg",
  "source": "https://commons.wikimedia.org/wiki/File:The_Culpeo_or_Andean_Fox_(Lycalopex_culpaeus)_14,000_ft_up_on_Mt._Cotopaxi,_Ecuador.jpg",
  "credit": "Dallas Krentzel",
  "license": "CC BY 2.0",
  "licenseURL": "https://creativecommons.org/licenses/by/2.0/",
  "context": "Fotografía de referencia del zorro andino, tomada en el Cotopaxi el 8 de junio de 2011 según Wikimedia Commons. Sin modificaciones."
},
"Ucides occidentalis": {
  "scientific": "Ucides occidentalis",
  "url": "https://upload.wikimedia.org/wikipedia/commons/2/27/Ucides_occidentalis.jpg",
  "source": "https://commons.wikimedia.org/wiki/File:Ucides_occidentalis.jpg",
  "credit": "Aaronmormot",
  "license": "CC BY-SA 4.0",
  "licenseURL": "https://creativecommons.org/licenses/by-sa/4.0/",
  "context": "Fotografía de referencia de Wikimedia Commons; no documenta presencia en el área protegida. Sin modificaciones."
},

  "Hyloscirtus tolkieni": {
    "scientific": "Hyloscirtus tolkieni",
    "url": "https://binary.pensoft.net/fig/797467",
    "source": "https://doi.org/10.3897/zookeys.1141.90290.figure2",
    "credit": "Juan C. Sánchez-Nivicela · Sánchez-Nivicela, Falcón-Reibán y Cisneros-Heredia (2023), ZooKeys 1141, figura 2",
    "license": "CC BY 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Cuatro vistas fotográficas del mismo ejemplar vivo (holotipo), según la publicación original. No es la imagen aportada de BioWeb. Se conserva la figura sin modificaciones."
  },
  "Atelopus bomolochos": {
    "scientific": "Atelopus bomolochos",
    "url": "https://www.eluniverso.com/resizer/v2/SNXGK3G44BGTZHK7K5BJAQDVP4.jpg?auth=7c3eceac49d4fd850f5f75edbf68f757b3a989b86d96094f26dd64e027b655a2&height=533&quality=75&smart=true&width=800",
    "source": "https://multimedia20stg.blob.core.windows.net/guias/Anfibios/14%20-%20Matorral%20Interandino/Amphibia%20Web%20Ecuador%20-%20Matorral%20interandino%20-%20Fotos.pdf#page=5",
    "credit": "Javier González de Rueda – BIOWEB",
    "license": "CC BY-NC-ND 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by-nc-nd/4.0/",
    "context": "Fotografía identificada en la guía fotográfica de Anfibios del Ecuador. Referencia alojada por El Universo; BioSIG no modifica la imagen. Uso educativo no comercial.",
    "alternatives": [
      {
        "scientific": "Atelopus bomolochos",
        "url": "https://multimedia20stg.blob.core.windows.net/especies/_mg_6493.jpg",
        "source": "https://multimedia20stg.blob.core.windows.net/guias/Anfibios/14%20-%20Matorral%20Interandino/Amphibia%20Web%20Ecuador%20-%20Matorral%20interandino%20-%20Fotos.pdf#page=5",
        "credit": "Javier González de Rueda – BIOWEB",
        "license": "CC BY-NC-ND 4.0",
        "licenseURL": "https://creativecommons.org/licenses/by-nc-nd/4.0/",
        "context": "Fotografía alternativa de la misma especie documentada en la guía fotográfica de BIOWEB. Uso educativo no comercial."
      }
    ]
  },
  "Chaetocercus berlepschi": {
    "scientific": "Chaetocercus berlepschi",
    "url": "https://multimedia20stg.blob.core.windows.net/especies/01_Chaetocercus%20berlepschi.jpg",
    "source": "https://bioweb.bio/galeria/Foto/Chaetocercus%20berlepschi/General/513794",
    "credit": "Roger Ahlman – BIOWEB",
    "license": "CC BY-NC-ND 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by-nc-nd/4.0/",
    "context": "Fotografía de referencia procedente de BIOWEB, presentada sin modificaciones para uso educativo no comercial.",
    "alternatives": [
      {
        "scientific": "Chaetocercus berlepschi",
        "url": "https://upload.wikimedia.org/wikipedia/commons/4/4e/Chaetocercus_berlepschi_35533145.jpg",
        "source": "https://commons.wikimedia.org/wiki/File:Chaetocercus_berlepschi_35533145.jpg",
        "credit": "Edison Ocaña",
        "license": "CC BY 4.0",
        "licenseURL": "https://creativecommons.org/licenses/by/4.0/",
        "observation": "https://www.inaturalist.org/observations/22923930",
        "context": "Fotografía alternativa de iNaturalist; licencia revisada en Wikimedia Commons. No acredita presencia en esta área."
      }
    ]
  },
  "Hyalinobatrachium mashpi": {
    "scientific": "Hyalinobatrachium mashpi",
    "url": "https://assets.realclear.com/images/57/572860_5_.jpg",
    "source": "https://doi.org/10.7717/peerj.13109",
    "credit": "Carlos Morochz · Guayasamin et al. (2022), PeerJ 10:e13109, figura 8A",
    "license": "CC BY 4.0",
    "licenseURL": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Referencia alternativa de la publicación que describe la especie: fotografía de cuidado parental, panel A de la figura 8, reproducido por RealClearScience. No es la fotografía aportada de Rebecca Brunner."
  }
});
function publishedPhoto(rec){
 if(!referenceAllowed(rec))return null;
 return Object.hasOwn(PUBLISHED_SPECIES_PHOTOS,rec.species.scientific)?PUBLISHED_SPECIES_PHOTOS[rec.species.scientific]:null;
}
function photoSourceNote(host,rec){
 const detail=window.BIOSIG_SPECIES_STUDY?.[rec.species.scientific];
 if(!detail?.photoNote)return;
 host.append(el('p',detail.photoNote,'sp-note'));
 if(detail.photoSources?.length)appendSources(host,detail.photoSources);
}
function catalogPhoto(rec,data){
 if(!referenceAllowed(rec)||data?.schemaVersion!==1)return null;
 const key=rec.page+':'+rec.kind+':'+rec.index;
 const entry=data.entries?.find(e=>e.key===key);
 const item=data.taxa?.[rec.species.scientific],p=item?.photo;
 if(entry?.status!=='selected'||entry.scientific!==rec.species.scientific||item?.status!=='selected'||!p)return null;
 if(p.scientific!==rec.species.scientific||p.taxonId!==item.taxonId||p.qualityGrade!=='research'||!highResolution(p.width,p.height)||!['cc0','cc-by','cc-by-sa'].includes(p.licenseCode))return null;
 if(!Number.isSafeInteger(p.observationId)||p.observation!=='https://www.inaturalist.org/observations/'+p.observationId)return null;
 const validated=openPhoto({default_photo:{id:p.photoId,url:p.url,license_code:p.licenseCode,attribution:p.credit}});
 if(!validated||validated.url!==p.url)return null;
 return p;
}
async function loadReference(rec,host){
 if(!referenceAllowed(rec))return;
 try{
  const manuallyReviewed=reviewedPhoto(rec),reviewed=manuallyReviewed||publishedPhoto(rec);
  if(reviewed){
   for(const candidate of [reviewed,...(reviewed.alternatives||[])]){
    if(candidate.scientific!==rec.species.scientific)continue;
    const img=await probeCachedPhoto(candidate);
    if(img){await showReference(host,candidate,img,rec.species.scientific);return;}
   }
   // Never fall back to the previously reported jaguar image.
   if(manuallyReviewed){host.replaceChildren(el('p','La fotografía de referencia adicional no pudo cargarse.','sp-note'),link('Consultar fuente de la fotografía',reviewed.source));photoSourceNote(host,rec);return;}
   // Other published alternatives may fall back to the licensed exact-taxon catalog.
  }
  const data=await json('assets/inaturalist-photos.json?v=1'),p=catalogPhoto(rec,data);
  if(p){const img=await probeCachedPhoto(p);if(img){await showReference(host,{...p,context:p.context+' Selección por taxón, licencia y resolución; revisión visual individual pendiente.'},img,rec.species.scientific);return;}
   host.replaceChildren(el('p','La fotografía externa adicional no pudo cargarse en este momento.','sp-note'),link('Consultar observación original',p.observation));return;
  }
  if(reviewed){host.replaceChildren(el('p','La referencia visual publicada no pudo cargarse. Puedes consultarla directamente en la fuente.','sp-note'),link('Consultar referencia visual original',reviewed.source));photoSourceNote(host,rec);return;}
  const status=data.entries?.find(e=>e.key===rec.page+':'+rec.kind+':'+rec.index)?.status;
  const message=status==='no_exact_active_taxon'?'Fotografía no disponible: no se obtuvo una coincidencia taxonómica activa exacta.':status==='request_failed'?'Fotografía no disponible: la consulta de este taxón no pudo completarse.':'No se encontró una fotografía de alta resolución que cumpla los criterios. No se muestra una ilustración ni una miniatura como sustituto.';
  host.replaceChildren(el('p',localPhoto(rec)?'No hay una fotografía adicional de alta resolución disponible. Se conserva la imagen original.':message,'sp-note'));photoSourceNote(host,rec); 
 }catch{
  host.replaceChildren(el('p',localPhoto(rec)?'No se pudo consultar el catálogo externo. La imagen original permanece disponible.':'No se pudo consultar el catálogo externo.','sp-note'));photoSourceNote(host,rec);
 }
}

function wikiPage(data,name){
 const pages=data?.query?.pages;
 if(!Array.isArray(pages)||pages.length!==1)return null;
 const p=pages[0];
 if(p.missing||p.pageprops?.disambiguation!==undefined||p.ns!==0||!Number.isSafeInteger(p.pageid)||typeof p.extract!=='string'||!p.extract.trim())return null;
 if(norm(p.title)!==norm(name)&&!norm(p.extract.slice(0,260)).includes(norm(name)))return null;
 return {text:p.extract.trim(),url:'https://es.wikipedia.org/?curid='+p.pageid,title:p.title};
}
function el(tag,text,cls){
 const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;
}
function link(label,url,external=true){
 const a=el('a',label);try{const u=new URL(url,location.href);if(u.protocol!=='https:'&&u.origin!==location.origin)return el('span',label);a.href=u.href;}catch{return el('span',label);}
 if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;
}
function box(title,cls=''){const s=el('section',null,'sp-box '+cls);s.append(el('h2',title));return s;}
function addField(dl,label,value){const row=el('div');row.append(el('dt',label),el('dd',value||UNAVAILABLE));dl.append(row);return row.lastChild;}
function appendSources(host,sources){const ul=el('ul',null,'sp-refs');for(const [name,url] of sources){const li=el('li');li.append(link(name,url));ul.append(li);}host.append(ul);}
function figure(src,alt,caption,links,original=false,loadedImage=null){
 const f=el('figure',null,'sp-figure'),stage=el('div',null,'sp-photo-stage'+(original?' sp-original':''));
 const a=link('',src),img=loadedImage||el('img');img.alt=alt;img.decoding='async';img.referrerPolicy='no-referrer';
 img.addEventListener('error',()=>{stage.replaceChildren(el('p','Fotografía no disponible. Consulta su fuente.','sp-unavailable'));},{once:true});
 a.append(img);stage.append(a);const cap=el('figcaption',caption,'sp-caption');
 for(const [label,url] of links){cap.append(document.createTextNode(' · '),link(label,url));}
 f.append(stage,cap);if(!loadedImage)img.src=src;return f;
}
const requestCache=new Map();
function json(url){
 if(requestCache.has(url))return requestCache.get(url);
 const p=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);try{const r=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('Fuente no disponible');return await r.json();}finally{clearTimeout(timer);}})();
 requestCache.set(url,p);p.catch(()=>requestCache.delete(url));return p;
}
function endpoint(base,params){const u=new URL(base);for(const [k,v] of Object.entries(params))u.searchParams.set(k,String(v));return u.href;}
async function enrich(rec,ui,curated){
 const name=rec.species.scientific;
 if(rec.nameReview||reviewFor(rec)?.blockReference||!isBinomial(name)){
  ui.status.textContent=reviewFor(rec)?.group?'Información de grupo documentada. No se realizan coincidencias automáticas de especie.':reviewFor(rec)?.taxon?'Referencia bibliográfica documentada; la identidad del registro original no se confirma automáticamente.':(rec.nameReview||reviewFor(rec)?.blockReference)?'Identificación no resuelta. Se conserva el nombre del Atlas y se explican las fuentes consultadas.':'El Atlas no aporta un nombre científico específico verificable. No se deduce una especie a partir del nombre común.';
  return;
 }
 ui.status.textContent='Consultando información externa del nombre científico…';
 const [gb,inat,wiki]=await Promise.allSettled([
  json(endpoint('https://api.gbif.org/v1/species/match',{name,strict:true})),
  getTaxon(name),
  json(endpoint('https://es.wikipedia.org/w/api.php',{action:'query',prop:'extracts|pageprops',exintro:1,explaintext:1,exchars:1000,redirects:1,format:'json',formatversion:2,origin:'*',titles:name}))
 ]);
 const g=gb.status==='fulfilled'?gbifMatch(gb.value,name):null;
 const taxon=inat.status==='fulfilled'?inat.value:null;
 const w=wiki.status==='fulfilled'?wikiPage(wiki.value,name):null;
 let count=0;
 if(g){
  count++;const key=g.acceptedUsageKey||g.usageKey;
  const dl=el('dl',null,'sp-info-list');
  for(const [label,field] of [['Reino','kingdom'],['Filo o división','phylum'],['Clase','class'],['Orden','order'],['Familia','family'],['Género','genus']])if(g[field])addField(dl,label,g[field]);
  addField(dl,'Nombre consultado en GBIF',g.scientificName||name);
  if(g.status)addField(dl,'Estado del nombre en la taxonomía de GBIF',g.status==='ACCEPTED'?'Aceptado':g.status==='SYNONYM'?'Sinónimo':g.status);
  ui.taxonomy.replaceChildren(dl);ui.refs.append(link('Ficha taxonómica GBIF','https://www.gbif.org/species/'+key),document.createTextNode(' · '),link('Registros en Ecuador (GBIF)','https://www.gbif.org/occurrence/search?taxon_key='+key+'&country=EC'),el('p','Los registros de ocurrencia no constituyen un inventario exhaustivo ni demuestran presencia actual dentro de un área protegida.','sp-note'));
  if(!curated?.family&&g.family)ui.family.textContent=g.family;
  const [pr,red]=await Promise.allSettled([
   json('https://api.gbif.org/v1/species/'+key+'/speciesProfiles?limit=20'),
   json('https://api.gbif.org/v1/species/'+key+'/iucnRedListCategory')
  ]);
  const rows=x=>Array.isArray(x)?x:Array.isArray(x?.results)?x.results:[];
  if(!curated?.habitat&&pr.status==='fulfilled'){
   const habitats=new Set();
   for(const v of rows(pr.value)){if(v.terrestrial===true)habitats.add('Terrestre');if(v.freshwater===true)habitats.add('Agua dulce');if(v.marine===true)habitats.add('Marino');}
   if(habitats.size){ui.habitat.textContent=[...habitats].join(', ')+' (clasificación general de GBIF).';}
  }
  // GBIF distribution lists can mix localities, countries and dataset-wide labels. Keep this field undetermined rather than treating that list as a species range.
  if(red.status==='fulfilled'){
   const labels={LC:'Preocupación menor',NT:'Casi amenazada',VU:'Vulnerable',EN:'En peligro',CR:'En peligro crítico',EW:'Extinta en estado silvestre',EX:'Extinta',DD:'Datos insuficientes',NE:'No evaluada'};
   const code=typeof red.value==='string'?red.value:red.value?.category||red.value?.iucnRedListCategory;
   if(Object.hasOwn(labels,code)){const p=el('p','Categoría global referida por GBIF: '+labels[code]+' ('+code+'). Verifica la fecha y el ámbito de la evaluación.','sp-note');ui.conservation.append(p,link('Consultar Lista Roja de la UICN','https://www.iucnredlist.org/search?query='+encodeURIComponent(name)));}
  }
 }
 if(taxon){
  count++;ui.refs.append(link('Ficha de iNaturalist','https://www.inaturalist.org/taxa/'+taxon.id),document.createTextNode(' · '),link('Fotografías y observaciones','https://www.inaturalist.org/taxa/'+taxon.id+'/browse_photos'),el('p','Las fotografías de referencia no prueban un registro dentro de esta área.','sp-note'));
 }
 if(w){
  count++;ui.wiki.hidden=false;ui.wiki.append(el('p',w.text),el('p','Extracto introductorio de Wikipedia en español, consultado en línea. No es evidencia local.','sp-note'),link('Artículo: '+w.title,w.url),document.createTextNode(' · '),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
  if(!curated?.description)ui.description.textContent='Consulta el resumen general de la especie en la sección inferior, atribuido a Wikipedia.';
 }
 ui.status.textContent=count?'Fuentes externas disponibles: '+count+' de 3. Los campos no documentados permanecen sin información específica.':'No se obtuvo información externa con una coincidencia exacta. Se conserva la ficha original del Atlas y sus fuentes.';
}
function start(){
 const main=$('contenido');const params=new URLSearchParams(location.search),rec=recordFor(params,ATLAS_CONSERVATION,window.ATLAS_IMAGES,ATLAS_PROFILES);
 if(!rec){main.replaceChildren(el('h1','Ficha de especie no disponible'),el('p','El enlace no identifica un registro válido del catálogo.'),link('Volver al mapa SIG','index.html',false));return;}
 const {species:v,photo,catalog}=rec;const name=v.scientific||'',area=catalog.areaName||catalog.areaId;
 const preserved=(params.get('compare')||'').split(',').filter((id,i,arr)=>Object.hasOwn(ATLAS_PROFILES,id)&&arr.indexOf(id)===i).slice(0,2);
 const areaLink='index.html?area='+encodeURIComponent(catalog.areaId)+'&view=ficha'+(preserved.length?'&compare='+encodeURIComponent(preserved.join(',')):'');
 $('sp-back').href=areaLink;
 
 document.title=v.common+' · BioSIG';
 const intro=el('section',null,'sp-intro');
 intro.append(el('p','BIOSIG · '+(rec.kind==='flora'?'FLORA':'FAUNA')+' DEL ECUADOR','sp-kicker'),el('h1',v.common),el('p',name?(rec.nameReview?'Nombre del Atlas en revisión: ':'')+name:'Nombre científico no documentado en el Atlas','sp-scientific'));
 const loc=el('p','Especie o grupo destacado en: ');loc.append(link(area,areaLink,false),document.createTextNode(' · '),link('Atlas SNAP 2026, página '+rec.page,ATLAS));intro.append(loc);
 const layout=el('div',null,'sp-grid');
 const extra=box('Fotografía de la especie','sp-reference');
 const original=localPhoto(rec),remote=el('div',null,'sp-remote-photo');
 if(original){
  const local=el('div',null,'sp-atlas-photo');
  local.append(el('h3',original.source?'Imagen de referencia del catálogo':'Imagen original del Atlas'),localPhotoFigure(rec,original));
  extra.append(local);
 }
 if(referenceAllowed(rec)){
  remote.append(el('p','Cargando fotografía de referencia adicional…','sp-status'));
  extra.append(remote);
 }else if(!original){
  const note=photo?.status==='withheld'?'Fotografía en revisión. No se muestra una imagen con identificación no confirmada.':'Fotografía no disponible. El nombre del Atlas no permite seleccionar una imagen de una especie concreta con seguridad.';
  extra.append(el('p',note,'sp-unavailable'));if(photo?.status==='withheld'&&photo.reviewNote)extra.append(el('p',photo.reviewNote,'sp-note'));
 }
 const nameReview=reviewFor(rec);
 if(nameReview){const note=el('div',null,'sp-note');note.append(el('p',nameReview.group?'Grupo biológico documentado: '+nameReview.group.rank:nameReview.taxon?'Taxón de referencia bibliográfica: '+nameReview.taxon:'Identificación pendiente de contraste'),el('p',nameReview.note));if(nameReview.source)appendSources(note,[nameReview.source]);if(nameReview.sources?.length)appendSources(note,nameReview.sources);intro.append(note);if(original&&nameReview.blockReference)extra.append(el('p','Imagen conservada del catálogo original. No constituye confirmación de la identidad ni de la presencia local del taxón de referencia.','sp-note'));}
 const direct=!rec.nameReview&&!nameReview?.blockReference?window.BIOSIG_SPECIES_STUDY?.[name]:null;
 const related=!rec.nameReview&&nameReview?.taxon?window.BIOSIG_SPECIES_STUDY?.[nameReview.taxon]:null;
 const curated=direct||related||null;
 const gbifOffline=!rec.nameReview&&!nameReview?.blockReference?window.BIOSIG_GBIF_SNAPSHOT?.[name]:null;
 const group=nameReview?.group;
 if(!referenceAllowed(rec)&&curated?.photoSources){extra.append(el('p',curated.photoNote||'Consultar referencias visuales externas.','sp-note'));appendSources(extra,curated.photoSources);}
 const learning=box('Información biológica');const dl=el('dl',null,'sp-info-list');
 const family=addField(dl,'Familia',curated?.family||group?.family||gbifOffline?.family),description=addField(dl,'Descripción e identificación',curated?.description||group?.description),habitat=addField(dl,'Hábitat',curated?.habitat||group?.habitat||(gbifOffline?.habitats?.length?gbifOffline.habitats.join(', ')+' (clasificación general de GBIF, consultada el 8 de diciembre de 2026).':null)),distribution=addField(dl,'Distribución',curated?.distribution||group?.distribution),role=addField(dl,'Función ecológica',curated?.role||group?.role),conservation=addField(dl,'Conservación y amenazas',curated?.conservation||group?.conservation);
 if(group){learning.append(el('p','Nivel de identificación del Atlas: '+group.rank+'. La información corresponde al grupo, no a una especie determinada.','sp-note'));appendSources(learning,group.sources?.length?group.sources:[group.source]);}
 if(!curated&&gbifOffline)learning.append(el('p','Ficha parcial: metadatos taxonómicos almacenados localmente. La descripción, distribución, función ecológica y amenazas específicas aún necesitan fuentes.','sp-note'));
 if(!direct&&related)learning.append(el('p','Síntesis del taxón de referencia, no una identificación confirmada del ejemplar original.','sp-note'));
 learning.append(dl);if(curated?.sources){learning.append(el('h3','Fuentes de esta síntesis'));appendSources(learning,curated.sources);}
 layout.append(learning);
 const taxonomyBox=box('Clasificación taxonómica y fuentes externas'),status=el('p','Consultando…','sp-status'),taxonomy=el('div',UNAVAILABLE,'sp-note'),refs=el('div');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const snapshot=window.BIOSIG_SPECIES_REFERENCE_INDEX?.[name];
 if(!curated&&!group&&name&&!rec.nameReview&&isBinomial(name)){const pending=el('p','Síntesis local pendiente de revisión editorial. Consulta el nombre en las fuentes taxonómicas; sus resultados no demuestran presencia en el área.','sp-note');pending.append(document.createTextNode(' '),link('Buscar en GBIF','https://www.gbif.org/species/search?q='+encodeURIComponent(name)));if(rec.kind==='flora')pending.append(document.createTextNode(' · '),link('Buscar en Kew POWO','https://powo.science.kew.org/results?q='+encodeURIComponent(name)));taxonomyBox.append(pending);}
 if(snapshot&&!rec.nameReview){const offline=el('p','Referencia taxonómica del catálogo local, verificada el '+snapshot.date+': ','sp-note');offline.append(link('iNaturalist · '+name,'https://www.inaturalist.org/taxa/'+snapshot.id));taxonomyBox.append(offline);}
 if(gbifOffline){
 const local=el('dl',null,'sp-info-list');
 for(const [label,k] of [['Reino','kingdom'],['Filo o división','phylum'],['Clase','class'],['Orden','order'],['Familia','family']])if(gbifOffline[k])addField(local,label,gbifOffline[k]);
 addField(local,'Nombre consultado',gbifOffline.name);
 addField(local,'Nombre canónico indicado por GBIF',gbifOffline.canonical);
 addField(local,'Estado del nombre según GBIF',gbifOffline.status==='ACCEPTED'?'Aceptado':'Sinónimo (no sustituye el rótulo del Atlas)');
 taxonomy.replaceChildren(local);
 refs.append(el('p','Metadatos GBIF guardados el 8 de diciembre de 2026. No constituyen evidencia de presencia en el área protegida. La taxonomía puede diferir entre fuentes.','sp-note'),link('Registro del nombre en GBIF','https://www.gbif.org/species/'+gbifOffline.matchedKey),document.createTextNode(' · '),link('Nombre aceptado en GBIF','https://www.gbif.org/species/'+gbifOffline.key));
 const red={LEAST_CONCERN:'LC · Preocupación menor',NEAR_THREATENED:'NT · Casi amenazada',VULNERABLE:'VU · Vulnerable',ENDANGERED:'EN · En peligro',CRITICALLY_ENDANGERED:'CR · En peligro crítico',DATA_DEFICIENT:'DD · Datos insuficientes'};
 if(gbifOffline.status==='ACCEPTED'&&Object.hasOwn(red,gbifOffline.category)){conservation.append(el('p','Categoría global referida por el servicio GBIF: '+red[gbifOffline.category]+'. Fecha de evaluación no disponible en la respuesta; contrasta la evaluación original.','sp-note'),link('Consultar evaluación de la UICN','https://www.iucnredlist.org/search?query='+encodeURIComponent(name)));}
 }
 if(group||related){const local=el('dl',null,'sp-info-list');addField(local,'Nivel de referencia',group?group.rank:'Taxón bibliográfico (no identificación del ejemplar)');addField(local,'Familia',group?.family||related?.family);if(related)addField(local,'Nombre de referencia',nameReview.taxon);taxonomy.replaceChildren(local);}
 taxonomyBox.append(status,taxonomy,refs);layout.append(taxonomyBox);
 const wiki=box('Descripción general complementaria');wiki.hidden=true;layout.append(wiki);
 const activity=box('Aprende con esta ficha','sp-activity');activity.append(el('p',rec.kind==='flora'?'Observa las características de la planta. ¿Qué relación puedes proponer entre su forma y el ambiente? Contrasta tu explicación con una fuente.':'Observa los rasgos del animal. ¿Qué relación puede existir entre ellos, su alimentación y el ambiente? Contrasta tu explicación con una fuente.'),el('p','Registra nombre, área, fuente y fecha. Distingue la observación de la imagen, el dato documentado y tu hipótesis.'));layout.append(activity);
 main.replaceChildren(intro,extra,layout);
 if(referenceAllowed(rec))loadReference(rec,remote);
 enrich(rec,{status,taxonomy,refs,wiki,family,description,habitat,distribution,role,conservation},curated).catch(()=>{status.textContent='No fue posible consultar información externa. La ficha original y sus fuentes permanecen disponibles.';});
}
if(typeof module==='object'&&module.exports)module.exports={recordFor,isBinomial,exactTaxon,gbifMatch,openPhoto,wikiPage,highResolution,referenceAllowed,observationPhotos,catalogPhoto,reviewedPhoto,publishedPhoto,localPhoto};
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}
})();
