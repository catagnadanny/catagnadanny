const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..','map'),data=JSON.parse(fs.readFileSync(path.join(root,'assets/mapbiomas/series-metadata.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'mapbiomas-page.js'),'utf8');const context={module:{exports:{}},Uint8ClampedArray};vm.runInNewContext(source,context);const {colorize,readCoveragePNG,makeFilteredPNG,pngChunk,joinBytes}=context.module.exports;
test('Seis cortes principales y 21 clases de cobertura',()=>{assert.deepEqual(data.years,[2000,2005,2010,2015,2020,2025]);assert.equal(new Set(data.groups.flatMap(g=>g.items.map(i=>i.code))).size,21);assert.equal(data.projection,'EPSG:3857');});
for(const y of data.years)test('Ráster web de '+y+' conserva dimensiones y metadatos',()=>{const bytes=fs.readFileSync(path.join(root,data.yearsData[y].file));assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),1800);assert.equal(bytes.readUInt32BE(20),1731);assert.equal(data.yearsData[y].codes.length,21);assert.equal(bytes[25],0,'PNG de escala de grises, códigos sin color aplicado');});
test('Filtro mantiene colores oficiales y deja clase desactivada y NoData transparentes',()=>{const p=new Map([[3,[31,141,73]],[34,[147,223,230]]]);assert.deepEqual([...colorize(Uint8Array.of(3,34,0,99),p,new Set([34]))],[0,0,0,0,147,223,230,255,0,0,0,0,0,0,0,0]);assert.deepEqual([...colorize(Uint8Array.of(3),p,new Set([3,34]))],[31,141,73,255]);assert.deepEqual([...colorize(Uint8Array.of(3,34),p,new Set())],Array(8).fill(0));});
test('Mantiene el comparador y controles accesibles',()=>{const html=fs.readFileSync(path.join(root,'mapbiomas.html'),'utf8');for(const id of ['mb-from','mb-to','mb-mode','mb-split','mb-all','mb-none','mb-boundaries','mb-area','mb-play','mb-stats-body','mb-layer-list'])assert.match(html,new RegExp('id="'+id+'"'));assert.match(source,/clipPath=item.side==='left'/);assert.match(source,/new Set\(enabled\)/);assert.match(source,/S.legacyData\[year\]/);assert.match(source,/Información cuantitativa no disponible/);assert.match(source,/classifiedHa<=0/);});
test('Puente conserva enlaces antiguos y no altera geometrías SNAP',()=>{const src=fs.readFileSync(path.join(root,'mapbiomas-history.js'),'utf8');assert.match(src,/'2000','2005','2010','2015','2020','2024','2025','compare'/);assert.match(src,/destination.searchParams.set\(k,params.get\(k\)\)/);assert.match(src,/window.location.replace/);});

