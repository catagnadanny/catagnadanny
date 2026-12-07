import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {htmlDocument} from './lesson-dom.mjs';

const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const geo=JSON.parse(read('map/assets/protected-areas.geojson'));
const records=JSON.parse(vm.runInNewContext(read('map/assets/bio-history.js')+'\nJSON.stringify(BIO_HISTORY)'));
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(areas,history){
 const context=vm.createContext({PROTECTED_AREAS:geo,BIO_HISTORY:history,esc:escape,window:{},areas});
 vm.runInContext(read('map/explorer.js'),context);
 return htmlDocument(vm.runInContext('historyMarkup(areas)',context));
}

test('Un área sin antecedentes muestra un solo mensaje y ningún año inventado',()=>{
 const doc=render([{id:'HB01002',name:'Cotopaxi'}],{HB01002:[]});
 assert.deepEqual(doc.querySelectorAll('.history-unavailable').map(e=>e.textContent),['Información no disponible.']);
 assert.equal(doc.querySelectorAll('time').length,0);
 assert.equal(doc.querySelectorAll('.history-item').length,0);
 assert.equal(doc.querySelectorAll('.history-limit').length,0);
});

test('Fechas reales y varios antecedentes del mismo año conservan orden, alcance y fuentes',()=>{
 const base={kind:'Muestreo',detail:'Registro de campo',url:'https://example.org/estudio',citation:'Fuente original',dateBasis:'Año de observación',scope:'Sector estudiado'};
 const doc=render([{id:'HB01002',name:'Cotopaxi'},{id:'HB01001',name:'Cajas'}],{
  HB01002:[{...base,year:2023},{...base,year:2012},{...base,year:2012,kind:'Flora'}],HB01001:[]
 });
 assert.deepEqual(doc.querySelectorAll('time').map(e=>e.textContent),['2012','2012','2023']);
 assert.equal(doc.querySelectorAll('.history-kind').length,3);
 assert.equal(doc.querySelectorAll('.history-scope').length,3);
 assert.equal(doc.querySelectorAll('a[href]').length,3);
 assert.equal(doc.querySelectorAll('.history-unavailable').length,1);
 assert.ok(!doc.textContent.includes('2015'),'No se redondea 2012 al corte quinquenal');
});

test('Los nombres, resúmenes y citas documentales se muestran como texto',()=>{
 const text='<img src=x onerror=alert(1)>';
 const doc=render([{id:'HB01002',name:text}],{HB01002:[{year:2021,kind:text,detail:text,citation:text,dateBasis:text,scope:text,url:'https://example.org/?q="a"&t=1'}]});
 assert.equal(doc.querySelectorAll('img,script').length,0);
 assert.ok(doc.textContent.includes(text));
 assert.equal(doc.querySelector('a').getAttribute('href'),'https://example.org/?q="a"&t=1');
});

test('Cada una de las 78 áreas tiene revisión de búsqueda y registros coherentes con su estado',()=>{
 const review=JSON.parse(read('map/assets/bio-history-review.json'));
 assert.equal(review.consultationDate,'2026-12-07');
 assert.equal(review.areas.length,78);
 assert.equal(new Set(review.areas.map(a=>a.id)).size,78);
 for(const feature of geo.features){
  const area=review.areas.find(a=>a.id===feature.properties.id);
  assert.equal(area?.name,feature.properties.name);
  assert.ok(area.reviewed&&area.queries.length>0,'Búsqueda documentada: '+feature.properties.id);
  assert.ok(Array.isArray(records[area.id]));
  assert.equal(area.recordCount,records[area.id].length);
  assert.equal(area.status,records[area.id].length?'documented':'unavailable');
  for(const r of records[area.id]){
   assert.ok(Number.isInteger(r.year)&&r.year>=2000&&r.year<=2025,'Fecha dentro del periodo: '+area.id);
   assert.ok(r.dateBasis&&r.scope&&r.citation&&r.detail,'Procedencia y alcance: '+area.id);
   assert.equal(new URL(r.url).protocol,'https:');
  }
 }
});
