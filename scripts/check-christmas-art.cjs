/* Closed-region painting and name layout checks; no browser geometry is mocked. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({window:{},structuredClone});
vm.runInContext(fs.readFileSync('public/navidad-art-core.js','utf8'),context);
const C=context.window.ROSA_ART_CORE;
assert.equal(C.cleanName('  a\u0301lvaro  muñoz <3 '),'ÁLVARO MUÑOZ');
assert.equal(C.cleanName('<script>😄</script>'),'SCRIPTSCRIPT');
assert.equal(C.cleanName('José Antonio'),'JOSÉ ANTONIO');
for(const name of ['EMMA','ÁLVARO','MUHAMMAD','JOSÉ ANTONIO','ÑÑÑÑÑÑÑÑÑÑÑÑÑÑÑÑÑÑ']){
 const letters=C.namePositions(name);assert.equal(letters.length,C.cleanName(name).replace(/ /g,'').length);
 for(const item of letters){assert(item.x>=15&&item.x<=85);assert(item.y>=40&&item.y<=74);assert(item.size>=12&&item.size<=22);}
 assert.equal(new Set(letters.map(x=>`${x.x}:${x.y}`)).size,letters.length);
}
const h=new C.History(2);h.push({a:1},{a:2});h.push({a:2},{a:3});assert.equal(h.undo().a,2);assert.equal(h.redo().a,3);h.undo();h.push({a:2},{a:4});assert.equal(h.redo(),null);h.push({a:4},{a:5});assert.equal(h.past.length,2);
const width=80,height=60,rgba=new Uint8ClampedArray(width*height*4).fill(255);
const black=(x,y)=>{const i=(y*width+x)*4;rgba[i]=rgba[i+1]=rgba[i+2]=0;};
// Closed outline, with a dividing contour. The exterior must never be paintable.
for(let x=10;x<=70;x++){black(x,10);black(x,50);}for(let y=10;y<=50;y++){black(10,y);black(40,y);black(70,y);}
let map=C.regions(rgba,width,height);assert.equal(map.areas.length,2);
assert(C.regionAt(map,20,30)>0);assert(C.regionAt(map,60,30)>0);assert.notEqual(C.regionAt(map,20,30),C.regionAt(map,60,30));
assert.equal(C.regionAt(map,1,1),0);assert.equal(C.regionAt(map,-1,20),0);assert.equal(C.regionAt(map,80,30),0);
// An antialias-size break seals; a fully open outline stays protected.
rgba[(10*width+20)*4]=rgba[(10*width+20)*4+1]=rgba[(10*width+20)*4+2]=255;
assert.equal(C.regions(rgba,width,height).areas.length,2);
for(let x=15;x<30;x++)for(let c=0;c<3;c++)rgba[(10*width+x)*4+c]=255;
map=C.regions(rgba,width,height);assert.equal(C.regionAt(map,20,30),0);assert(C.regionAt(map,60,30)>0);
const p=C.position(150,300,{left:50,top:100,width:200,height:400});assert.equal(p.x,50);assert.equal(p.y,50);
assert.equal(C.position(-200,999,{left:0,top:0,width:100,height:100}).x,6);
const christmas=fs.readFileSync('public/christmas.js','utf8');assert(christmas.includes("['decorate','MI ÁRBOL Y MI NOMBRE'"));assert(christmas.includes("['paint','COLOREAMOS LA NAVIDAD'"));
console.log('PASS: Spanish name layout and sizing, undo/redo branching, two isolated paint regions, exterior protection, tiny-gap sealing, open-contour safety and coordinate scaling.');
// Optional QA against the actual six generated line drawings, rasterized at app resolution.
if(fs.existsSync('/tmp/navidad-lamina-0.rgba')){
 for(let i=0;i<6;i++){
  const pixels=fs.readFileSync('/tmp/navidad-lamina-'+i+'.rgba');assert.equal(pixels.length,768*768*4);
  const start=performance.now(),actual=C.regions(pixels,768,768);assert(actual.areas.length>=7,`Drawing ${i} has enough closed zones`);assert.equal(C.regionAt(actual,0,0),0);
  console.log(`Drawing ${i}: ${actual.areas.length} closed zones; ${Math.round(performance.now()-start)} ms extraction`);
 }
}