const stats=JSON.parse(fs.readFileSync(path.join(root,'assets/mapbiomas/area-stats.json'),'utf8'));
test('Estadísticas: 78 áreas, seis años, 21 categorías y totales coherentes',()=>{
 assert.equal(Object.keys(stats.areas).length,78);assert.deepEqual(stats.years,data.years);
 for(const area of Object.values(stats.areas)){assert.equal(Object.keys(area.years).length,6);assert.ok(area.geometryHa>0);
  for(const y of stats.years){const d=area.years[y];assert.equal(Object.keys(d.classes).length,21);assert.ok(d.classifiedHa>=0&&d.unclassifiedWithinRasterHa>=0&&d.outsideRasterGeometryHa>=0);assert.ok(Object.values(d.classes).every(v=>Number.isFinite(v)&&v>=0));assert.ok(Math.abs(Object.values(d.classes).reduce((a,b)=>a+b,0)-d.classifiedHa)<.012);}
 }
 assert.equal(stats.provenance.snapGitBlobSha,'2f8a36fedcccea0a064ace791c20c1d179de3a40');assert.equal(stats.provenance.sourceRasters.length,6);
});
test('Sin datos marinos y piloto 2024 no se presentan como cero observado',()=>{
 const noData=Object.values(stats.areas).filter(a=>stats.years.every(y=>a.years[y].classifiedHa===0));
 assert.equal(noData.length,1);assert.equal(noData[0].name,'Bajo Copé');assert.ok(!Object.values(stats.areas).some(a=>a.years[2024]));assert.match(source,/Cobertura parcial/);assert.match(source,/No se muestran ceros/);
});
test('Gráfico de seis cortes, límites fijos y CSV descargable',()=>{
 const html=fs.readFileSync(path.join(root,'mapbiomas.html'),'utf8');assert.match(html,/area-stats\.csv" download/);assert.match(source,/Evolución 2000–2025 por cobertura/);assert.match(source,/misma delimitación SNAP actual/);
 const csv=fs.readFileSync(path.join(root,'assets/mapbiomas/area-stats.csv'),'utf8');assert.equal(csv.trim().split(/\r?\n/).length,78*6*21+1);
});

// Prueba del formato y de los píxeles reales, no sólo de las dimensiones.
const {inflateSync,deflateSync}=require('node:zlib');
const coveragePalette=new Map(data.groups.flatMap(g=>g.items).map(i=>[i.code,[parseInt(i.color.slice(1,3),16),parseInt(i.color.slice(3,5),16),parseInt(i.color.slice(5,7),16)]]));
function pixels(source){
 const raw=inflateSync(Buffer.concat(source.compressed.map(c=>Buffer.from(c.subarray(8,c.length-4))))),out=new Uint8Array(source.width*source.height);assert.equal(raw.length,(source.width+1)*source.height);
 let k=0;for(let y=0;y<source.height;y++){const f=raw[k++];assert.ok(f<=4);for(let x=0;x<source.width;x++){const i=y*source.width+x,a=x?out[i-1]:0,b=y?out[i-source.width]:0,c=x&&y?out[i-source.width-1]:0,p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);const predictor=[0,a,b,(a+b)>>1,pa<=pb&&pa<=pc?a:pb<=pc?b:c][f];out[i]=(raw[k++]+predictor)&255;}}
 return out;
}
for(const year of data.years)test('PNG real '+year+': filtrado sin canvas, colores y códigos intactos',()=>{
 const src=readCoveragePNG(fs.readFileSync(path.join(root,data.yearsData[year].file)),false,data),original=pixels(src);const seen=new Set(original);seen.delete(0);assert.deepEqual([...seen].sort((a,b)=>a-b),data.yearsData[year].codes);
 assert.equal(original.reduce((sum,v)=>sum+Number(v!==0),0),data.yearsData[year].classifiedWebPixels);
 for(const selection of [new Set(coveragePalette.keys()),new Set([3,34]),new Set()]){
  const filtered=readCoveragePNG(makeFilteredPNG(src,coveragePalette,selection),true,data);
  assert.deepEqual(pixels(filtered),original,'El filtrado no modifica los valores de clase');
  for(const [code,rgb] of coveragePalette){assert.deepEqual(Array.from(filtered.colors.slice(code*3,code*3+3)),rgb);assert.equal(filtered.alpha[code],selection.has(code)?255:0);}
  assert.equal(filtered.alpha[0],0);assert.equal(filtered.alpha[255],0);
 }
});
test('Paleta indexada antigua: conserva colores, transparencia y códigos',()=>{
 const header=new Uint8Array(13),view=new DataView(header.buffer);view.setUint32(0,4);view.setUint32(4,1);header[8]=8;header[9]=3;
 const palette=Uint8Array.of(0,0,0,...coveragePalette.get(3),...coveragePalette.get(34),255,0,255);
 const src=readCoveragePNG(joinBytes([Uint8Array.of(137,80,78,71,13,10,26,10),pngChunk('IHDR',header),pngChunk('PLTE',palette),pngChunk('tRNS',Uint8Array.of(0,127)),pngChunk('IDAT',deflateSync(Uint8Array.of(0,0,1,2,3))),pngChunk('IEND',new Uint8Array())]),true,null);
 const filtered=readCoveragePNG(makeFilteredPNG(src,coveragePalette,new Set([3,34])),true,null);
 assert.deepEqual(Array.from(filtered.colors),Array.from(palette));assert.deepEqual(Array.from(filtered.alpha),[0,127,255,0]);assert.deepEqual(Array.from(pixels(filtered)),[0,1,2,3]);
});
test('Rechaza corrupción de PNG sin descartar archivos válidos por el navegador',()=>{
 const b=fs.readFileSync(path.join(root,data.yearsData[2000].file));b[50]^=1;assert.throws(()=>readCoveragePNG(b,false,data),/PNG de cobertura inválido/);assert.doesNotMatch(source,/getImageData|drawImage|toBlob/);
});
