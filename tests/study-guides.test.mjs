import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bibliography,photos,thesisSections} from '../data.js';
import {buildStudyGuides,renderStudyGuide} from '../scripts/render-study-guides.mjs';
import {htmlDocument} from './lesson-dom.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const origin='https://biosig.test';
const ids=['2A','2B','3A','3B'];
const sourcePath=id=>'map/assets/guides/guia-'+id+'.md';
const readerPath=id=>'map/guias/guia-'+id+'.html';
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const normalize=text=>String(text).replace(/\s+/g,' ').trim();
const plainInline=text=>normalize(String(text).replace(/\[([^\]]+)\]\(([^)]*)\)/g,'$1').replace(/`([^`]*)`/g,'$1').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\*([^*]+)\*/g,'$1').replace(/\\([\\`*_[\]{}()#+.!|<>-])/g,'$1'));
const cells=line=>line.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(plainInline);
const divider=line=>/^\s*\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(line);

function checkCompleteGuide(markdown,html,id){
 const document=htmlDocument(html),article=document.getElementById('guide-document');
 assert.ok(article,'La guía tiene un documento de lectura propio');
 assert.equal(article.dataset.guideId,id);
 assert.equal(article.querySelectorAll('h1').length,1,'El documento tiene un único título principal');
 assert.equal(article.querySelectorAll('details').length,article.querySelectorAll('details.guide-optional').length,'Solo los complementos se despliegan');
 assert.equal(document.querySelectorAll('iframe').length,0,'La guía no imprime una lección embebida');
 const text=normalize(article.textContent);let position=0;
 for(const raw of markdown.split(/\r?\n/)){
  const line=raw.trim();if(!line||divider(line))continue;
  const fragments=line.startsWith('|')?cells(line):[plainInline(line.replace(/^#{1,6}\s+/,'').replace(/^(?:[-+*]|\d+[.)])\s+/,''))];
  for(const fragment of fragments.filter(Boolean)){
   const found=text.indexOf(fragment,position);
   assert.ok(found>=position,'La guía '+id+' conserva en orden: '+fragment.slice(0,150));
   position=found+fragment.length;
  }
 }
 const expectedHeadings=markdown.split(/\r?\n/).filter(line=>/^#{1,6}\s+/.test(line)).map(line=>plainInline(line.replace(/^#{1,6}\s+/,'')));
 assert.deepEqual(article.querySelectorAll('h1,h2,h3,h4,h5,h6,summary').map(node=>normalize(node.textContent)),expectedHeadings,'Se conservan todos los apartados, incluida la ampliación');
 for(const required of ['Tu entrega','Preguntas de análisis espacial','Rúbrica formativa','Opcional · QGIS','Revisión de la rúbrica integrada'])assert.ok(expectedHeadings.some(heading=>heading.startsWith(required)),'El original conserva '+required);
 const expectedTables=[];let current=[];
 for(const line of markdown.split(/\r?\n/)){
  if(line.trim().startsWith('|')){if(!divider(line))current.push(cells(line));}
  else if(current.length){expectedTables.push(current);current=[];}
 }
 if(current.length)expectedTables.push(current);
 const actualTables=article.querySelectorAll('table').map(table=>table.querySelectorAll('tr').map(row=>row.querySelectorAll('th,td').map(cell=>normalize(cell.textContent))));
 assert.deepEqual(actualTables,expectedTables,'Las matrices y rúbricas conservan filas, columnas y celdas vacías');
 const allIds=document.querySelectorAll('[id]').map(node=>node.id);
 assert.equal(allIds.length,new Set(allIds).size,'Los destinos de navegación son únicos');
 for(const link of document.querySelectorAll('a[href^="#"]'))assert.ok(document.getElementById(link.getAttribute('href').slice(1)),'El índice tiene destino: '+link.getAttribute('href'));
 return document;
}

function semanticURL(value,base){
 const url=new URL(value,base);
 return {origin:url.origin,pathname:url.pathname,query:[...url.searchParams].sort(([a],[b])=>a.localeCompare(b)),hash:url.hash};
}

test('Las cuatro guías publicadas conservan íntegros los Markdown, las matrices y las ampliaciones',()=>{
 for(const id of ids)checkCompleteGuide(read(sourcePath(id)),read(readerPath(id)),id);
});

test('El generador reproduce el lector publicado desde los cuatro originales sin perder contenido al compilar',async t=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'biosig-study-guides-'));
 t.after(()=>fs.rmSync(temporary,{recursive:true,force:true}));
 fs.mkdirSync(path.join(temporary,'map/assets/guides'),{recursive:true});
 for(const id of ids)fs.copyFileSync(path.join(root,sourcePath(id)),path.join(temporary,sourcePath(id)));
 const result=await buildStudyGuides({root:temporary});
 assert.equal(result.count,4);
 assert.deepEqual(result.files.slice().sort(),ids.map(readerPath).sort());
 for(const id of ids){
  const built=fs.readFileSync(path.join(temporary,readerPath(id)),'utf8');
  assert.equal(built,read(readerPath(id)),'El lector publicado está actualizado con el MD y el generador: '+id);
 }
 for(const file of ['styles.css','print.js'])assert.equal(fs.readFileSync(path.join(result.outputDir,file),'utf8'),read('map/guias/'+file),'El build incluye el recurso del lector: '+file);
});

test('Los enlaces mantienen su destino original al trasladar la lectura desde assets/guides a guias',()=>{
 for(const id of ids){
  const markdown=read(sourcePath(id)),document=htmlDocument(read(readerPath(id))),sourceURL=origin+'/'+sourcePath(id),readerURL=origin+'/'+readerPath(id);
  const links=document.getElementById('guide-document').querySelectorAll('a[href]');
  for(const [,label,href] of markdown.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)){
   const expected=semanticURL(href,href.startsWith('#')?readerURL:sourceURL);
   assert.ok(links.some(link=>normalize(link.textContent)===plainInline(label)&&JSON.stringify(semanticURL(link.href,readerURL))===JSON.stringify(expected)),id+' conserva el destino de '+label);
  }
  for(const element of document.querySelectorAll('a[href],link[href],script[src],img[src]')){
   const value=element.getAttribute('href')||element.getAttribute('src'),url=new URL(value,readerURL);
   assert.ok(['https:','http:','mailto:'].includes(url.protocol),'Se utiliza un protocolo permitido: '+value);
   if(url.origin!==origin){if(element.tagName==='A'&&element.getAttribute('target')==='_blank')assert.ok((element.getAttribute('rel')||'').split(/\s+/).includes('noopener'));continue;}
   assert.ok(fs.existsSync(path.join(root,decodeURIComponent(url.pathname))),'Existe el destino local de '+id+': '+value);
   if(url.pathname===new URL(readerURL).pathname&&url.hash)assert.ok(document.getElementById(url.hash.slice(1)),'El fragmento local existe');
  }
 }
 const fixture=renderStudyGuide('# Guía de prueba\n\nMetadatos\n\n## Objetivo\n\n[Mapa](../../mapbiomas.html?mode=compare&area=HB01001#mb-map) y [capa](../protected-areas.geojson).\n\n[Volver](#objetivo).',{id:'2A'});
 const document=htmlDocument(fixture),links=document.getElementById('guide-content').querySelectorAll('a');
 const map=links.find(link=>link.textContent==='Mapa'),layer=links.find(link=>link.textContent==='capa');
 assert.deepEqual(semanticURL(map.href,origin+'/map/guias/guia-2A.html'),semanticURL('/map/mapbiomas.html?mode=compare&area=HB01001#mb-map',origin));
 assert.equal(new URL(layer.href,origin+'/map/guias/guia-2A.html').pathname,'/map/assets/protected-areas.geojson');
 assert.equal(links.find(link=>link.textContent==='Volver').href,'#objetivo');
});

