/* BioSIG: información de visita y divulgación transcrita del Atlas SNAP 2026. */
function atlasVisitEscape(value){return String(value??'').replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));}
function atlasVisitText(value){return typeof value==='string'||typeof value==='number'?String(value).trim():'';}
function atlasVisitItems(value){return Array.isArray(value)?value.map(atlasVisitText).filter(Boolean):[];}
function atlasVisitIcon(name){
 const paths={
  route:'<path d="M5 19V9a4 4 0 0 1 8 0v6a3 3 0 0 0 6 0V5"/><circle cx="5" cy="20" r="2"/><path d="m16 7 3-3 3 3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  landscape:'<path d="m2 20 7-12 5 8 3-5 5 9H2Z"/><path d="m6 13 3 2 3-2"/><circle cx="18" cy="5" r="2"/>',
  facility:'<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/>',
  walking:'<circle cx="13" cy="4" r="2"/><path d="m9 20 2-7 2-5 3 4 4 1M5 13l4-5 4 1M11 13l5 7M5 20v-7"/>',
  recommendation:'<path d="M9 3h6l1 3h4v15H4V6h4l1-3Z"/><path d="m8 13 3 3 5-6"/>',
  restriction:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  contact:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  culture:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-4a6 6 0 0 1 12 0v4M16 5a3 3 0 0 1 0 6M19 21v-4a5 5 0 0 0-3-4"/>',
  education:'<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1ZM12 5v15M5 8h3M5 12h3M16 8h3M16 12h3"/>',
  carbon:'<path d="M20 3C8 3 3 8 5 15c7 3 15-2 15-12Z"/><path d="M3 21 15 9M9 15v-4M9 15h4"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4v14H3V7Z"/><circle cx="12" cy="13" r="4"/>',
  binoculars:'<path d="m4 5-2 12a3 3 0 0 0 6 0V5H4ZM16 5v12a3 3 0 0 0 6 0L20 5h-4ZM8 9h8M8 13h8"/><path d="M4 5V3h4v2M16 5V3h4v2"/>',
  tent:'<path d="m2 21 10-18 10 18H2ZM12 3v18M8 21l4-7 4 7"/>',
  bike:'<circle cx="5" cy="17" r="4"/><circle cx="19" cy="17" r="4"/><path d="m5 17 5-9 5 9H5ZM9 5h4M10 8V5M15 17l3-12h3"/>',
  boat:'<path d="m3 14 9 4 9-4-2 6H5l-2-6ZM12 3v14M12 4l7 7h-7M3 23l3-1 3 1 3-1 3 1 3-1 3 1"/>',
  waves:'<path d="m2 10 3-2 3 2 4-2 4 2 3-2 3 2M2 16l3-2 3 2 4-2 4 2 3-2 3 2M2 22l3-2 3 2 4-2 4 2 3-2 3 2"/><circle cx="12" cy="3" r="2"/>',
  fish:'<path d="M3 12c4-7 11-7 15-2l4-3v10l-4-3c-4 5-11 5-15-2Z"/><circle cx="8" cy="11" r=".8" fill="currentColor" stroke="none"/>',
  parking:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  restroom:'<path d="M5 3h5v8H5zM10 11h10a7 7 0 0 1-7 7H9M10 18v3h7v-4"/><path d="M6 8h3"/>',
  grill:'<path d="M4 11h16a8 8 0 0 1-16 0ZM8 17l-3 5M16 17l3 5M7 3v4M12 2v5M17 3v4M8 20h8"/>',
  picnic:'<path d="M4 8h16M2 15h20M8 8l-4 13M16 8l4 13M7 15h10"/>',
  bed:'<path d="M3 4v17M21 10v11M3 16h18M7 9h3a3 3 0 0 1 3 3v4M13 9h6a2 2 0 0 1 2 2v5"/><circle cx="7" cy="8" r="2"/>',
  water:'<path d="M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13Z"/><path d="M9 17a3 3 0 0 0 3 2"/>',
  marker:'<path d="M19 9c0 6-7 13-7 13S5 15 5 9a7 7 0 0 1 14 0Z"/><circle cx="12" cy="9" r="2.5"/>'
 };
 return '<svg class="atlas-visit-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.marker)+'</svg>';
}
function atlasVisitItemIcon(label,kind){
 const normalized=label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const matches=[[/fotograf/, 'camera'],[/avistamiento|observacion|mirador/,'binoculars'],[/camp|carpa/,'tent'],[/cicl|bicic/,'bike'],[/canot|kayak|canoa|lancha|bote/,'boat'],[/natacion|nadar|buce|snorkel/,'waves'],[/pesca/,'fish'],[/estacion|parqueadero/,'parking'],[/sanitari|bano|bateria/,'restroom'],[/parrilla|asadero/,'grill'],[/picnic|merender/,'picnic'],[/aloj|hosped|dormitor/,'bed'],[/agua|hidratacion/,'water'],[/montanismo|escalada/,'landscape'],[/sender|camin|recorrido/,'walking']];
 return matches.find(([pattern])=>pattern.test(normalized))?.[1]||(kind==='facilities'?'facility':'marker');
}
function atlasVisitImageSource(value){
 const source=atlasVisitText(value);
 if(!/^(?:\.\/)?assets\/[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g)$/i.test(source))return '';
 return source.split('/').some(segment=>segment==='..')?'':source;
}
function atlasVisitPhotoMarkup(photo,kind,page){
 if(!photo||typeof photo!=='object')return '';
 const source=atlasVisitImageSource(photo.src);if(!source)return '';
 const width=Number(photo.width),height=Number(photo.height),sourcePage=Number(photo.sourcePage||page);
 const dimensions=(Number.isInteger(width)&&width>0&&width<20000?' width="'+width+'"':'')+(Number.isInteger(height)&&height>0&&height<20000?' height="'+height+'"':'');
 const alt=atlasVisitText(photo.alt)||'Fotografía incluida en el Atlas SNAP 2026'+(Number.isInteger(sourcePage)?', página '+sourcePage:'');
 const caption=atlasVisitText(photo.caption),credit=atlasVisitText(photo.credit)||'Atlas SNAP 2026';
 const pageLabel=Number.isInteger(sourcePage)&&sourcePage>0?' · Página '+sourcePage:'';
 return '<figure class="atlas-visit-photo atlas-visit-photo-'+kind+'"><div class="atlas-visit-photo-media"><img class="atlas-visit-image" src="'+atlasVisitEscape(source)+'" alt="'+atlasVisitEscape(alt)+'"'+dimensions+' loading="lazy" decoding="async"><span class="atlas-image-fallback" hidden>Imagen no disponible</span></div><figcaption>'+(caption?'<p class="atlas-visit-photo-caption">'+atlasVisitEscape(caption)+'</p>':'')+'<details class="atlas-visit-photo-credit"><summary>Créditos de la imagen</summary><p>'+atlasVisitEscape(credit)+'<br><a href="https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/" target="_blank" rel="noopener">Atlas SNAP 2026'+pageLabel+' ↗</a></p></details></figcaption></figure>';
}
function atlasVisitHeading(title,icon){return '<div class="atlas-visit-panel-heading">'+atlasVisitIcon(icon)+'<h5>'+atlasVisitEscape(title)+'</h5></div>';}
function atlasVisitCopy(value){return '<p class="atlas-visit-copy">'+atlasVisitEscape(value)+'</p>';}
function atlasVisitGalleryMarkup(photos,kind,page){
 const items=(Array.isArray(photos)?photos:[]).map(photo=>atlasVisitPhotoMarkup(photo,kind,page)).filter(Boolean);
 return items.length?'<div class="atlas-visit-gallery'+(items.length===1?' atlas-visit-gallery-single':'')+'">'+items.join('')+'</div>':'';
}
function atlasVisitChipsMarkup(title,items,kind,icon){
 if(!items.length)return '';
 return '<section class="atlas-visit-panel atlas-visit-'+kind+'">'+atlasVisitHeading(title,icon)+'<ul class="atlas-visit-chips">'+items.map(item=>'<li>'+atlasVisitIcon(atlasVisitItemIcon(item,kind))+'<span>'+atlasVisitEscape(item)+'</span></li>').join('')+'</ul></section>';
}
function atlasVisitContactsMarkup(contacts){
 if(!Array.isArray(contacts))return '';
 const entries=contacts.filter(item=>item&&atlasVisitText(item.value)).map(item=>{
  const value=atlasVisitText(item.value);let href='';
  if(item.type==='email'&&/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/.test(value))href='mailto:'+encodeURIComponent(value).replace(/%40/g,'@');
  if(item.type==='phone'){
   const digits=value.replace(/[\s().-]/g,'');
   if(/^\+?[0-9]{7,15}$/.test(digits))href='tel:'+digits;
  }
  return '<li>'+(href?'<a href="'+atlasVisitEscape(href)+'">'+atlasVisitEscape(value)+'</a>':'<span>'+atlasVisitEscape(value)+'</span>')+'</li>';
 });
 return entries.length?'<section class="atlas-visit-panel atlas-visit-contacts">'+atlasVisitHeading('Contacto publicado','contact')+'<ul>'+entries.join('')+'</ul></section>':'';
}
function atlasVisitCarbonMarkup(carbon){
 if(!Array.isArray(carbon))return '';
 const entries=carbon.filter(item=>item&&atlasVisitText(item.label)&&atlasVisitText(item.value)&&atlasVisitText(item.unit));if(!entries.length)return '';
 const hasMillion=entries.some(item=>atlasVisitText(item.unit)==='MtC'),hasTonnes=entries.some(item=>atlasVisitText(item.unit)==='tC'),hasPerHectare=entries.some(item=>atlasVisitText(item.unit)==='tC/ha');
 const units=[hasMillion?'MtC: millones de toneladas de carbono.':'',hasTonnes?'tC: toneladas de carbono.':'',hasPerHectare?'tC/ha: toneladas de carbono por hectárea.':''].filter(Boolean).join(' ');
 return '<section class="atlas-carbon-section">'+atlasVisitHeading('Indicadores de carbono','carbon')+'<dl class="atlas-carbon-grid">'+entries.map(item=>'<div class="atlas-carbon-card'+(atlasVisitText(item.unit)==='MtC'?' atlas-carbon-stock':'')+'"><dt>'+atlasVisitEscape(item.label)+'</dt><dd>'+atlasVisitEscape(item.value)+' <span>'+atlasVisitEscape(item.unit)+'</span></dd></div>').join('')+'</dl>'+(units?'<p class="atlas-carbon-units">'+units+' Se conservan las unidades publicadas en la fuente.</p>':'')+'</section>';
}
function atlasVisitMarkup(a,page,options={}){
 const key=Number(page);if(!Number.isInteger(key)||key<1||key>10000||typeof window==='undefined')return '';
 const data=window.ATLAS_VISITS?.[key];if(!data||typeof data!=='object')return '';
 const images=window.ATLAS_VISIT_IMAGES?.[key]||{};
 const photoSections=Array.isArray(images.otherSections)?images.otherSections:[],extraSections=Array.isArray(data.extraSections)?data.extraSections:[];
 const sectionPhotos=sectionKey=>photoSections.filter(section=>section&&section.key===sectionKey).flatMap(section=>Array.isArray(section.photos)?section.photos:[]);
 const access=atlasVisitText(data.access),hours=atlasVisitText(data.hours),attractions=atlasVisitText(data.attractions),recommendations=atlasVisitText(data.recommendations),restrictions=atlasVisitText(data.restrictions),cultural=atlasVisitText(data.cultural),education=atlasVisitText(data.education),note=atlasVisitText(data.note);
 const accessPhoto=atlasVisitPhotoMarkup(images.access,'access',key),educationPhoto=atlasVisitPhotoMarkup(images.education,'education',key);
 const attractionGallery=options?.attractionPhotos===false?'':atlasVisitGalleryMarkup(images.attractions,'attraction',key);
 const culturalGallery=atlasVisitGalleryMarkup(sectionPhotos('cultural'),'culture',key),recommendationGallery=atlasVisitGalleryMarkup(sectionPhotos('recommendations'),'recommendation',key);
 const accessPanel=access||hours||accessPhoto?'<section class="atlas-visit-panel atlas-visit-access">'+atlasVisitHeading('Acceso y horarios','route')+(access||accessPhoto?'<div class="atlas-visit-access-body'+(!accessPhoto?' atlas-visit-no-photo':'')+'">'+accessPhoto+(access?atlasVisitCopy(access):'')+'</div>':'')+(hours?'<div class="atlas-visit-hours">'+atlasVisitIcon('clock')+'<div><h6>Horario publicado</h6>'+atlasVisitCopy(hours)+'</div></div>':'')+'</section>':'';
 const attractionsPanel=attractions||attractionGallery?'<section class="atlas-visit-panel atlas-visit-attractions">'+atlasVisitHeading('Atractivos y recorridos','landscape')+attractionGallery+(attractions?atlasVisitCopy(attractions):'')+'</section>':'';
 const optionPanels=[atlasVisitChipsMarkup('Facilidades',atlasVisitItems(data.facilities),'facilities','facility'),atlasVisitChipsMarkup('Actividades',atlasVisitItems(data.activities),'activities','walking')].filter(Boolean);
 const practical=[
  recommendations||recommendationGallery?'<section class="atlas-visit-panel atlas-visit-recommendations">'+atlasVisitHeading('Recomendaciones','recommendation')+recommendationGallery+(recommendations?atlasVisitCopy(recommendations):'')+'</section>':'',
  restrictions?'<section class="atlas-visit-panel atlas-visit-restrictions">'+atlasVisitHeading('Restricciones','restriction')+atlasVisitCopy(restrictions)+'</section>':'',
  atlasVisitContactsMarkup(data.contacts)
 ].filter(Boolean);
 const educationPanel=education||educationPhoto?'<section class="atlas-visit-panel atlas-visit-education">'+atlasVisitHeading('Educación ambiental','education')+'<div class="atlas-visit-education-body'+(!educationPhoto?' atlas-visit-no-photo':'')+'">'+educationPhoto+(education?atlasVisitCopy(education):'')+'</div></section>':'';
 const culturalPanel=cultural||culturalGallery?'<section class="atlas-visit-panel atlas-visit-culture">'+atlasVisitHeading('Datos socioculturales','culture')+culturalGallery+(cultural?atlasVisitCopy(cultural):'')+'</section>':'';
 const supplementary=['research','services'].map(sectionKey=>{
  const record=extraSections.find(section=>section&&section.key===sectionKey)||{},source=photoSections.find(section=>section&&section.key===sectionKey)||{};
  const copy=atlasVisitText(record.text),gallery=atlasVisitGalleryMarkup(sectionPhotos(sectionKey),sectionKey,key);if(!copy&&!gallery)return '';
  const title=atlasVisitText(record.title)||atlasVisitText(source.title)||(sectionKey==='research'?'Actividades de investigación':'Servicios');
  return '<section class="atlas-visit-panel atlas-visit-'+sectionKey+'">'+atlasVisitHeading(title,sectionKey==='research'?'education':'facility')+gallery+(copy?atlasVisitCopy(copy):'')+'</section>';
 }).filter(Boolean);
 const carbon=atlasVisitCarbonMarkup(data.carbon);
 if(!accessPanel&&!attractionsPanel&&!optionPanels.length&&!practical.length&&!educationPanel&&!culturalPanel&&!supplementary.length&&!carbon&&!note)return '';
 return '<section class="atlas-visit-section" aria-label="Visita y divulgación de '+atlasVisitEscape(a?.name||'esta área protegida')+'"><div class="atlas-section-heading"><span class="atlas-section-mark" aria-hidden="true">04</span><div><h4>Conocer y recorrer</h4><p>Acceso, experiencias y conservación</p></div></div><p class="atlas-visit-source-note">Información publicada en el Atlas SNAP 2026. Confirma condiciones de acceso y horarios con la administración del área antes de visitar.</p>'+(accessPanel||attractionsPanel?'<div class="atlas-visit-main">'+accessPanel+attractionsPanel+'</div>':'')+(optionPanels.length?'<div class="atlas-visit-options">'+optionPanels.join('')+'</div>':'')+(practical.length?'<div class="atlas-visit-practical">'+practical.join('')+'</div>':'')+(educationPanel||culturalPanel?'<div class="atlas-visit-context">'+educationPanel+culturalPanel+'</div>':'')+(supplementary.length?'<div class="atlas-visit-supplementary">'+supplementary.join('')+'</div>':'')+carbon+(note?'<p class="atlas-visit-record-note">'+atlasVisitEscape(note)+'</p>':'')+'</section>';
}
