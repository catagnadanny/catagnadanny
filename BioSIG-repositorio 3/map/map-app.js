'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let map=null,selectedArea='HB01002',compareIds=[];
function title(){return ''}
function download(name,text,type='text/plain;charset=utf-8'){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),3000)}
$('#main').innerHTML=explorer();initMap();
document.addEventListener('click',e=>{const b=e.target.closest('[data-compare]');if(b){if(compareIds.includes(b.dataset.compare))return toast('Esta área ya está seleccionada.');if(compareIds.length===2)return toast('Limpia la comparación para cambiar las áreas.');compareIds.push(b.dataset.compare);renderCompare()}if(e.target.closest('#clear-compare')){compareIds=[];renderCompare()}});
document.addEventListener('submit',e=>{if(e.target.id!=='map-note-form')return;e.preventDefault();const a=AREA_INDEX.get(selectedArea).properties;download('observacion-biosig.txt',`${a.name} (${a.id})\nFuente: ${AREA_SOURCE.url}\nConsulta: ${new Date().toLocaleDateString('es-EC')}\n\n${new FormData(e.target).get('observation')}`);toast('Observación descargada.')});