test('Cada lector abre el caso SIG correcto y conserva el Markdown editable de esa misma guía',()=>{
 for(const id of ids){
  const document=htmlDocument(read(readerPath(id))),base=origin+'/'+readerPath(id);
  const tools=document.querySelector('.guide-tools'),mapLink=tools.querySelectorAll('a').find(link=>new URL(link.href,base).pathname==='/map/index.html');
  assert.ok(mapLink,'Acceso al caso '+id);
  assert.equal(new URL(mapLink.href,base).searchParams.get('compare'),null,'El caso corresponde a la guía '+id);
  const word=tools.querySelector('a[href="cuaderno-biosig.docx"]');
  assert.ok(word?.hasAttribute('download'));
  assert.equal(word.textContent,'Descargar cuaderno en Word');
  const editable=tools.querySelector('a.editable[download]');
  assert.ok(editable);
  assert.equal(new URL(editable.href,base).pathname,'/'+sourcePath(id),'La descarga es el original de la misma guía');
  assert.ok(!tools.querySelectorAll('a').some(link=>link.href.includes('ficha-de-trabajo')),'El lector no sustituye la guía con la ficha general de una lección');
 }
});

test('Imprimir requiere pulsar el botón y actúa únicamente sobre la guía abierta',()=>{
 const script=read('map/guias/print.js');
 for(const id of ids){
  const document=htmlDocument(read(readerPath(id))),printed=[];
  const otherDocument={print(){throw new Error('No debe imprimirse la ventana de la lección');}};
  const window={document,parent:otherDocument,top:otherDocument,print(){printed.push(document.getElementById('guide-document').dataset.guideId);}};
  vm.runInNewContext(script,{window,document});
  assert.deepEqual(printed,[],'Abrir la guía no inicia la impresión: '+id);
  const button=document.getElementById('print-guide');assert.ok(button);assert.equal(button.type,'button');
  button.click();assert.deepEqual(printed,[id],'Se imprime la guía actualmente abierta');
  assert.ok(document.getElementById('guide-content').textContent.includes('Revisión de la rúbrica integrada'),'El documento que se imprime incluye el tramo final');
 }
});

