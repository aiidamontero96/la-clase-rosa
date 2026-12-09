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
const root=new Node('body');root.innerHTML='<main id="contenido"></main>';
const handlers={},events={},voice=[],pending=new Map();function listen(type,fn){(events[type]??=[]).push(fn);handlers[type]=e=>events[type].forEach(f=>f(e));}let clock=0,id=0;
const document={activeElement:null,querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),createElement:t=>new Node(t),addEventListener:listen,documentElement:new Node('html')};
const location={hash:'#pdi-trineo'};
const window={matchMedia:()=>({matches:false}),ROSA_AULA:{feedbackVoice:s=>voice.push(s),stopVoice(){},pdiNav:()=>'<nav></nav>'},addEventListener:listen};
const context=vm.createContext({window,document,location,setTimeout:(fn,delay)=>{pending.set(++id,{fn,at:clock+delay});return id;},clearTimeout:id=>pending.delete(id),console});
vm.runInContext(fs.readFileSync('public/winter.js','utf8'),context);
vm.runInContext(fs.readFileSync('public/christmas.js','utf8'),context);const C=window.ROSA_CHRISTMAS;
function click(action,value){const selector=`[data-xmas="${action}"]${value===undefined?'':`[data-value="${value}"]`}`;const el=document.querySelector(selector);assert(el,'Button exists '+selector);handlers.click({target:el});return el;}
function advance(){assert(pending.size>0,'Expected pending phase');const [key,t]=[...pending].sort((a,b)=>a[1].at-b[1].at)[0];pending.delete(key);clock=t.at;t.fn();}
function drain(limit=200){while(pending.size&&limit--)advance();assert(limit>0,'Timers terminate');}
function render(view){location.hash='#'+view;handlers.hashchange();document.querySelector('#contenido').innerHTML=C.page(view);C.mount(view);}
function sum(){const ns=document.querySelectorAll('.xmas-quantity-number').map(n=>Number(n.textContent));assert.equal(ns.length,2);for(let i=0;i<2;i++)assert.equal(document.querySelectorAll('.xmas-quantity')[i].querySelectorAll('.xmas-group-gifts .xmas-parcel').length,ns[i],'Every group image count matches its own number');return ns[0]+ns[1];}
for(const l of Object.values(C.levels))for(let i=0;i<500;i++){const q=C.makeQuestion(l.max,Math.random,l.choices);assert(q.a>0&&q.b>0);assert.equal(q.a+q.b,q.answer);assert(q.answer<=l.max);assert.equal(new Set(q.options).size,l.choices);assert(q.options.every(n=>n>=1&&n<=l.max));assert(q.options.includes(q.answer));}
for(const [level,l]of Object.entries(C.levels)){
 render('pdi-trineo');click('start',level);let loaded=0;
 for(let step=0;step<l.steps;step++){
  assert(document.querySelectorAll('.xmas-group-gifts').every(n=>n.hidden),'Gifts hidden at round start');click('hint');assert(document.querySelectorAll('.xmas-group-gifts').every(n=>!n.hidden),'Pista reveals both groups');click('hint');const answer=sum();const wrong=document.querySelectorAll('[data-xmas="answer"]').find(n=>Number(n.dataset.value)!==answer);handlers.click({target:wrong});assert(document.querySelector('.xmas-help-overlay').hidden,'Wrong answer does not reveal help');click('help');assert(!document.querySelector('.xmas-help-overlay').hidden);assert.equal(pending.size,0,'Wrong answer never advances route');const counting=document.querySelectorAll('[data-xmas="count-gift"]');assert.equal(counting.length,answer,'Help has exactly the same total');
  click('count-gift',1);assert.equal(document.querySelectorAll('.counted').length,0,'Only next gift is counted');
  for(let i=0;i<answer;i++){click('count-gift',i);assert.equal(document.querySelectorAll('.counted').length,i+1);assert.equal(document.querySelectorAll('.xmas-count-badge')[i].textContent,String(i+1),'Each number stays below its corresponding gift');click('count-gift',i);assert.equal(document.querySelectorAll('.counted').length,i+1,'Double touch does not count twice');}
  click('help-close');assert(document.querySelector('.xmas-help-overlay').hidden);click('answer',answer);assert.equal(pending.size,1);click('answer',answer);assert.equal(pending.size,1,'Duplicate answer cannot skip an obstacle');loaded+=3+step%2;assert.equal(document.querySelectorAll('.xmas-cargo-item').length,loaded);advance();advance();
  if(step===l.steps-1){assert(!document.querySelector('.xmas-finish'),'Success waits for all deliveries');assert.equal(document.querySelectorAll('.xmas-porch-slot').length,loaded);drain();assert.equal(document.querySelectorAll('.xmas-cargo-item').length,0);assert(document.querySelectorAll('.xmas-porch-slot').every(n=>n.style.visibility==='visible'));assert(document.querySelector('.xmas-finish').textContent.includes('TODOS LOS REGALOS'));assert.equal(voice.length,0,'Game is silent');}
 }
 click('restart');assert.equal(sum()>0,true);assert.equal(document.querySelectorAll('.xmas-cargo-item').length,0);click('help');click('count-demo');advance();click('help-close');assert.equal(pending.size,0,'Closing help stops automatic count');
 const answer=sum();click('answer',answer);assert.equal(pending.size,1);handlers.hashchange();assert.equal(pending.size,0,'Leaving cancels game phases');
}
render('pdi-trineo');click('start','facil');click('motion');for(let i=0;i<3;i++){click('answer',sum());drain();}assert(document.querySelector('.xmas-finish'),'Reduced motion completes the same route');

