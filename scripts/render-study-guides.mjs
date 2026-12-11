import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join,posix} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
const GUIDE_CONFIG={
 '2A':{lesson:'ecuador-megadiverso'},
 '2B':{lesson:'ecuador-megadiverso'},
 '3A':{lesson:'conservacion-biodiversidad'},
 '3B':{lesson:'conservacion-biodiversidad'}
};
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// Resolve against the canonical Markdown, not against the generated reader.
function linkTarget(raw,{sourcePath,outputPath}){
 const value=raw.trim();
 if(!value||/[\u0000-\u001f\u007f]/u.test(value))return null;
 if(value.startsWith('#'))return value;
 const absolute=/^[a-z][a-z0-9+.-]*:/i.test(value)||value.startsWith('//');
 try{
  const url=new URL(value,'https://biosig.invalid/'+sourcePath.replace(/^\//,''));
  if(!['http:','https:','mailto:'].includes(url.protocol))return null;
  if(absolute)return url.href;
  if(value.startsWith('/'))return url.pathname+url.search+url.hash;
  let path=posix.relative(posix.dirname(outputPath),url.pathname.replace(/^\//,''));
  if(!path)path=posix.basename(outputPath);
  if(url.pathname.endsWith('/')&&!path.endsWith('/'))path+='/';
  return path+url.search+url.hash;
 }catch{return null;}
}
function linkHtml(label,target){
 const external=/^(?:https?:|mailto:)/i.test(target);
 return '<a href="'+escapeHtml(target)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+label+'</a>';
}
function inline(text,context,depth=0,allowLinks=true){
 if(depth>12)return escapeHtml(text);
 let result='',i=0;
 while(i<text.length){
  if(text[i]==='\\'&&i+1<text.length&&/[\\`*_[\]{}()#+.!|<>-]/.test(text[i+1])){result+=escapeHtml(text[i+1]);i+=2;continue;}
  if(text[i]==='`'){
   const close=text.indexOf('`',i+1);
   if(close>i+1){result+='<code>'+escapeHtml(text.slice(i+1,close))+'</code>';i=close+1;continue;}
  }
  if(text.startsWith('**',i)){
   const close=text.indexOf('**',i+2);
   if(close>i+2){result+='<strong>'+inline(text.slice(i+2,close),context,depth+1,allowLinks)+'</strong>';i=close+2;continue;}
  }
  if(text[i]==='*'&&text[i+1]!==' '){
   const close=text.indexOf('*',i+1);
   if(close>i+1){result+='<em>'+inline(text.slice(i+1,close),context,depth+1,allowLinks)+'</em>';i=close+1;continue;}
  }
  if(allowLinks&&text[i]==='['){
   const bracket=text.indexOf('](',i+1);
   if(bracket!==-1){
    let end=bracket+2,level=1;
    for(;end<text.length;end++){
     if(text[end]==='\\'){end++;continue;}
     if(text[end]==='(')level++;
     if(text[end]===')'&&--level===0)break;
    }
    if(level===0){
     const label=inline(text.slice(i+1,bracket),context,depth+1,false);
     const raw=text.slice(bracket+2,end).trim();
     const target=linkTarget(raw.startsWith('<')&&raw.endsWith('>')?raw.slice(1,-1):raw,context);
     result+=target?linkHtml(label,target):label+' <span class="unlinked-target">('+escapeHtml(raw)+')</span>';
     i=end+1;continue;
    }
   }
  }
  if(allowLinks&&/^https?:\/\//i.test(text.slice(i))&&(i===0||/[\s(<]/.test(text[i-1]))){
   const match=text.slice(i).match(/^https?:\/\/[^\s<>"`]+/i);
   if(match){
    let raw=match[0];
    while(/[.,;:!?]$/.test(raw))raw=raw.slice(0,-1);
    while(raw.endsWith(')')&&(raw.match(/\)/g)||[]).length>(raw.match(/\(/g)||[]).length)raw=raw.slice(0,-1);
    while(raw.endsWith(']'))raw=raw.slice(0,-1);
    const target=linkTarget(raw,context);
    if(target&&raw){result+=linkHtml(escapeHtml(raw),target);i+=raw.length;continue;}
   }
  }
  result+=escapeHtml(text[i]);i++;
 }
 return result;
}
function tableCells(line){
 let text=line.trim();if(text.startsWith('|'))text=text.slice(1);if(text.endsWith('|')&&!text.endsWith('\\|'))text=text.slice(0,-1);
 const cells=[];let part='',code=false;
 for(let i=0;i<text.length;i++){
  if(text[i]==='\\'&&i+1<text.length){part+=text[i]+text[++i];continue;}
  if(text[i]==='`')code=!code;
  if(text[i]==='|'&&!code){cells.push(part.trim());part='';}else part+=text[i];
 }
 cells.push(part.trim());return cells;
}
const headingMatch=line=>line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
const listMatch=line=>line.match(/^ {0,3}([-+*]|\d+[.)])\s+(.+)$/);
const divider=line=>tableCells(line).every(cell=>/^:?-{3,}:?$/.test(cell));
const isTable=(lines,i)=>i+1<lines.length&&lines[i].includes('|')&&lines[i+1].includes('|')&&divider(lines[i+1]);
function headingText(text){return text.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/[`*]/g,'');}
function renderBody(lines,context){
 const output=[],headings=[],slugs=new Map();let optionalOpen=false;
 let i=0,tableCount=0,lastHeading='Matriz de trabajo';
 const startsBlock=n=>headingMatch(lines[n])||listMatch(lines[n])||isTable(lines,n)||/^ {0,3}```/.test(lines[n])||/^ {0,3}(?:-\s*){3,}$/.test(lines[n]);
 while(i<lines.length){
  if(!lines[i].trim()){i++;continue;}
  const heading=headingMatch(lines[i]);
  if(heading){
   const level=heading[1].length,text=heading[2],plain=headingText(text);
   const base=plain.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'seccion';
   const seen=(slugs.get(base)||0)+1;slugs.set(base,seen);const id=base+(seen>1?'-'+seen:'');
   if(level===2 && optionalOpen){output.push('</details>');optionalOpen=false;}
   if(level===2 && plain.startsWith('Opcional · ')){
    output.push('<details class="guide-optional" id="'+id+'"><summary>'+escapeHtml(plain)+'</summary>');
    optionalOpen=true;headings.push({id,level,text:plain});lastHeading=plain;i++;continue;
   }
   output.push('<h'+level+' id="'+id+'">'+inline(text,context)+'</h'+level+'>');
   if(level===2||level===3)headings.push({id,level,text:plain});lastHeading=plain;i++;continue;
  }
  if(isTable(lines,i)){
   const header=tableCells(lines[i]),alignment=tableCells(lines[i+1]);i+=2;const rows=[];
   while(i<lines.length&&lines[i].trim()&&lines[i].includes('|')&&!headingMatch(lines[i])){rows.push(tableCells(lines[i]));i++;}
   const columns=Math.max(header.length,...rows.map(row=>row.length));
   const align=index=>alignment[index]?.startsWith(':')&&alignment[index]?.endsWith(':')?' class="align-center"':alignment[index]?.endsWith(':')?' class="align-right"':'';
   output.push('<div class="table-scroll" role="region" tabindex="0" aria-label="'+escapeHtml(lastHeading+' · tabla '+(++tableCount))+'"><table data-columns="'+columns+'"><thead><tr>'+header.map((cell,index)=>'<th scope="col"'+align(index)+'>'+inline(cell,context)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((cell,index)=>'<td'+align(index)+'>'+inline(cell,context)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue;
  }
  if(/^ {0,3}```/.test(lines[i])){
   i++;const code=[];while(i<lines.length&&!/^ {0,3}```/.test(lines[i]))code.push(lines[i++]);if(i<lines.length)i++;
   output.push('<pre><code>'+escapeHtml(code.join('\n'))+'</code></pre>');continue;
  }
  if(/^ {0,3}(?:-\s*){3,}$/.test(lines[i])){output.push('<hr>');i++;continue;}
  const first=listMatch(lines[i]);
  if(first){
   const ordered=/^\d/.test(first[1]),tag=ordered?'ol':'ul',items=[];
   while(i<lines.length){
    const entry=listMatch(lines[i]);if(!entry||/^\d/.test(entry[1])!==ordered)break;
    const value=ordered?' value="'+parseInt(entry[1],10)+'"':'';
    const text=[entry[2]];i++;
    while(i<lines.length&&lines[i].trim()&&!startsBlock(i))text.push(lines[i++].trim());
    items.push('<li'+value+'>'+inline(text.join(' '),context)+'</li>');
    let next=i;while(next<lines.length&&!lines[next].trim())next++;
    const following=next<lines.length?listMatch(lines[next]):null;
    if(following&&/^\d/.test(following[1])===ordered)i=next;else break;
   }
   output.push('<'+tag+(ordered?' start="'+parseInt(first[1],10)+'"':'')+'>'+items.join('')+'</'+tag+'>');continue;
  }
  const paragraph=[lines[i++].trim()];while(i<lines.length&&lines[i].trim()&&!startsBlock(i))paragraph.push(lines[i++].trim());
  output.push('<p>'+inline(paragraph.join(' '),context)+'</p>');
 }
 if(optionalOpen)output.push('</details>');
 return {html:output.join('\n'),headings};
}

/** Render one complete canonical guide. Raw HTML is always escaped. */
export function renderStudyGuide(markdown,{id='2A',sourcePath='map/assets/guides/guia-'+id+'.md',outputPath='map/guias/guia-'+id+'.html'}={}){
 const config=GUIDE_CONFIG[id];if(!config)throw new Error('Unknown study guide: '+id);
 const context={sourcePath:sourcePath.replace(/\\/g,'/'),outputPath:outputPath.replace(/\\/g,'/')};
 const lines=String(markdown).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
 const titleIndex=lines.findIndex(line=>/^#\s+/.test(line));if(titleIndex<0)throw new Error('Missing Markdown title for guide '+id);
 const title=lines[titleIndex].replace(/^#\s+/,'').trim();lines.splice(titleIndex,1);
 let metaIndex=titleIndex;while(metaIndex<lines.length&&!lines[metaIndex].trim())metaIndex++;
 const metadata=[];
 if(metaIndex<lines.length&&!headingMatch(lines[metaIndex])&&!listMatch(lines[metaIndex])){
  while(metaIndex<lines.length&&lines[metaIndex].trim()&&!headingMatch(lines[metaIndex]))metadata.push(lines.splice(metaIndex,1)[0]);
 }
 const rendered=renderBody(lines,context);
 const toc=rendered.headings.map(h=>'<li class="toc-level-'+h.level+'"><a href="#'+h.id+'">'+escapeHtml(h.text)+'</a></li>').join('\n');
 const sourceLink=linkTarget(posix.basename(sourcePath),context);
 const lesson='../../recursos/'+config.lesson+'/index.html';
 return '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="theme-color" content="#10372f">\n<title>'+escapeHtml(headingText(title))+' · BioSIG</title>\n<link rel="icon" href="../../assets/favicon.svg">\n<link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="cuaderno.css?v=2">\n<script defer src="cuaderno.js?v=2"></script>\n<script defer src="print.js"></script>\n</head>\n<body data-guide-id="'+id+'">\n<a class="skip" href="#guide-document">Ir al contenido de la guía</a>\n<header class="site-header"><a class="identity" href="../../#guias" aria-label="BioSIG, volver a las guías"><img src="../../assets/favicon.svg" width="34" height="34" alt=""><span>Bio<strong>SIG</strong></span></a><nav aria-label="Navegación de la guía"><a href="../../#guias">Volver a las guías</a><a href="'+lesson+'">Volver a la lección</a></nav></header>\n<main>\n<div class="guide-tools" aria-label="Acciones de la guía"><button type="button" id="print-guide">Imprimir guía '+id+'</button><a class="action" href="cuaderno-biosig.docx" download="Cuaderno de trabajo BioSIG.docx">Descargar cuaderno en Word</a><a class="action primary" href="/map/index.html" target="_blank" rel="noopener">Trabajar en el SIG <span aria-hidden="true">↗</span></a><a class="editable" href="'+escapeHtml(sourceLink)+'" download="guia-'+id+'.md">Descargar texto editable (.md)</a></div>\n<aside class="guide-index"><details><summary>Índice de la guía '+id+' <span>'+rendered.headings.length+' apartados</span></summary><nav aria-label="Índice de secciones"><ol>'+toc+'</ol></nav></details></aside>\n<article id="guide-document" class="guide-document" data-guide-id="'+id+'" tabindex="-1"><header class="guide-heading"><p class="document-label">BioSIG · Guía de estudio '+id+'</p><h1>'+inline(title,context)+'</h1>'+(metadata.length?'<p class="guide-metadata">'+inline(metadata.join(' '),context)+'</p>':'')+'</header>\n<div id="guide-content">\n'+rendered.html+'\n</div>\n</article>\n<footer><p>Guía '+id+' · <a href="../../#guias">Ver las cuatro guías</a> · <a href="'+lesson+'">Volver a la lección</a></p></footer>\n</main>\n</body>\n</html>\n';
}

const STYLES=String.raw`:root{--ink:#163f35;--forest:#1e604b;--dark:#10372f;--paper:#fff;--cream:#f6f7f1;--line:#d8e3d9;--muted:#53695f;--focus:#a76713}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--cream);color:var(--ink);font:16px/1.7 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:#195b47;overflow-wrap:anywhere;text-underline-offset:.15em}button{font:inherit;cursor:pointer}button:focus-visible,a:focus-visible,summary:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--focus);outline-offset:4px}.skip{position:absolute;top:-100px;left:16px;background:white;padding:12px 18px;z-index:5}.skip:focus{top:10px}.site-header{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:15px max(22px,calc((100% - 1080px)/2));background:#fff;border-bottom:1px solid var(--line)}.identity{display:flex;align-items:center;gap:9px;text-decoration:none;font-size:23px;font-weight:650}.identity strong{font-weight:850}.site-header nav{display:flex;gap:8px;flex-wrap:wrap}.site-header nav a{border:1px solid var(--line);border-radius:8px;padding:8px 12px;font-size:14px;font-weight:700;text-decoration:none;min-height:42px}.site-header nav a:hover{background:var(--cream)}main{max-width:1124px;margin:auto;padding:22px}.guide-tools{display:flex;gap:12px 18px;align-items:center;flex-wrap:wrap;margin:0 0 18px}.guide-tools button,.action{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--forest);border-radius:9px;background:white;color:var(--ink);padding:12px 18px;font-size:14px;line-height:1.4;font-weight:750;text-decoration:none;min-height:46px}.guide-tools button:hover,.action:hover{background:#edf4e7}.action.primary{background:var(--forest);color:white}.action.primary:hover{background:var(--dark)}.editable{font-size:14px}.guide-index{border:1px solid var(--line);border-radius:12px;background:white;margin-bottom:20px}.guide-index summary{padding:15px 20px;cursor:pointer;font-weight:750;line-height:1.5}.guide-index summary span{font-size:14px;color:var(--muted);font-weight:500;margin-left:10px}.guide-index nav{padding:0 20px 20px}.guide-index ol{list-style:none;padding:0;margin:0;columns:2;column-gap:30px}.guide-index li{break-inside:avoid;margin-bottom:8px;line-height:1.5;font-size:14px}.guide-index .toc-level-3{padding-left:17px}.guide-document{background:white;border:1px solid var(--line);border-radius:16px;overflow-wrap:break-word}.guide-heading{background:var(--dark);color:white;padding:27px 32px;border-radius:15px 15px 0 0}.document-label{font-size:14px;font-weight:750;letter-spacing:.04em;color:#c1dda6;margin:0 0 11px}.guide-heading h1{font-size:clamp(28px,3.5vw,40px);line-height:1.2;letter-spacing:-.025em;margin:0 0 15px;max-width:950px}.guide-metadata{font-size:16px;line-height:1.6;color:#e4eee4;margin:0}#guide-content{padding:8px 32px 32px}h2{font-size:25px;line-height:1.28;letter-spacing:-.025em;margin:35px 0 14px;padding-top:25px;border-top:1px solid var(--line);scroll-margin-top:20px}#guide-content>h2:first-child{border-top:0;padding-top:0;margin-top:27px}h3{font-size:21px;line-height:1.35;letter-spacing:-.02em;margin:28px 0 12px;scroll-margin-top:20px}h4,h5,h6{font-size:18px;line-height:1.4;margin:22px 0 10px}p{margin:0 0 18px}ul,ol{padding-left:27px;margin:14px 0 21px}li{padding-left:3px}li+li{margin-top:11px}strong{font-weight:750}code{font:14px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;padding:2px 5px;border-radius:4px;background:#edf3e8;overflow-wrap:anywhere}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;padding:17px;background:#edf3e8;border-radius:8px;overflow:auto}pre code{padding:0;background:none}.table-scroll{max-width:100%;overflow-x:auto;border:1px solid #bdcfbc;border-radius:9px;margin:20px 0 26px}table{border-collapse:collapse;width:100%;min-width:640px;font-size:16px;line-height:1.55}th,td{text-align:left;vertical-align:top;padding:13px 14px;border-bottom:1px solid var(--line);border-right:1px solid var(--line);overflow-wrap:anywhere}th{background:#eaf2e1;font-size:14px;font-weight:800}th:last-child,td:last-child{border-right:0}tr:last-child td{border-bottom:0}.align-center{text-align:center}.align-right{text-align:right}.unlinked-target{overflow-wrap:anywhere}footer{font-size:14px;color:var(--muted);padding:23px 2px 10px}footer p{margin:0}hr{border:0;border-top:1px solid var(--line);margin:28px 0}@media(max-width:650px){main{padding:17px 15px}.site-header{padding:13px 16px;gap:12px;flex-wrap:wrap}.site-header nav{gap:6px}.site-header nav a{padding:8px 10px}.guide-heading{padding:23px}.guide-index ol{columns:1}#guide-content{padding:5px 23px 26px}.guide-tools{gap:10px}.guide-tools .editable{width:100%;margin-top:3px}.guide-tools button,.guide-tools .action{padding:12px 15px}.guide-index summary{padding:14px 18px}.guide-index summary span{display:block;margin:2px 0 0 19px}h2{font-size:23px}h3{font-size:20px}}@media(max-width:400px){.identity{font-size:21px}.identity img{width:29px;height:29px}.site-header nav{width:100%}.site-header nav a{flex:1;text-align:center}.guide-tools{display:grid;grid-template-columns:1fr 1fr}.guide-tools button,.guide-tools .action{padding:11px 10px}.guide-tools .editable{grid-column:1/-1}.guide-heading{padding:21px 19px}#guide-content{padding:4px 19px 25px}.guide-heading h1{font-size:28px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}@media print{@page{size:A4;margin:17mm 15mm}html{scroll-behavior:auto}body{background:white;color:#111;font-size:11pt;line-height:1.5}.site-header,.guide-tools,.guide-index,.skip,footer{display:none!important}main{max-width:none;padding:0;margin:0}.guide-document{border:0;border-radius:0;background:white;overflow:visible}.guide-heading{background:white;color:#111;border-radius:0;padding:0 0 7mm;border-bottom:1px solid #777}.document-label{color:#333;font-size:9pt;margin-bottom:3mm}.guide-heading h1{font-size:23pt;color:#111;line-height:1.2;margin-bottom:4mm}.guide-metadata{font-size:10pt;color:#333}#guide-content{padding:0}h2{font-size:16pt;margin-top:7mm;padding-top:5mm;break-after:avoid-page;page-break-after:avoid;border-color:#aaa}h3{font-size:13pt;margin-top:6mm;break-after:avoid-page;page-break-after:avoid}h4,h5,h6{font-size:11pt;break-after:avoid-page}p{margin-bottom:4mm;orphans:3;widows:3}li{orphans:3;widows:3}li+li{margin-top:3mm}ul,ol{margin-top:3mm;margin-bottom:5mm;padding-left:6mm}a{color:#111;text-decoration:underline;overflow-wrap:anywhere}.table-scroll{overflow:visible;border:0;border-radius:0;margin:5mm 0 7mm;max-width:none}table{width:100%;min-width:0!important;table-layout:fixed;font-size:9pt;line-height:1.4;border:1px solid #999}thead{display:table-header-group}tbody{display:table-row-group}tr{break-inside:avoid;page-break-inside:avoid}th,td{padding:2.2mm 2mm;border:1px solid #999;overflow-wrap:anywhere;word-break:normal}th{background:#eee;font-size:9pt}table[data-columns="6"]{font-size:8.5pt}code{font-size:9pt;background:none;padding:0;white-space:pre-wrap;overflow-wrap:anywhere}pre{font-size:9pt;background:white;border:1px solid #aaa;white-space:pre-wrap;overflow:visible}hr{border-color:#aaa}.unlinked-target{overflow-wrap:anywhere}}
`;
const PRINT_SCRIPT="'use strict';\n// Print only the guide currently open, after an explicit button click.\ndocument.getElementById('print-guide')?.addEventListener('click',()=>{window.print();});\n";

/** Build all four guides from the complete Markdown sources. */
export function buildStudyGuides({root=projectRoot}={}){
 const base=resolve(root),outputDir=join(base,'map','guias');
 // Render the whole set before writing to avoid a partially updated reader.
 const pages=Object.keys(GUIDE_CONFIG).map(id=>{
  const sourcePath='map/assets/guides/guia-'+id+'.md',outputPath='map/guias/guia-'+id+'.html';
  const markdown=readFileSync(join(base,sourcePath),'utf8');
  return {outputPath,html:renderStudyGuide(markdown,{id,sourcePath,outputPath})};
 });
 mkdirSync(outputDir,{recursive:true});
 writeFileSync(join(outputDir,'styles.css'),STYLES);
 writeFileSync(join(outputDir,'print.js'),PRINT_SCRIPT);
 for(const page of pages)writeFileSync(join(base,page.outputPath),page.html);
 return {count:pages.length,files:pages.map(page=>page.outputPath),outputDir};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=buildStudyGuides();console.log('BioSIG: '+result.count+' guías completas preparadas para lectura e impresión.');
}
