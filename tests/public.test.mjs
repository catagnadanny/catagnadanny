import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bibliography,photos,thesisSections} from '../data.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const elements=new Map();
function el(key){if(!elements.has(key))elements.set(key,{innerHTML:'',setAttribute(){},removeAttribute(){},focus(){},classList:{remove(){},toggle(){return false}}});return elements.get(key)}
const context=vm.createContext({bibliography,photos,thesisSections,console,URL,Date,location:{hash:'#inicio'},window:{scrollTo(){},addEventListener(){}},document:{querySelector:el,querySelectorAll:()=>[],addEventListener(){},title:''}});
const code=fs.readFileSync(path.join(root,'app.js'),'utf8').replace(/^import .*?;\n/,'');
vm.runInContext(code,context);
const render=(fn)=>vm.runInContext(fn,context);
test('Inicio conserva identidad de tesis y orden académico',()=>{const html=render('home()');for(const text of ['Danny Israel Catagña Rios','Facultad de Ciencias de la Educación, Humanas y Tecnologías','Introducción','Objetivo general','Justificación'])assert.ok(html.includes(text),text);assert.ok(html.indexOf('Objetivo general')<html.indexOf('Recursos para aprender'));assert.equal((html.match(/<h1>/g)||[]).length,1)});
test('Dos módulos mantienen correspondencia curricular confirmada',()=>{const html=render('catalog()');assert.ok(html.includes('Ecuador, país megadiverso'));assert.ok(html.includes('Conservación de la biodiversidad en el Ecuador'));assert.doesNotMatch(html,/Unidad [12]/);for(const id of [1,2]){const unit=render(`unit(${id})`);assert.ok(unit.includes(`unidad-${id}`));assert.ok(unit.includes('aria-busy="true"'))}assert.ok(render('unit(9)').includes('Sección no encontrada'))});
test('Fotografías acreditadas apuntan a archivos locales existentes',()=>{assert.ok(Object.keys(photos).length>=3);for(const p of Object.values(photos)){assert.ok(fs.existsSync(path.join(root,p.src)),p.src);assert.ok(new URL(p.source).protocol.startsWith('http'));assert.ok(p.author&&p.license&&p.licenseUrl)}});
test('Bibliografía y créditos exponen fuentes con navegación segura',()=>{for(const fn of ['library()','credits()']){const html=render(fn);assert.ok(!html.includes('undefined'));assert.ok(html.includes('rel="noopener"'))}for(const r of bibliography)assert.ok(new URL(r.url).protocol.startsWith('http'))});
test('Visor preserva límites, cobertura histórica y enlaces hacia el repositorio',()=>{const page=render('mapView()');assert.ok(page.includes('no representa un inventario vigente completo'));assert.ok(page.includes('title="Mapa interactivo'));const geo=JSON.parse(fs.readFileSync(path.join(root,'map/assets/protected-areas.geojson'),'utf8'));assert.equal(geo.features.length,58);for(const f of geo.features){assert.equal(f.geometry.type,'MultiPolygon');for(const polygon of f.geometry.coordinates)for(const ring of polygon)assert.deepEqual(ring[0],ring.at(-1))}const explorer=fs.readFileSync(path.join(root,'map/explorer.js'),'utf8');assert.ok(explorer.includes('href="../#unidad/2" target="_parent"'));assert.ok(!explorer.includes('href="#guia/'))});
test('Documentos públicos apuntan a hojas de estilo y datos disponibles',()=>{for(const doc of ['index.html','map/index.html']){const html=fs.readFileSync(path.join(root,doc),'utf8');for(const [,url]of html.matchAll(/(?:src|href)="([^"#]+)"/g)){if(url.startsWith('http')||url.startsWith('admin.html'))continue;const target=path.resolve(path.dirname(path.join(root,doc)),url);assert.ok(fs.existsSync(target),`${doc}: ${url}`)}}});

test('La URL raíz abre la tesis sin exigir hash',()=>{context.location.hash='';render('render()');assert.ok(el('main').innerHTML.includes('Danny Israel Catagña Rios'));assert.ok(!el('main').innerHTML.includes('Sección no encontrada'));});
