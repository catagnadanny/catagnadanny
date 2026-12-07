// Minimal DOM fixture for exercising the local lessons' event handlers in Node.
// It models forms, visibility, focus and history; it does not claim to render CSS.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const decode=value=>String(value).replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g,s=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'",'&nbsp;':' '}[s]));
const encode=value=>String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const voidTags=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);

class Element {
 constructor(tag,attrs={},ownerDocument){this.tagName=tag.toUpperCase();this.attrs={...attrs};this.ownerDocument=ownerDocument;this.childNodes=[];this.parentElement=null;this.listeners=new Map();this.style={};this._checked='checked' in attrs;this._value=null;}
 get children(){return this.childNodes.filter(node=>node instanceof Element);}
 get id(){return this.attrs.id||'';}
 get name(){return this.attrs.name||'';}
 get type(){return this.attrs.type||'';}
 get dataset(){return Object.fromEntries(Object.entries(this.attrs).filter(([key])=>key.startsWith('data-')).map(([key,value])=>[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),value]));}
 get className(){return this.attrs.class||'';}
 set className(value){this.attrs.class=value;}
 get classList(){const node=this;return {contains(name){return node.className.split(/\s+/).includes(name);},add(...names){node.className=[...new Set([...node.className.split(/\s+/).filter(Boolean),...names])].join(' ');},remove(...names){node.className=node.className.split(/\s+/).filter(name=>!names.includes(name)).join(' ');},toggle(name,force){const add=force??!this.contains(name);if(add)this.add(name);else this.remove(name);return add;}};}
 get hidden(){return 'hidden' in this.attrs;}
 set hidden(value){if(value)this.attrs.hidden='';else delete this.attrs.hidden;}
 get checked(){return this._checked;}
 set checked(value){if(value&&this.type==='radio'&&this.name){for(const input of this.ownerDocument.querySelectorAll('input'))if(input!==this&&input.name===this.name&&input.closest('form')===this.closest('form'))input._checked=false;}this._checked=Boolean(value);}
 get value(){if(this._value!==null)return this._value;if(this.tagName==='SELECT'){const options=this.querySelectorAll('option');return (options.find(option=>option.hasAttribute('selected'))||options[0])?.value||'';}return this.attrs.value??'';}
 set value(value){this._value=String(value);}
 get textContent(){return this.childNodes.map(node=>typeof node==='string'?node:node.textContent).join('');}
 set textContent(value){this.childNodes=[String(value)];}
 get innerHTML(){return this.childNodes.map(node=>typeof node==='string'?encode(node):node.outerHTML).join('');}
 set innerHTML(value){this.childNodes=[];parseInto(this,String(value),this.ownerDocument);}
 get outerHTML(){const tag=this.tagName.toLowerCase(),attrs=Object.entries(this.attrs).map(([key,value])=>' '+key+'="'+encode(value)+'"').join('');return '<'+tag+attrs+'>'+(voidTags.has(tag)?'':this.innerHTML+'</'+tag+'>');}
 get hash(){try{return new URL(this.attrs.href||'',this.ownerDocument.window.location).hash;}catch{return '';}}
 get href(){return this.attrs.href||'';}
 setAttribute(name,value){this.attrs[name]=String(value);}
 getAttribute(name){return this.attrs[name]??null;}
 hasAttribute(name){return name in this.attrs;}
 removeAttribute(name){delete this.attrs[name];}
 appendChild(node){node.parentElement=this;this.childNodes.push(node);return node;}
 querySelectorAll(selector){const found=[];for(const child of this.children){if(matches(child,selector))found.push(child);found.push(...child.querySelectorAll(selector));}return found;}
 querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
 closest(selector){for(let node=this;node;node=node.parentElement)if(matches(node,selector))return node;return null;}
 contains(node){for(let current=node;current;current=current.parentElement)if(current===this)return true;return false;}
 focus(){this.ownerDocument.activeElement=this;}
 scrollIntoView(){this.ownerDocument.scrolledTo=this;}
 addEventListener(type,handler){if(!this.listeners.has(type))this.listeners.set(type,[]);this.listeners.get(type).push(handler);}
 dispatchEvent(event){event.currentTarget=this;event.target??=this;event.preventDefault??=()=>{event.defaultPrevented=true;};for(const handler of this.listeners.get(event.type)||[])handler(event);return !event.defaultPrevented;}
 click(){const event={type:'click'};this.dispatchEvent(event);if(this.tagName==='A'&&!event.defaultPrevented&&this.href.startsWith('#'))this.ownerDocument.window.navigate(this.href);}
 reset(){for(const control of this.querySelectorAll('input,select,textarea')){control._checked=control.hasAttribute('checked');control._value=null;}}
}

