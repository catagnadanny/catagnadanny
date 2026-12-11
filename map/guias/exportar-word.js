// Read the form synchronously so subsequent edits cannot alter a download in progress.
function captureGuide(content) {
  const answers = [...content.querySelectorAll('textarea')].filter(input => !input.closest('table') && input.value)
    .map(input => ({key:input.dataset.field, label:input.getAttribute('aria-label'), text:input.value}));
  const tables = [...content.querySelectorAll('table')].filter(table =>
    [...table.querySelectorAll('textarea')].some(input => input.value))
    .map(table => ({
      headers:[...table.tHead.rows[0].cells].map(cell => cell.textContent),
      rows:[...table.tBodies[0].rows].map(row => [...row.cells].map(cell =>
        cell.querySelector('textarea')?.value ?? cell.textContent))
    }));
  return {answers,tables};
}

const wordNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const relNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const mimeWord = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const escapeXml = value => String(value).replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'')
  .replace(/[<>&"']/g, char => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[char]));
const xmlText = node => Array.from(node.getElementsByTagNameNS(wordNS,'t'),t=>t.textContent).join('');
function parseXml(source) {
  const doc = new DOMParser().parseFromString(source,'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Documento XML no válido');
  return doc;
}
function paragraph(doc,text) {
  const p = doc.createElementNS(wordNS,'w:p');
  const run = doc.createElementNS(wordNS,'w:r');
  for (const [index,line] of text.split(/\r\n?|\n/).entries()) {
    if (index) run.append(doc.createElementNS(wordNS,'w:br'));
    const t = doc.createElementNS(wordNS,'w:t');
    t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');
    t.textContent = line.replace(/[^\u0009\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'');
    run.append(t);
  }
  p.append(run);
  return p;
}
function replaceRows(doc,table,rows) {
  const originals = [...table.children].filter(n => n.localName==='tr');
  const model = originals[1];
  for (const row of originals.slice(1)) row.remove();
  for (const values of rows) {
    const row = model.cloneNode(true);
    const cells = [...row.children].filter(n=>n.localName==='tc');
    if (cells.length!==values.length) throw new Error('Matriz incompatible');
    cells.forEach((cell,i)=>{
      for (const child of [...cell.children]) if (child.localName!=='tcPr') child.remove();
      cell.append(paragraph(doc,values[i]));
    });
    table.append(row);
  }
}
// An embedded Package keeps arbitrary files inside the DOCX, including PDFs and spreadsheets.
function embeddedFile(file, bytes) {
  const safeName = file.name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_');
  const ascii = Uint8Array.from((safeName.replace(/[^\x20-\x7e]/g,'_')+'\0'),c=>c.charCodeAt(0));
  const number = n => new Uint8Array([n,n>>>8,n>>>16,n>>>24]);
  const parts = [new Uint8Array([2,0]), ascii, ascii, number(0), number(ascii.length), ascii, number(bytes.length),bytes];
  const size = parts.reduce((sum,b)=>sum+b.length,0);
  const native = new Uint8Array(size+4);
  native.set(number(size));
  let offset=4;
  for (const part of parts) {native.set(part,offset);offset+=part.length;}
  const storage=CFB.utils.cfb_new({CLSID:'0C00030000000000C000000000000046'});
  CFB.utils.cfb_add(storage,'\x01Ole10Native',native);
  CFB.utils.cfb_add(storage,'\x01Ole',new Uint8Array([1,0,0,2,...Array(16).fill(0)]));
  return new Uint8Array(CFB.write(storage,{type:'array'}));
}
function objectIcon() {
  const canvas=document.createElement('canvas');canvas.width=180;canvas.height=48;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#e9efec';ctx.fillRect(0,0,180,48);
  ctx.fillStyle='#173c35';ctx.font='bold 20px sans-serif';ctx.fillText('Abrir archivo',20,31);
  return canvas.toDataURL('image/png').split(',')[1];
}
async function addEvidence(zip,doc,rels,types,anchor,files) {
  const relation=(id,kind,target)=>{
    const el=rels.createElementNS(rels.documentElement.namespaceURI,'Relationship');
    el.setAttribute('Id',id);el.setAttribute('Type',relNS+'/'+kind);el.setAttribute('Target',target);rels.documentElement.append(el);
  };
  const part=(name,mime)=>{
    const el=types.createElementNS(types.documentElement.namespaceURI,'Override');
    el.setAttribute('PartName','/word/'+name);el.setAttribute('ContentType',mime);types.documentElement.append(el);
  };
  const icon='media/biosig-archivo.png';
  for (const [i,file] of files.entries()) {
    const n=i+1, bytes=new Uint8Array(await file.arrayBuffer());
    let markup;
    const ext=bytes[0]===137 && bytes[1]===80?'png':bytes[0]===255 && bytes[1]===216?'jpeg':null;
    let dimensions;
    if (ext) {
      const url=URL.createObjectURL(file);
      try {const img=new Image();img.src=url;await img.decode();dimensions=[img.naturalWidth,img.naturalHeight];}
      catch { /* Retain undecodable originals as embedded files. */ }
      finally {URL.revokeObjectURL(url);}
    }
    if (dimensions) {
      const name='media/biosig-'+n+'.'+ext, rid='biosigImage'+n;
      zip.file('word/'+name,bytes);part(name,'image/'+ext);relation(rid,'image',name);
      const [w,h]=dimensions, scale=Math.min(9525,5900000/w,6500000/h);
      const x=Math.max(1,Math.round(w*scale)),y=Math.max(1,Math.round(h*scale));
      markup='<w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="'+x+'" cy="'+y+'"/><wp:docPr id="'+(100000+n)+'" name="'+escapeXml(file.name)+'"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="'+escapeXml(file.name)+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+x+'" cy="'+y+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>';
    } else {
      if (!zip.file('word/'+icon)) {
        zip.file('word/'+icon,objectIcon(),{base64:true});part(icon,'image/png');relation('biosigIcon','image',icon);
      }
      const name='embeddings/biosig-'+n+'.bin',rid='biosigFile'+n,shape='_x0000_i'+(2000+n);
      zip.file('word/'+name,embeddedFile(file,bytes));part(name,'application/vnd.openxmlformats-officedocument.oleObject');relation(rid,'oleObject',name);
      markup='<w:object><v:shape xmlns:v="urn:schemas-microsoft-com:vml" id="'+shape+'" coordsize="21600,21600" path="m,l21600,0 21600,21600 0,21600xe" style="width:90pt;height:24pt"><v:imagedata r:id="biosigIcon"/></v:shape><o:OLEObject xmlns:o="urn:schemas-microsoft-com:office:office" Type="Embed" ProgID="Package" ShapeID="'+shape+'" DrawAspect="Icon" ObjectID="_'+(1000000000+n)+'" r:id="'+rid+'"/></w:object>';
    }
    const graphic=parseXml('<w:p xmlns:w="'+wordNS+'" xmlns:r="'+relNS+'"><w:r>'+markup+'</w:r></w:p>').documentElement;
    anchor.before(paragraph(doc,file.name),doc.importNode(graphic,true));
  }
}
async function downloadWorkbook(id,snapshot,files) {
  const response=await fetch('cuaderno-biosig.docx');
  if (!response.ok) throw new Error('Plantilla no disponible');
  let blob=await response.blob();
  if (snapshot.answers.length || snapshot.tables.length || files.length) {
    const zip=await JSZip.loadAsync(blob);
    const paths=['word/document.xml','word/_rels/document.xml.rels','[Content_Types].xml'];
    const docs=await Promise.all(paths.map(async path=>parseXml(await zip.file(path).async('string'))));
    const [doc,rels,types]=docs, body=doc.getElementsByTagNameNS(wordNS,'body')[0];
    const blocks=[...body.children];
    const start=blocks.findIndex(b=>xmlText(b)==='GUÍA '+id);
    const stop=blocks.findIndex((b,i)=>i>start && /^(GUÍA (2A|2B|3A|3B)|EVALUACIÓN)$/.test(xmlText(b)) && xmlText(b)!=='GUÍA '+id);
    if(start<0 || stop<0) throw new Error('Guía no localizada en Word');
    const section=blocks.slice(start,stop), tables=section.filter(b=>b.localName==='tbl');
    const header=t=>[...t.getElementsByTagNameNS(wordNS,'tr')[0].getElementsByTagNameNS(wordNS,'tc')].map(xmlText);
    for (const matrix of snapshot.tables) {
      const target=tables.find(t=>JSON.stringify(header(t))===JSON.stringify(matrix.headers));
      if (!target) throw new Error('Matriz no localizada en Word');
      replaceRows(doc,target,matrix.rows);
    }
    const evidence=tables.find(t=>header(t)[0]==='Archivo, referencia o enlace');
    const anchor=evidence.nextElementSibling;
    const titles={'decision-y-alternativas':{'2B':'Plan de verificación','3A':'Propuesta de diagnóstico','3B':'Guion de microclase'}[id],
      'revision-y-mejora':'¿Qué observación recibiste y qué mejoraste en tu trabajo?',
      'interpretacion-de-las-coberturas':'Diferencias comparables y explicación de hábitat que podrías verificar'};
    for (const answer of snapshot.answers) {
      if(answer.key==='fuentes-y-archivos-de-evidencia') {replaceRows(doc,evidence,[[answer.text,'']]);continue;}
      const title=titles[answer.key] || answer.label;
      const index=section.findIndex(b=>b.localName==='p' && xmlText(b).replace(/^\d+\.\s*/,'')===title);
      let first=index+1;
      while(index>=0 && first<section.length && section[first].localName==='p' && xmlText(section[first]) && first<=index+2) first++;
      if(index>=0 && section[first]?.localName==='p' && !xmlText(section[first])) {
        section[first].before(paragraph(doc,answer.text));
        for(let i=first;section[i]?.localName==='p' && !xmlText(section[i]);i++) section[i].remove();
      } else {anchor.before(paragraph(doc,answer.label),paragraph(doc,answer.text));}
    }
    await addEvidence(zip,doc,rels,types,anchor,files);
    paths.forEach((path,i)=>zip.file(path,new XMLSerializer().serializeToString(docs[i])));
    blob=await zip.generateAsync({type:'blob',mimeType:mimeWord,compression:'DEFLATE'});
  }
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download='Cuaderno BioSIG - Guía '+id+'.docx';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