test('El renderizador escapa HTML y descarta enlaces ejecutables sin bloquear fuentes seguras',()=>{
 const markdown='# Guía <img src=x onerror=alert(1)>\n\nDescripción <script>alert(1)</script>\n\n## Objetivo\n\n<img src=x onerror=alert(2)>\n\n[Web](https://example.org/fuente?a=1&b=2) [Correo](mailto:docente@example.org) [Ancla](#objetivo)\n\n[JS](javascript:alert%281%29) [Mayúsculas](JaVaScRiPt:alert%282%29) [Datos](data:text/html;base64,PHNjcmlwdD4=) [Archivo](file:///etc/passwd) [VB](vbscript:msgbox%281%29) [Control](java\tscript:alert%281%29)\n\n## Objetivo\n\nSección repetida con destino propio.';
 const html=renderStudyGuide(markdown,{id:'2A'}),document=htmlDocument(html),content=document.getElementById('guide-document');
 assert.equal(content.querySelectorAll('script,img,iframe').length,0,'El HTML proporcionado se presenta como texto');
 assert.ok(content.textContent.includes('<script>alert(1)</script>'));
 assert.ok(content.textContent.includes('<img src=x onerror=alert(2)>'));
 for(const element of document.querySelectorAll('*'))assert.ok(!Object.keys(element.attrs).some(name=>/^on/i.test(name)),'No se inyectan manejadores de eventos');
 const links=content.querySelectorAll('a[href]');
 assert.deepEqual(links.map(link=>link.textContent),['Web','Correo','Ancla'],'Solo los destinos seguros se convierten en enlaces');
 for(const link of links)assert.ok(['https:','mailto:'].includes(new URL(link.href,origin+'/'+readerPath('2A')).protocol));
 const headings=content.querySelectorAll('h2');assert.equal(new Set(headings.map(node=>node.id)).size,2,'Los títulos repetidos no crean identificadores duplicados');
});

function portalContext(){
 const element=()=>({innerHTML:'',setAttribute(){},removeAttribute(){},focus(){},classList:{remove(){},toggle(){return false;}}});
 const context=vm.createContext({bibliography,photos,thesisSections,console,URL,Date,location:{hash:'#inicio'},window:{scrollTo(){},addEventListener(){}},document:{querySelector:element,querySelectorAll:()=>[],addEventListener(){},title:''}});
 vm.runInContext(read('app.js').replace(/^import .*?;\n/,''),context);
 return context;
}

function assertReaderLink(document,id,base){
 const expected='/'+readerPath(id),link=document.querySelectorAll('a[href]').find(link=>new URL(link.href,base).pathname===expected);
 assert.ok(link,'Existe un acceso HTML a la guía '+id);
 assert.ok(!link.hasAttribute('download'),'Leer la guía abre una página, no una descarga');
 return link;
}

test('Los catálogos, la lección y MapBiomas utilizan los mismos lectores HTML y separan las fichas',()=>{
 const context=portalContext(),catalog=htmlDocument(vm.runInContext('guidesView()',context));
 for(const id of ids){
  const card=catalog.getElementById('guia-'+id);assert.ok(card);
  assertReaderLink(card,id,origin+'/');
  const mapLink=card.querySelectorAll('a').find(link=>new URL(link.href,origin+'/').pathname==='/map/index.html');
  assert.equal(new URL(mapLink.href,origin+'/').searchParams.get('compare'),null);
 }
 for(const unit of [1,2]){
  const material=htmlDocument(vm.runInContext('unit('+unit+')',context));
  for(const id of unit===1?['2A','2B']:['3A','3B'])assertReaderLink(material,id,origin+'/');
 }
 const geo=JSON.parse(read('map/assets/protected-areas.geojson'));
 const mapContext=vm.createContext({PROTECTED_AREAS:geo,window:{},esc:value=>String(value)});
 vm.runInContext(read('map/explorer.js'),mapContext);
 const hub=htmlDocument(vm.runInContext('guideHubMarkup()',mapContext));
 for(const id of ids)assertReaderLink(hub,id,origin+'/map/index.html');
 const mapbiomas=htmlDocument(read('map/mapbiomas.html'));
 for(const id of ['2B','3A'])assertReaderLink(mapbiomas,id,origin+'/map/mapbiomas.html');
 const lesson=htmlDocument(read('recursos/ecuador-megadiverso/index.html')),panel=lesson.querySelector('.finish-panel');
 assert.ok(panel);
 for(const id of ['2A','2B'])assertReaderLink(panel,id,origin+'/recursos/ecuador-megadiverso/index.html');
 assert.ok(!panel.querySelectorAll('a').some(link=>link.href.includes('ficha-de-trabajo')),'Las guías tienen su lector; la ficha de la lección queda en las orientaciones docentes');
 assert.ok(lesson.querySelector('.teacher-section a[href="ficha-de-trabajo.html"]'),'La ficha de la lección sigue disponible como recurso distinto');
});
