import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Pictogramas: manglar, bosques inundables, palmas y vegetacion diferenciados',()=>{
 const ctx=vm.createContext({PROTECTED_AREAS:{features:[],metadata:{}},window:{}});
 vm.runInContext(read('map/explorer.js'),ctx);
 const run=(label,kind='ecosystems')=>vm.runInContext('atlasMetricIconType('+JSON.stringify(label)+','+JSON.stringify(kind)+')',ctx);
 for(const [label,expected] of [['Bosque inundado de la llanura aluvial de la Amazonía','flooded-forest'],['Bosque inundado de palmas de la llanura aluvial de la Amazonía','flooded-palms'],['Bosque inundable de la llanura aluvial de los ríos de origen amazónico','seasonal-flooded'],['Bosque inundado de llanura aluvial del Chocó Ecuatorial','flooded-choco'],['Manglar','mangrove'],['Páramo','paramo'],['Pastizal','pasture'],['Arbustal','shrub'],['Herbazal','grass']]){assert.equal(run(label),expected);assert.ok(vm.runInContext('atlasMetricIcon('+JSON.stringify(expected)+')',ctx).includes('<svg'));}
});
test('Guia 2B admite alternativa de flora y MapBiomas opcional',()=>{
 for(const path of ['map/assets/guides/guia-2B.md','map/guias/guia-2B.html']){const s=read(path);assert.match(s,/sustituye cada registro de flora faltante por una evidencia de hábitat/);assert.match(s,/Este complemento es opcional/);assert.match(s,/matriz temporal MapBiomas solo si realizaste el complemento/);}
 assert.match(read('map/guias/guia-3A.html'),/compare=HB01002,HB01005/);
 assert.match(read('map/guias/guia-3A.html'),/compare=HB01006,HB01041/);
});
test('Mapa temporal: piloto separado y comparacion porcentual condicionada',()=>{const s=read('map/mapbiomas-page.js');assert.match(s,/requested==='compare'&&!params.has\('to'\)\)to.value='2025'/);assert.match(s,/No comparable/);assert.match(read('map/mapbiomas.html'),/Abrir piloto 2024/);});
test('Referencia fotografica corregida y respaldo taxonomico local',()=>{assert.match(read('map/species-detail.js'),/commons\/2\/27\/Ucides_occidentalis\.jpg/);const ctx={window:{}};vm.runInNewContext(read('map/assets/species-reference-index.js'),ctx);assert.ok(Object.keys(ctx.window.BIOSIG_SPECIES_REFERENCE_INDEX).length>100);});
