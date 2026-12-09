// SANEAMIENTO TESTS + DIAGNÓSTICO V3 · 2026-09-22
// Logic and asset checks without starting or inspecting a browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'public');
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'materials.json'),'utf8'));
const elements=new Map(),listeners={},storage=new Map();
function element(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',open:false,disabled:false,checked:false,className:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){return false;},contains(){return false;}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},addEventListener(){},insertAdjacentHTML(position,html){html=String(html);this.innerHTML=position==='afterbegin'?html+this.innerHTML:this.innerHTML+html;},querySelector(selector){return element(id+' '+selector);},querySelectorAll(){return[];},appendChild(child){return child;},remove(){},focus(){},blur(){},scrollIntoView(){},showModal(){this.open=true;},close(){this.open=false;},getBoundingClientRect(){return {left:0,top:0,right:100,bottom:100,width:100,height:100};},cloneNode(){return element(id+' clone');},closest(){return null;},setPointerCapture(){},releasePointerCapture(){}});return elements.get(id);}
const document={querySelector:element,querySelectorAll(){return[];},getElementById:element,createElement(tag){return element('created:'+tag);},body:element('body'),fullscreenElement:null,webkitFullscreenElement:null,elementFromPoint(){return null;},exitFullscreen(){return Promise.resolve();},addEventListener(type,fn){(listeners[type]??=[]).push(fn);}};
const window={addEventListener(){},scrollTo(){},scrollY:0,setTimeout(){return 0;},AudioContext:null,webkitAudioContext:null};
const context=vm.createContext({document,window,location:{hash:'',href:'https://example.test/'},URL,URLSearchParams,CSS:{escape:value=>String(value)},requestAnimationFrame:fn=>{fn();return 1;},cancelAnimationFrame(){},getComputedStyle:()=>({}),localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},fetch:async()=>({ok:true,json:async()=>manifest}),setTimeout:()=>0,clearTimeout(){},console});
for(const file of ['data.js','pdi.js','play-content.js','sheet-content.js','fichas-library.js','worksheet-pictures.js','sheet-studio.js','aula.js','rosi-config.js','rosi-media.js','rosi-episode.js','rosi-missions.js','classroom.js','pdi-scenes.js','pumpkin-carving.js','dinosaur-explorer.js','asistencia-patitos.js','stories.js','app.js'])vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),context,{filename:file});
const run=code=>vm.runInContext(code,context);

(async()=>{
 for(let level=1;level<=4;level++)for(let n=0;n<24;n++){
  const r=run(`window.ROSA_PDI.round('consonante-inicial',${n},false,${level})`);
  assert(r.word);assert(r.speech.includes(r.word));assert(!r.prompt.includes(r.word));assert(!/<strong>/.test(r.visual));
 }
 run("startProjection('consonante-inicial')");
 assert(!element('#projection-content').innerHTML.includes('<strong class="pdi-word">'));
 run("state.projection.wordRevealed=true;projectionRender()");
 assert(element('#projection-content').innerHTML.includes('<strong class="pdi-word">'));
 run('A.next()');assert.equal(run('state.projection.wordRevealed'),false);
 run("window.YT={PlayerState:{ENDED:0},Player:class {constructor(host,options){window.testSong=options.videoId;}destroy(){}}}");
 run("window.ROSA_CLASSROOM.handle('song-play','0')");
 await new Promise(resolve=>setImmediate(resolve));
 assert(run('window.testSong'),'Song player initializes');
 assert(element('#projection-content').innerHTML.includes('song-player-host'));
 console.log('Songs initialize; consonant prompts are spoken, hidden and reset for every round.');
})().catch(error=>{console.error(error);process.exitCode=1;});