function simpleMatch(node,selector){
 let rule=selector.trim();
 for(const [,negative] of [...rule.matchAll(/:not\(([^)]+)\)/g)])if(simpleMatch(node,negative))return false;
 rule=rule.replace(/:not\([^)]+\)/g,'');
 if(rule.includes(':checked')&&!node.checked)return false;
 rule=rule.replace(/:checked/g,'');
 const attributes=[...rule.matchAll(/\[([\w-]+)(?:\s*(\^=|\$=|\*=|~=|\|=|=)\s*["']?([^"'\]]*)["']?)?\]/g)];
 for(const [,name,operator,value] of attributes){
  if(!node.hasAttribute(name))return false;
  const actual=node.getAttribute(name);
  if(operator==='='&&actual!==value)return false;
  if(operator==='^='&&!actual.startsWith(value))return false;
  if(operator==='$='&&!actual.endsWith(value))return false;
  if(operator==='*='&&!actual.includes(value))return false;
  if(operator==='~='&&!actual.split(/\s+/).includes(value))return false;
  if(operator==='|='&&actual!==value&&!actual.startsWith(value+'-'))return false;
 }
 rule=rule.replace(/\[[^\]]*\]/g,'');
 const tag=rule.match(/^[a-zA-Z][\w-]*/)?.[0];
 if(tag&&node.tagName!==tag.toUpperCase())return false;
 for(const [,id] of rule.matchAll(/#([\w-]+)/g))if(node.id!==id)return false;
 for(const [,name] of rule.matchAll(/\.([\w-]+)/g))if(!node.classList.contains(name))return false;
 return true;
}

function matches(node,selector){
 return selector.split(',').some(group=>{
  const parts=group.trim().split(/\s+(?![^[]*\])/).filter(Boolean);
  if(!simpleMatch(node,parts.pop()||'*'))return false;
  let parent=node.parentElement;
  while(parts.length){const part=parts.pop();while(parent&&!simpleMatch(parent,part))parent=parent.parentElement;if(!parent)return false;parent=parent.parentElement;}
  return true;
 });
}

function parseInto(root,html,document){
 const stack=[root],tokens=/<!--[\s\S]*?-->|<![^>]*>|<\/?[A-Za-z][^>]*>/g;
 let position=0;
 for(const match of html.matchAll(tokens)){
  if(match.index>position)stack.at(-1).childNodes.push(decode(html.slice(position,match.index)));
  const token=match[0];position=match.index+token.length;
  if(token.startsWith('<!'))continue;
  const tag=token.match(/^<\/?([\w-]+)/)[1].toLowerCase();
  if(token.startsWith('</')){for(let i=stack.length-1;i>0;i--)if(stack[i].tagName===tag.toUpperCase()){stack.length=i;break;}continue;}
  const attrs={};
  for(const [,name,double,single,bare] of token.slice(tag.length+1,-1).matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))attrs[name]=decode(double??single??bare??'');
  const node=new Element(tag,attrs,document);stack.at(-1).appendChild(node);
  if(!voidTags.has(tag)&&!token.endsWith('/>'))stack.push(node);
 }
 if(position<html.length)stack.at(-1).childNodes.push(decode(html.slice(position)));
}

export function htmlDocument(html){
 const document=new Element('document');document.ownerDocument=document;document.getElementById=id=>document.querySelector('#'+id);document.createElement=tag=>new Element(tag,{},document);
 document.activeElement=null;
 parseInto(document,html,document);
 return document;
}

export function lessonFixture(root,folder,hash=''){
 const directory=path.join(root,'recursos',folder),html=fs.readFileSync(path.join(directory,'index.html'),'utf8');
 const document=htmlDocument(html);
 const location=new URL('https://biosig.test/recursos/'+folder+'/index.html'+hash);
 const listeners=new Map(),entries=[location.href];let historyIndex=0;
 const window={document,location,matchMedia:()=>({matches:true}),requestAnimationFrame:callback=>callback(),scrollTo(){},addEventListener(type,handler){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(handler);},dispatchEvent(event){for(const handler of listeners.get(event.type)||[])handler(event);},navigate(fragment){const previous=location.href;location.hash=fragment;entries.splice(++historyIndex,entries.length,location.href);window.dispatchEvent({type:'hashchange',oldURL:previous,newURL:location.href});}};
 const history={state:null,pushState(state,title,url){this.state=state;location.href=new URL(url,location).href;entries.splice(++historyIndex,entries.length,location.href);},replaceState(state,title,url){this.state=state;location.href=new URL(url,location).href;entries[historyIndex]=location.href;},back(){if(historyIndex===0)return;const previous=location.href;location.href=entries[--historyIndex];window.dispatchEvent({type:'popstate',state:this.state});if(new URL(previous).hash!==location.hash)window.dispatchEvent({type:'hashchange',oldURL:previous,newURL:location.href});}};
 window.history=history;document.window=window;
 class FormDataFixture{
  constructor(form){this.values=new Map();for(const input of form.querySelectorAll('input,select,textarea'))if(input.name&&!input.hasAttribute('disabled')&&(!['radio','checkbox'].includes(input.type)||input.checked))this.values.set(input.name,input.value);}
  get(name){return this.values.get(name)??null;}
 }
 const networkCalls=[];
 const context=vm.createContext({window,document,location,history,URL,console,FormData:FormDataFixture,requestAnimationFrame:window.requestAnimationFrame,fetch:(...args)=>{networkCalls.push(args);throw new Error('Unexpected network dependency in lesson');}});
 for(const script of document.querySelectorAll('script[src]')){
  const src=script.getAttribute('src');
  if(/^(?:https?:)?\/\//.test(src))throw new Error('The lesson requires an external script: '+src);
  const target=src.startsWith('/')?path.join(root,src):path.resolve(directory,src);
  vm.runInContext(fs.readFileSync(target,'utf8'),context,{filename:target});
 }
 return {document,window,history,context,networkCalls,html,submit(formId){const form=document.getElementById(formId);if(!form)throw new Error('Missing form: '+formId);form.dispatchEvent({type:'submit'});},answer(name,index){const radios=document.querySelectorAll('input').filter(input=>input.name===name);if(!radios[index])throw new Error('Missing option '+name+': '+index);radios[index].checked=true;},quiz(){return JSON.parse(vm.runInContext('JSON.stringify(QUIZ)',context));}};
}
