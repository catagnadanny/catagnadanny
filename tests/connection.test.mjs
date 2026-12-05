import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../src/client.js',import.meta.url),'utf8').replace(/^import .*?;\n/,'').replace('export function','function');
test('Sin configuración no crea clientes remotos y permite reintentar después de conectar',async()=>{
 let config={url:'',key:''},calls=[];
 const context=vm.createContext({URL,fetch:async()=>({ok:true,json:async()=>config}),createClient:(...args)=>{calls.push(args);return {ready:true}}});
 vm.runInContext(source,context);
 await assert.rejects(vm.runInContext('getClient()',context),e=>e.code==='CONFIG_REQUIRED');
 assert.equal(calls.length,0);
 config={url:'https://new-project.supabase.co',key:'sb_publishable_example'};
 await vm.runInContext('getClient()',context);
 assert.equal(calls.length,1);
 assert.equal(calls[0][0],config.url);
 assert.equal(calls[0][2].auth.storageKey,'biosig-admin-new-project.supabase.co');
 await vm.runInContext('getClient()',context);
 assert.equal(calls.length,1);
});
test('Cada proyecto utiliza una sesión de navegador independiente',async()=>{
 const keys=[];
 for(const host of ['first.supabase.co','second.supabase.co']){
  const context=vm.createContext({URL,fetch:async()=>({ok:true,json:async()=>({url:'https://'+host,key:'sb_publishable_example'})}),createClient:(url,key,options)=>{keys.push(options.auth.storageKey);return {};}});
  vm.runInContext(source,context);await vm.runInContext('getClient()',context);
 }
 assert.notEqual(keys[0],keys[1]);assert.ok(!keys.includes('biosig-admin-auth'));
});
