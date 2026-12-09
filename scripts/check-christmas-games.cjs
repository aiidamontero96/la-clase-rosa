/* Offline regression checks. DOM geometry is simulated; this is not a browser/render test. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node {
 constructor(tag='div',attrs={}){this.tagName=tag;this.attrs=attrs;this.children=[];this.parentNode=null;this.dataset={};for(const [k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=v;this.style={setProperty(k,v){this[k]=v}};this.disabled=false;this.hidden='hidden'in attrs;this._text='';this.classList={add:(...ns)=>{this.attrs.class=[...new Set((this.attrs.class||'').split(' ').concat(ns))].join(' ')},remove:(...ns)=>{this.attrs.class=(this.attrs.class||'').split(' ').filter(x=>!ns.includes(x)).join(' ')},toggle:(name,on)=>{if(on)this.classList.add(name);else this.classList.remove(name);}};}
 set innerHTML(html){this._html=String(html);this.children=[];this._text='';const stack=[this];for(const match of this._html.matchAll(/<\/?[a-zA-Z][^>]*>|[^<]+/g)){const tok=match[0];if(tok.startsWith('</')){if(stack.length>1)stack.pop();}else if(tok.startsWith('<')){const tag=tok.match(/^<([^\s/>]+)/)[1];const attrs={};for(const a of tok.matchAll(/([\w-]+)(?:="([^"]*)")?/g)){if(a.index>1)attrs[a[1]]=a[2]??'';}const node=new Node(tag,attrs);stack.at(-1).appendChild(node);if(!['img','br','input','meta','link','hr'].includes(tag)&&!tok.endsWith('/>'))stack.push(node);}else{stack.at(-1)._text+=tok;}}}
 get innerHTML(){return this._html||'';}
 set textContent(s){this._text=String(s);this.children=[];this._html=String(s);}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
 setAttribute(k,v){this.attrs[k]=String(v);}
 appendChild(node){node.parentNode=this;this.children.push(node);return node;}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);}
 focus(){document.activeElement=this;}
 getBoundingClientRect(){const i=this.parentNode?.children.indexOf(this)||0;return {left:100+i*25,top:100,width:30,height:30};}
 animate(frames){for(const f of frames)assert(!/NaN|undefined/.test(f.transform||''),'Delivery coordinates are finite');}
 matches(selector){let s=selector;const last=s.endsWith(':last-child');s=s.replace(':last-child','');if(last&&this.parentNode?.children.at(-1)!==this)return false;const attr=[...s.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)];for(const [,k,v]of attr)if(!(k in this.attrs)||(v!==undefined&&this.attrs[k]!==v))return false;s=s.replace(/\[[^\]]+\]/g,'');const names=[...s.matchAll(/\.([\w-]+)/g)].map(m=>m[1]);for(const n of names)if(!(this.attrs.class||'').split(' ').includes(n))return false;s=s.replace(/\.[\w-]+/g,'');if(s.startsWith('#'))return this.attrs.id===s.slice(1);return !s||s===this.tagName;}
 querySelectorAll(selector){const list=[];const selectors=selector.split(',').map(s=>s.trim());const visit=n=>{for(const child of n.children){if(selectors.some(s=>{const parts=s.split(/\s+/);if(!child.matches(parts.at(-1)))return false;if(parts.length===1)return true;let p=child.parentNode;while(p){if(p.matches(parts[0]))return true;p=p.parentNode;}return false;}))list.push(child);visit(child);}};visit(this);return list;}
 querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
 closest(selector){let n=this;while(n){if(n.matches(selector))return n;n=n.parentNode;}return null;}
}

const root=new Node('body');root.innerHTML='<header><button id="back"></button><button id="fullscreen"></button></header><main id="app"></main>';
const handlers={},pending=new Map();let seq=0;
const document={body:root,documentElement:new Node('html'),getElementById:id=>root.querySelector('#'+id),querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),createElement:t=>new Node(t),addEventListener:(k,fn)=>handlers[k]=fn};
const ctx=vm.createContext({document,window:{matchMedia:()=>({matches:false})},location:{search:''},URLSearchParams,console,setTimeout:fn=>{pending.set(++seq,fn);return seq},clearTimeout:id=>pending.delete(id)});
ctx.window.parent=ctx.window;let html=fs.readFileSync('public/navidad-juegos.html','utf8');let js=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('__ART__',JSON.stringify({santa:'santa',house:'house',tree:'tree',objects:['star','ball','bell','bear','train','drum','candy','snow','cookie','stocking','cone','wreath'],deer:'deer',story:['s0','s1','s2','s3'],moves:['m0','m1','m2','m3','m4','m5'],packages:['square','circle','triangle','rectangle','heart','star']}));
vm.runInContext(js,ctx);const run=s=>vm.runInContext(s,ctx);function act(a,v=''){ctx.a=a;ctx.v=String(v);ctx.button=new Node('button');run('act(a,v,button)')};function drain(){let max=200;while(pending.size&&max--){const [id,fn]=pending.entries().next().value;pending.delete(id);fn()}assert(max>0)}



assert.equal(run('Object.keys(titles).length'),6);
for(const removed of ['riddles','story','mirror']){run('home()');act('pick',removed);assert.equal(run('game'),null);}
for(let l=0;l<3;l++){
 let patterns=new Set();run(`choose('tree');start(${l})`);
 for(let r=0;r<5;r++){
  patterns.add(run('model.patternIndex'));assert(!run('model.options.includes(11)'));
  act('ornament',run('model.answer'));drain();assert.equal(run('decorations.length'),r+1);
  if(r<4)assert.equal(run('round'),r+1);else assert(document.querySelector('.finish'));
 }
 assert(patterns.size>=2);
 for(let trial=0;trial<20;trial++){
  run(`choose('rescue');start(${l})`);
  const path=run('model.path.slice()');assert(path.length>=5);assert(document.querySelector('#rescue-board'));
  // Direct jump to shelter cannot complete the path.
  run('traceTo(cellCenter(model.goal).x,cellCenter(model.goal).y)');assert(!run('won'));
  run('newRound()');const route=run('model.path.slice()');
  for(const next of route.slice(1)){ctx.next=next;assert(run('traceTo(cellCenter(next).x,cellCenter(next).y)'));}
  assert(run('won'));assert.equal(run('model.pos'),run('model.goal'));
  drain();act('next');assert(!run('won'));assert.equal(run('model.traceIndex'),0);
 }
 run(`choose('memory');start(${l})`);
 for(let r=0;r<5;r++){act('hide');drain();act('memory',run('model.items[model.missing]'));assert(run('won'));if(r<4)act('next');}
 run(`choose('factory');mode='size';start(${l})`);let previous=-1;
 for(let i=0;i<60;i++){const gift=run('model.giftIndex');assert.notEqual(gift,previous);previous=gift;run('newRound()');}
 run(`choose('delivery');start(${l})`);const ns=run('model.targets.slice()');
 for(let h=0;h<ns.length;h++)for(let n=0;n<ns[h];n++){ctx.house=h;run('moveParcel(model.items.find(x=>x.house===-1).id,house)');assert.equal(run('model.stock+model.loads.reduce((a,b)=>a+b,0)'),run('model.total'));}
 assert(run('model.stock')>0);act('verify');assert(run('won'));
}
run("choose('traffic')");act('traffic-toggle');assert(run('model.playing'));let previous=run('model.signal');for(let i=0;i<8;i++){const [key,fn]=pending.entries().next().value;pending.delete(key);fn();assert.notEqual(run('model.signal'),previous);previous=run('model.signal');}act('traffic-toggle');assert(!run('model.playing'));assert.equal(pending.size,0);act('traffic-end');assert(document.querySelector('.finish'));
run("choose('traffic')");act('traffic-toggle');run('home()');assert.equal(pending.size,0);drain();assert.equal(run('game'),null);
console.log('PASS: six games, removed routes, tree auto advance and five ornaments, 60 random trace routes, shortcuts rejected, memory, random sizes, parcel conservation, traffic timer cancellation.');
