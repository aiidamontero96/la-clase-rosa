(() => {
  'use strict';
  const C = window.ROSA_ART_CORE, root = document.getElementById('art-app');
  const lightPositions=[[45,19],[58,28],[35,39],[65,43],[26,54],[70,58],[20,70],[45,74],[77,74]];
  const assets = 'assets/christmas-games/', storeKey = 'rosa-navidad-creativa-v1';
  const game = new URLSearchParams(location.search).get('juego') === 'paint' ? 'paint' : 'decorate';
  const colors = [['#df5267','ROJO'],['#ed8c46','NARANJA'],['#f5cb54','AMARILLO'],['#76b68d','VERDE'],['#65b6d2','AZUL'],['#a78ac9','VIOLETA'],['#ed91b6','ROSA'],['#ae7657','MARRÓN'],['#f5cfb2','PIEL'],['#c4cbd0','GRIS'],['#46404a','NEGRO'],['#ffffff','BLANCO']];
  const ballColors = { red:'#ce3546', gold:'#e2ad45', pink:'#df83ac', blue:'#75a8ca' };
  const ballColorNames = { red:'ROJA',gold:'DORADA',pink:'ROSA',blue:'AZUL' };
  const ornaments = [
    ...[[0,'ESTRELLA'],[1,'BOLA'],[2,'CAMPANA'],[6,'BASTÓN'],[7,'COPO'],[8,'GALLETA'],[9,'CALCETÍN'],[10,'PIÑA']].map(([n,name])=>({name,src:assets+'objects-'+n+'.webp'})),
    ...['LAZO','LUNA','CORAZÓN','MANOPLA','PAJARITO','CASITA'].map((name,sprite)=>({name,sprite}))
  ];
  const pictures = ['PAPÁ NOEL','MUÑECO DE NIEVE','RENO','DUENDE','REGALO','ÁRBOL DE NAVIDAD'];
  const fileNames = ['papa-noel','muneco-de-nieve','reno','duende','regalo','arbol'];
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(storeKey) || '{}') || {}; } catch {}
  let tree = { items:[], lights:true }, nameDraft = '', ballColor = 'red', accents = false;
  if (Array.isArray(saved.tree?.items)) {
    tree.items = saved.tree.items.slice(0,90).filter(item=>item && Number.isFinite(item.x) && Number.isFinite(item.y) && Number.isFinite(item.size) &&
      (item.type === 'letter' && /^[A-ZÑÁÉÍÓÚÜ]$/.test(item.value) && item.color in ballColors || item.type === 'ornament' && Number.isInteger(item.value) && ornaments[item.value]))
      .map((item,i)=>({...item,id:i+1,x:C.clamp(item.x,6,94),y:C.clamp(item.y,10,85),size:C.clamp(item.size,8,30)}));
    tree.lights = saved.tree.lights !== false;
  }
  let nextId = Math.max(0,...tree.items.map(x=>x.id))+1, selectedId = null, selection = null;
  const treeHistory = new C.History(), paintHistory = new C.History();
  let picture = null, paintColor = colors[0][0], tool = 'bucket', paintState = {}, map = null, lineCanvas = null, canvas = null;
  let token = 0, drag = null, stroke = null, suppressClick = false, focusRegion = -1;
  const imageCache = new Map(), sheetURL = assets+'laminas-colorear.webp';
  const icons = {
    bucket:'<path d="m7 4 11 11-7 7L1 12zM5 6 3 2M18 18c0-3 3-5 3-5s3 3 3 5a3 3 0 0 1-6 0Z"/>',
    brush:'<path d="m10 15 9-12a2 2 0 0 1 3 3L12 17M10 15c-5-1-3 6-8 6 6 3 12-1 10-4Z"/>',
    erase:'<path d="m3 13 9-10a2 2 0 0 1 3 0l6 6a2 2 0 0 1 0 3l-8 9H8l-5-5a2 2 0 0 1 0-3Zm5-5 9 9M12 21h10"/>',
    undo:'<path d="M8 5 2 11l6 5M3 11h11a7 7 0 0 1 0 14" transform="translate(0 -3)"/>',
    redo:'<path d="m16 5 6 6-6 5m5-5H10a7 7 0 0 0 0 14" transform="translate(0 -3)"/>',
    trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    save:'<path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/>'
  };
  const icon = id => `<svg viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[id]||''}</svg>`;
  const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button = (text,action,options='') => `<button type="button" data-action="${action}" ${options}>${text}</button>`;
  function say(text) { document.getElementById('art-status').textContent = text; }
  function persist() {
    try { saved.tree = tree; localStorage.setItem(storeKey,JSON.stringify(saved)); }
    catch { /* The activity also works when classroom browsers disallow storage. */ }
  }
  function loadImage(src) {
    if (!imageCache.has(src)) imageCache.set(src,new Promise((resolve,reject)=>{
      const image = new Image(); image.onload=()=>resolve(image); image.onerror=()=>{ imageCache.delete(src); reject(new Error('image')); }; image.src=src;
    }));
    return imageCache.get(src);
  }
  function bauble(letter,color) {
    return `<span class="bauble ${color}"><img src="${assets}objects-1.webp" alt="" draggable="false"><span>${esc(letter)}</span></span>`;
  }
  function ornamentArt(index) {
    const item = ornaments[index];
    return item.src ? `<img class="ornament-image" src="${item.src}" alt="" draggable="false">` : `<span class="sprite" style="background-position:${item.sprite%3*50}% ${Math.floor(item.sprite/3)*100}%"></span>`;
  }
  function thumb(index) { return `<span class="sheet-thumb" style="background-position:${index%3*50}% ${Math.floor(index/3)*100}%"></span>`; }
  function treeChange(change) { const before=structuredClone(tree); change(); treeHistory.push(before,tree); persist(); renderTreeItems(); updateTreeControls(); }
  function renderDecorator() {
    document.getElementById('game-title').textContent='MI ÁRBOL Y MI NOMBRE';
    root.innerHTML=`<p class="intro">ELIGE UN ADORNO O UNA LETRA Y COLÓCALO EN EL ÁRBOL. ¡TAMBIÉN PUEDES ARRASTRARLO!</p>
      <div class="decorate-layout">
        <aside class="panel ornaments-panel"><div class="panel-heading"><h2>ADORNOS</h2><span>ELIGE Y COLOCA</span></div>
          <div class="ornament-list">${ornaments.map((item,i)=>button(ornamentArt(i),'select-ornament',`class="ornament-choice" data-value="${i}" aria-label="${item.name}" aria-pressed="false"`)).join('')}</div>
          <p class="small-note">MUEVE LOS ADORNOS CON EL DEDO. TOCA UNO PARA CAMBIAR SU TAMAÑO O QUITARLO.</p>
          <div class="tree-actions">${button('LUCES','lights','aria-pressed="'+tree.lights+'"')}</div>
        </aside>
        <section class="tree-workspace" aria-label="Tu árbol de Navidad">
          <div class="decorate-tree" id="decorate-tree" tabindex="0" role="group" aria-label="Árbol para decorar. Con una letra o adorno elegido, pulsa Intro para colocarlo.">
            <img class="base" src="${assets}tree.webp" alt="Árbol de Navidad con guirnalda dorada" draggable="false"><div class="tree-lights" id="tree-lights"></div><div id="tree-items"></div>
          </div>
          <div class="tree-tools">${button('−','smaller','aria-label="Adorno más pequeño"')}${button('+','larger','aria-label="Adorno más grande"')}${button(icon('trash'),'remove','aria-label="Quitar el adorno seleccionado"')}</div>
          <div class="tree-actions">${button(icon('undo'),'tree-undo','aria-label="Deshacer"')}${button(icon('redo'),'tree-redo','aria-label="Rehacer"')}${button('EMPEZAR DE NUEVO','tree-clear')}${button(icon('save')+' GUARDAR','save-tree','class="icon-label"')}</div>
        </section>
        <aside class="panel letters-panel"><div class="panel-heading"><h2>LETRAS</h2><span>MI NOMBRE</span></div>
          <div class="letter-colors">${Object.entries(ballColors).map(([id,color])=>button('','ball-color',`class="color-dot ${id===ballColor?'is-active':''}" style="--color:${color}" data-value="${id}" aria-label="Bola ${ballColorNames[id]}" aria-pressed="${id===ballColor}"`)).join('')}</div>
          <div class="alphabet" id="alphabet"></div>
          ${button(accents?'OCULTAR TILDES':'VOCALES CON TILDE','accents','class="accents-toggle" aria-expanded="'+accents+'"')}
          <form class="name-box" id="name-form"><label for="tree-name">TAMBIÉN PUEDES ESCRIBIR TU NOMBRE</label><input id="tree-name" type="text" maxlength="18" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TU NOMBRE" value="${esc(nameDraft)}"><button type="submit" class="primary">COLGAR MI NOMBRE</button></form>
        </aside>
      </div>`;
    renderAlphabet(); renderTreeItems(); renderLights(); updateTreeControls();
  }
  function renderAlphabet() {
    const letters = Array.from('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'+(accents?'ÁÉÍÓÚÜ':''));
    document.getElementById('alphabet').innerHTML=letters.map(letter=>button(bauble(letter,ballColor),'select-letter',`class="letter-choice" data-value="${letter}" aria-label="Letra ${letter}" aria-pressed="false"`)).join('');
    showSelection();
  }
  function renderLights() {
    document.getElementById('tree-lights').innerHTML=tree.lights?lightPositions.map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--delay:${i%4*.5}s"></i>`).join(''):'';
  }
  function renderTreeItems() {
    const layer=document.getElementById('tree-items'); if (!layer) return;
    layer.innerHTML=tree.items.map(item=>`<button type="button" class="placed ${selectedId===item.id?'selected':''}" data-item="${item.id}" style="left:${item.x}%;top:${item.y}%;width:${item.size}%" aria-label="${item.type==='letter'?'Letra '+item.value:ornaments[item.value].name}. Arrastra para mover. Usa flechas para ajustar.">${item.type==='letter'?bauble(item.value,item.color):ornamentArt(item.value)}</button>`).join('');
    sizeLetters();
  }
  function sizeLetters() { requestAnimationFrame(()=>document.querySelectorAll('.placed .bauble').forEach(node=>node.style.setProperty('--letter-size',Math.round(node.getBoundingClientRect().width*.48)+'px'))); }
  function showSelection() {
    document.querySelectorAll('[data-action="select-letter"],[data-action="select-ornament"]').forEach(node=>{
      const active=selection && (node.dataset.action==='select-letter' && selection.type==='letter' && selection.value===node.dataset.value || node.dataset.action==='select-ornament' && selection.type==='ornament' && selection.value===Number(node.dataset.value));
      node.classList.toggle('is-active',!!active); node.setAttribute('aria-pressed',String(!!active));
    });
  }
  function updateTreeControls() {
    for (const action of ['smaller','larger','remove']) root.querySelector(`[data-action="${action}"]`).disabled=!tree.items.some(x=>x.id===selectedId);
    root.querySelector('[data-action="tree-undo"]').disabled=!treeHistory.past.length;
    root.querySelector('[data-action="tree-redo"]').disabled=!treeHistory.future.length;
  }
  function select(kind,value) { selection={type:kind,value:kind==='letter'?value:Number(value),color:ballColor}; selectedId=null; showSelection(); renderTreeItems(); updateTreeControls(); say('TOCA EL ÁRBOL PARA COLOCAR '+(kind==='letter'?'LA LETRA '+value:'EL ADORNO')+'.'); }
  function addItem(pos) {
    if (!selection) { say('PRIMERO ELIGE UNA LETRA O UN ADORNO.'); return; }
    if (tree.items.length>=90) { say('¡CUÁNTOS ADORNOS! PUEDES MOVERLOS O QUITAR ALGUNO.'); return; }
    treeChange(()=>{const item={...selection,id:nextId++,x:pos.x,y:pos.y,size:selection.type==='letter'?18:17}; tree.items.push(item); selectedId=item.id;});
    say(selection.type==='letter'?'¡LETRA '+selection.value+' COLGADA!':'¡UN ADORNO MÁS EN TU ÁRBOL!');
  }
  function hangName(value) {
    nameDraft=C.cleanName(value); const letters=C.namePositions(nameDraft);
    if (!letters.length) { say('ESCRIBE TU NOMBRE PRIMERO.'); return; }
    if (tree.items.length+letters.length>90) { say('QUITA ALGÚN ADORNO PARA DEJAR SITIO A TU NOMBRE.'); return; }
    treeChange(()=>letters.forEach(({letter,x,y,size})=>tree.items.push({id:nextId++,type:'letter',value:letter,color:ballColor,x,y,size})));
    document.getElementById('tree-name').value=nameDraft; say('¡'+nameDraft+' YA ESTÁ EN EL ÁRBOL! PUEDES MOVER CADA LETRA.');
  }
  function pictureCatalog() {
    token++; stroke=null; picture=null; map=null;
    document.getElementById('game-title').textContent='COLOREAMOS LA NAVIDAD';
    root.innerHTML=`<p class="intro">ELIGE TU DIBUJO. DESPUÉS, UN COLOR Y… ¡A PINTAR!</p><div class="picture-catalog">${pictures.map((name,i)=>button(thumb(i)+`<strong>${name}</strong>`,'picture',`class="picture-card" data-value="${i}" aria-label="Colorear ${name}"`)).join('')}</div>`;
    say('SEIS DIBUJOS PARA PINTAR POR PARTES.');
  }
  async function openPicture(index) {
    if (!Number.isInteger(index)||!pictures[index]) return;
    picture=index; map=null; stroke=null; focusRegion=-1; paintHistory.past=[]; paintHistory.future=[];
    const session=++token; const restored=saved.paint?.[index];
    paintState={}; if(restored && typeof restored==='object') for(const [id,color] of Object.entries(restored)) if(/^\d+$/.test(id)&&/^#[0-9a-f]{6}$/i.test(color)) paintState[id]=color;
    root.innerHTML=`<p class="intro">ELIGE UN COLOR Y TOCA DENTRO DE UNA PARTE DEL DIBUJO.</p><div class="paint-layout">
      <aside class="panel paint-palette-panel"><h2>COLORES</h2><div class="paint-palette">${colors.map(([color,name])=>button('','paint-color',`class="color-dot" style="--color:${color}" data-value="${color}" aria-label="${name}" aria-pressed="false"`)).join('')}</div><p class="selected-color-name" id="color-name"></p>
        <div class="paint-tools">${button(icon('bucket')+' CUBO','tool','data-value="bucket"')}${button(icon('brush')+' PINCEL','tool','data-value="brush"')}${button(icon('erase')+' GOMA','tool','data-value="erase"')}</div><p class="small-note" id="tool-tip"></p>
      </aside>
      <section class="paint-workspace"><h2 class="paper-title">${pictures[index]}</h2><div class="paper is-loading" id="paper"><canvas id="paint-canvas" width="768" height="768" tabindex="0" role="img" aria-label="Dibujo de ${pictures[index]}. Flechas para elegir una zona; Intro para pintarla." aria-describedby="keyboard-paint"></canvas></div>
        <span class="sr-only" id="keyboard-paint">Con el teclado, usa flechas para recorrer las zonas y pulsa Intro o espacio para aplicar el color.</span>
        <div class="paint-toolbar">${button(icon('undo'),'paint-undo','aria-label="Deshacer"')}${button(icon('redo'),'paint-redo','aria-label="Rehacer"')}${button('LIMPIAR','paint-clear')}${button(icon('save')+' GUARDAR DIBUJO','save-paint','class="icon-label"')}</div>
        <p class="paint-caption">LAS LÍNEAS SE CONSERVAN. CADA PARTE TIENE SU COLOR.</p>
      </section>
      <aside class="panel pictures-panel"><h2>OTRO DIBUJO</h2><div class="picture-strip">${pictures.map((name,i)=>button(thumb(i),'picture',`class="picture-mini ${i===index?'selected':''}" data-value="${i}" aria-label="Colorear ${name}"`)).join('')}</div><div class="tree-actions">${button('VER TODOS','all-pictures')}</div></aside></div>`;
    canvas=document.getElementById('paint-canvas'); updatePaintControls();
    try {
      const image=await loadImage(sheetURL); if (session!==token) return;
      lineCanvas=document.createElement('canvas'); lineCanvas.width=lineCanvas.height=768;
      const ctx=lineCanvas.getContext('2d',{willReadFrequently:true}); ctx.fillStyle='white';ctx.fillRect(0,0,768,768);
      // The safety margin keeps every antler, hat and boot visible, including in saved pictures.
      ctx.drawImage(image,index%3*image.width/3,Math.floor(index/3)*image.height/2,image.width/3,image.height/2,36,36,696,696);
      map=C.regions(ctx.getImageData(0,0,768,768).data,768,768);
      paintState=Object.fromEntries(Object.entries(paintState).filter(([id])=>map.areas.some(area=>area.id===Number(id))));
      renderPaint(); document.getElementById('paper').classList.remove('is-loading'); updatePaintControls(); say('¡LISTO! ELIGE UN COLOR Y PINTA UNA PARTE.');
    } catch { if(session===token){document.getElementById('paper').classList.remove('is-loading');say('NO SE HA PODIDO CARGAR EL DIBUJO. ELIGE OTRO O VUELVE A INTENTARLO.');} }
  }
  function updatePaintControls() {
    root.querySelectorAll('[data-action="paint-color"]').forEach(node=>{const on=node.dataset.value===paintColor;node.classList.toggle('is-active',on);node.setAttribute('aria-pressed',String(on));});
    root.querySelectorAll('[data-action="tool"]').forEach(node=>{const on=node.dataset.value===tool;node.classList.toggle('is-active',on);node.setAttribute('aria-pressed',String(on));});
    const label=document.getElementById('color-name');if(label) label.textContent=colors.find(c=>c[0]===paintColor)?.[1]||'';
    const tip=document.getElementById('tool-tip');if(tip) tip.textContent=tool==='brush'?'DESLIZA EL DEDO: CADA ZONA QUE TOQUES SE RELLENA SIN SALIRSE.':tool==='erase'?'TOCA UNA PARTE PARA DEJARLA EN BLANCO.':'TOCA DENTRO DE UNA PARTE PARA RELLENARLA.';
    for(const action of ['paint-clear','save-paint']) {const node=root.querySelector(`[data-action="${action}"]`);if(node)node.disabled=!map;}
    const undo=root.querySelector('[data-action="paint-undo"]'),redo=root.querySelector('[data-action="paint-redo"]');if(undo)undo.disabled=!paintHistory.past.length;if(redo)redo.disabled=!paintHistory.future.length;
  }
  function renderPaint() {
    if(!canvas||!map)return; const ctx=canvas.getContext('2d'), frame=ctx.createImageData(map.width,map.height);
    const rgb={},white=[255,255,255]; for(const [id,hex] of Object.entries(paintState)) rgb[id]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    for(let i=0;i<map.labels.length;i++){const color=rgb[map.labels[i]]||white;frame.data[i*4]=color[0];frame.data[i*4+1]=color[1];frame.data[i*4+2]=color[2];frame.data[i*4+3]=255;}
    ctx.putImageData(frame,0,0);ctx.globalCompositeOperation='multiply';ctx.drawImage(lineCanvas,0,0);ctx.globalCompositeOperation='source-over';
    if(focusRegion>=0&&map.areas[focusRegion]){const area=map.areas[focusRegion];ctx.beginPath();ctx.arc(area.seed%map.width,Math.floor(area.seed/map.width),10,0,Math.PI*2);ctx.strokeStyle='#a6295d';ctx.lineWidth=3;ctx.stroke();}
  }
  function savePaintState() { if(picture===null)return; saved.paint||={};saved.paint[picture]=paintState;persist(); }
  function finishStroke() {
    if(!stroke)return;paintHistory.push(stroke.before,paintState);stroke=null;savePaintState();updatePaintControls();
    say(tool==='erase'?'PARTE BORRADA. PUEDES VOLVER A PINTARLA.':'¡QUÉ BONITO ESTÁ QUEDANDO!');
  }
  function paintPoint(x,y,draw=true) {
    if(!map)return;const id=C.regionAt(map,x,y);if(!id)return;
    const color=tool==='erase'?'#ffffff':paintColor;if((paintState[id]||'#ffffff')===color)return;
    if(color==='#ffffff')delete paintState[id];else paintState[id]=color;
    focusRegion=-1;if(draw)renderPaint();return true;
  }
  function canvasPoint(e) {const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*canvas.width,y:(e.clientY-r.top)/r.height*canvas.height};}
  function download(canvas,name) {
    canvas.toBlob(blob=>{if(!blob){say('NO SE HA PODIDO GUARDAR. VUELVE A INTENTARLO.');return;}const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);say('¡DIBUJO GUARDADO!');},'image/png');
  }
  async function saveTree() {
    try {
      const exportCanvas=document.createElement('canvas');exportCanvas.width=1024;exportCanvas.height=1536;const ctx=exportCanvas.getContext('2d');
      ctx.fillStyle='#fff9ef';ctx.fillRect(0,0,1024,1536);ctx.drawImage(await loadImage(assets+'tree.webp'),0,0,1024,1536);
      if(tree.lights)for(const [x,y]of lightPositions){ctx.beginPath();ctx.fillStyle='#fff7d4';ctx.shadowColor='#ffd980';ctx.shadowBlur=14;ctx.arc(x/100*1024,y/100*1536,6,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;
      await document.fonts.ready;
      for(const item of tree.items){const size=item.size/100*1024,x=item.x/100*1024-size/2,y=item.y/100*1536-size/2;
        if(item.type==='letter'){
          const filters={red:'none',gold:'hue-rotate(43deg) saturate(.8) brightness(1.45)',pink:'hue-rotate(325deg) saturate(.7) brightness(1.35)',blue:'hue-rotate(190deg) saturate(.55) brightness(1.35)'};
          ctx.filter=filters[item.color];ctx.drawImage(await loadImage(assets+'objects-1.webp'),x,y,size,size);ctx.filter='none';
          ctx.font=`1000 ${size*.48}px Nunito`;ctx.textAlign='center';ctx.textBaseline='top';ctx.lineWidth=size*.018;ctx.strokeStyle='#80334a';ctx.strokeText(item.value,x+size/2,y+size*.38);ctx.fillStyle='white';ctx.fillText(item.value,x+size/2,y+size*.38);
        }else{const ornament=ornaments[item.value];if(ornament.src)ctx.drawImage(await loadImage(ornament.src),x,y,size,size);else{const image=await loadImage(assets+'adornos-nuevos.webp'),s=ornament.sprite;ctx.drawImage(image,s%3*image.width/3,Math.floor(s/3)*image.height/2,image.width/3,image.height/2,x,y,size,size);}}
      }
      download(exportCanvas,'mi-arbol-de-navidad.png');
    }catch{say('NO SE HA PODIDO GUARDAR. VUELVE A INTENTARLO.');}
  }
  function back() { token++;if(window.parent!==window)window.parent.location.hash='navidad';else location.href='./#navidad'; }
  function action(id,value) {
    if(id==='back'){back();return;}if(id==='fullscreen'){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});return;}
    if(id==='picture'){finishStroke();openPicture(Number(value));return;}if(id==='all-pictures'){finishStroke();pictureCatalog();return;}
    if(game==='decorate'){
      if(id==='select-letter')select('letter',value);else if(id==='select-ornament')select('ornament',value);
      else if(id==='ball-color'&&value in ballColors){ballColor=value;if(selection?.type==='letter')selection.color=value;root.querySelectorAll('[data-action="ball-color"]').forEach(n=>{n.classList.toggle('is-active',n.dataset.value===value);n.setAttribute('aria-pressed',String(n.dataset.value===value));});renderAlphabet();if(selectedId&&tree.items.find(x=>x.id===selectedId)?.type==='letter')treeChange(()=>tree.items.find(x=>x.id===selectedId).color=value);}
      else if(id==='accents'){nameDraft=document.getElementById('tree-name').value;accents=!accents;renderDecorator();}
      else if(id==='lights'){treeChange(()=>tree.lights=!tree.lights);renderLights();root.querySelector('[data-action="lights"]').setAttribute('aria-pressed',String(tree.lights));}
      else if(id==='tree-undo'||id==='tree-redo'){const state=id==='tree-undo'?treeHistory.undo():treeHistory.redo();if(state){tree=state;selectedId=null;persist();renderTreeItems();renderLights();updateTreeControls();root.querySelector('[data-action="lights"]').setAttribute('aria-pressed',String(tree.lights));}}
      else if(id==='tree-clear'){treeChange(()=>{tree.items=[];selectedId=null;});say('ÁRBOL LISTO PARA DECORAR OTRA VEZ. PUEDES DESHACER PARA RECUPERARLO.');}
      else if(id==='remove'){treeChange(()=>{tree.items=tree.items.filter(x=>x.id!==selectedId);selectedId=null;});}
      else if(id==='smaller'||id==='larger'){const item=tree.items.find(x=>x.id===selectedId);if(item)treeChange(()=>item.size=C.clamp(item.size+(id==='larger'?2:-2),8,30));}
      else if(id==='save-tree')saveTree();
    }else{
      finishStroke();
      if(id==='paint-color'&&colors.some(c=>c[0]===value)){paintColor=value;updatePaintControls();}
      else if(id==='tool'&&['bucket','brush','erase'].includes(value)){tool=value;updatePaintControls();}
      else if(id==='paint-undo'||id==='paint-redo'){const state=id==='paint-undo'?paintHistory.undo():paintHistory.redo();if(state){paintState=state;savePaintState();renderPaint();updatePaintControls();}}
      else if(id==='paint-clear'&&map){const before=structuredClone(paintState);paintState={};paintHistory.push(before,paintState);savePaintState();renderPaint();updatePaintControls();say('DIBUJO LIMPIO. PUEDES DESHACER PARA RECUPERAR LOS COLORES.');}
      else if(id==='save-paint'&&map){const old=focusRegion;focusRegion=-1;renderPaint();download(canvas,'mi-navidad-'+fileNames[picture]+'.png');focusRegion=old;}
    }
  }
  document.addEventListener('click',e=>{
    if(suppressClick)return;
    const target=e.target.closest('[data-action]');if(target&&!target.disabled){action(target.dataset.action,target.dataset.value);return;}
    if(game==='decorate'){
      const item=e.target.closest('[data-item]');if(item){selectedId=Number(item.dataset.item);renderTreeItems();updateTreeControls();return;}
      const stage=e.target.closest('#decorate-tree');if(stage)addItem(C.position(e.clientX,e.clientY,stage.getBoundingClientRect()));
    }
  });
  document.addEventListener('submit',e=>{if(e.target.id==='name-form'){e.preventDefault();hangName(document.getElementById('tree-name').value);}});
  document.addEventListener('pointerdown',e=>{
    if(e.button!==undefined&&e.button!==0||drag||stroke)return;
    if(game==='paint'&&e.target.id==='paint-canvas'&&map){e.preventDefault();canvas.setPointerCapture?.(e.pointerId);stroke={pointer:e.pointerId,before:structuredClone(paintState),last:canvasPoint(e)};paintPoint(stroke.last.x,stroke.last.y);return;}
    if(game!=='decorate')return;const placed=e.target.closest('[data-item]'),palette=e.target.closest('[data-action="select-letter"],[data-action="select-ornament"]');
    if(!placed&&!palette)return;e.preventDefault();
    const start={x:e.clientX,y:e.clientY}, stage=document.getElementById('decorate-tree'),r=stage.getBoundingClientRect();
    if(placed){selectedId=Number(placed.dataset.item);const item=tree.items.find(x=>x.id===selectedId);drag={kind:'item',pointer:e.pointerId,start,before:structuredClone(tree),item,node:placed,offsetX:e.clientX-(r.left+item.x/100*r.width),offsetY:e.clientY-(r.top+item.y/100*r.height),moved:false};root.querySelectorAll('.placed').forEach(n=>n.classList.toggle('selected',n===placed));updateTreeControls();}
    else {select(palette.dataset.action==='select-letter'?'letter':'ornament',palette.dataset.value);drag={kind:'palette',pointer:e.pointerId,start,moved:false};}
    e.target.closest('button').setPointerCapture?.(e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    if(stroke&&e.pointerId===stroke.pointer){e.preventDefault();if(tool!=='bucket'){const p=canvasPoint(e),last=stroke.last,n=Math.max(1,Math.ceil(Math.hypot(p.x-last.x,p.y-last.y)/8));let changed=false;for(let i=1;i<=n;i++)changed=paintPoint(last.x+(p.x-last.x)*i/n,last.y+(p.y-last.y)*i/n,false)||changed;if(changed)renderPaint();stroke.last=p;}return;}
    if(!drag||e.pointerId!==drag.pointer)return;e.preventDefault();if(Math.hypot(e.clientX-drag.start.x,e.clientY-drag.start.y)>6)drag.moved=true;if(!drag.moved)return;
    if(drag.kind==='item'){const r=document.getElementById('decorate-tree').getBoundingClientRect(),p=C.position(e.clientX-drag.offsetX,e.clientY-drag.offsetY,r);Object.assign(drag.item,p);drag.node.style.left=p.x+'%';drag.node.style.top=p.y+'%';}
    else {if(!drag.ghost){drag.ghost=document.createElement('div');drag.ghost.className='art-drag-ghost';drag.ghost.innerHTML=selection.type==='letter'?bauble(selection.value,selection.color):ornamentArt(selection.value);document.body.appendChild(drag.ghost);}drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';}
  },{passive:false});
  function release(e,cancelled=false){
    if(stroke&&e.pointerId===stroke.pointer){finishStroke();return;}
    if(!drag||e.pointerId!==drag.pointer)return;const current=drag;drag=null;current.ghost?.remove();
    if(current.kind==='item'){if(cancelled)tree=current.before;else treeHistory.push(current.before,tree);persist();renderTreeItems();updateTreeControls();}
    else if(current.moved&&!cancelled){const r=document.getElementById('decorate-tree').getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)addItem(C.position(e.clientX,e.clientY,r));}
    suppressClick=true;setTimeout(()=>suppressClick=false,100);
  }
  document.addEventListener('pointerup',e=>release(e));document.addEventListener('pointercancel',e=>release(e,true));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){back();return;}
    if(game==='paint'&&e.target.id==='paint-canvas'&&map){
      if(e.key.startsWith('Arrow')){e.preventDefault();focusRegion=(focusRegion+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+map.areas.length)%map.areas.length;renderPaint();}
      else if((e.key==='Enter'||e.key===' ')&&focusRegion>=0){e.preventDefault();const area=map.areas[focusRegion],before=structuredClone(paintState),id=area.id;if(tool==='erase')delete paintState[id];else paintState[id]=paintColor;paintHistory.push(before,paintState);savePaintState();renderPaint();updatePaintControls();}
      return;
    }
    if(game!=='decorate')return;const placed=e.target.closest('[data-item]');
    if(placed){const id=Number(placed.dataset.item),item=tree.items.find(x=>x.id===id),delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];selectedId=id;if(delta){e.preventDefault();treeChange(()=>{item.x=C.clamp(item.x+delta[0],6,94);item.y=C.clamp(item.y+delta[1],10,85);});root.querySelector(`[data-item="${id}"]`)?.focus();}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();action('remove');}}
    else if(e.target.id==='decorate-tree'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();addItem({x:50,y:55});}
  });
  window.addEventListener('resize',sizeLetters);
  if(game==='decorate'){renderDecorator();say('ADORNOS, LETRAS Y UN ÁRBOL PARA IMAGINAR.');}else pictureCatalog();
})();