render('pdi-invierno');const W=window.ROSA_WINTER;
assert.equal(document.querySelectorAll('.pdi-catalog-card').length,8,'Winter uses the shared catalog with eight cards');assert(!document.querySelector('.winter-intro'));assert.equal(W.sections.length,8);assert.equal(Object.keys(W.activities).length,7);assert(!W.activities.tiempo&&!W.activities.fiestas);assert.equal(W.sections.flatMap(x=>x[1]).length,32);
for(const [,items]of W.sections)for(const [label,file]of items){if(!file.startsWith('color-')&&file!=='snow-real')assert(fs.existsSync('public/assets/christmas/'+file+'.webp'),label+' asset missing');}
function winterClick(action,value){const el=document.querySelectorAll('[data-winter="'+action+'"]').find(n=>value===undefined||n.dataset.value===String(value));assert(el,action+' '+value);handlers.click({target:el});}
winterClick('vocab');for(let p=0;p<W.sections.length;p++){assert.equal(document.querySelectorAll('.winter-cards button').length,4);for(let i=0;i<4;i++){winterClick('reveal',i);assert(document.querySelectorAll('.winter-cards strong')[i].textContent===W.sections[p][1][i][0]);}if(p<7)winterClick('next');}
winterClick('hub');for(const [id,a]of Object.entries(W.activities)){winterClick('start',id);for(const q of a.qs){const wrong=q[2].find(x=>x!==q[1]);winterClick('answer',wrong);assert(document.querySelector('.winter-feedback').textContent.includes('PRUEBA'));winterClick('answer',q[1]);assert(document.querySelector('.winter-feedback').textContent.includes('MUY BIEN'));winterClick('advance');}assert(document.querySelector('.winter-end'));winterClick('hub');}
console.log('PASS: silent game, hints hidden initially, separate help, 1500 sums, all deliveries and phases, 32 PDF vocabulary entries and seven complete winter activities.');
console.log('LIMIT: DOM simulation; visual/touch verification remains for the classroom PDI.');

render('navidad');assert.equal(document.querySelectorAll('.pdi-catalog-card').length,9);
for(const id of ['factory','tree','rescue','memory','delivery','traffic','decorate','paint']){render('pdi-navidad-'+id);const frame=document.querySelector('iframe');assert(frame);assert(frame.attrs.src.endsWith('&juego='+id));assert(frame.attrs.title);}
console.log('PASS: nine Navidad cards and eight independent game routes.');
