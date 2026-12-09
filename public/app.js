'use strict';
const D=window.ROSA, R=D.resources, A=window.ROSA_AULA;
const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const E=escapeHTML, norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function editDistanceAtMostOne(a,b){
 a=norm(a);b=norm(b);if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;
 let i=0,j=0,diffs=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++diffs>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
 return diffs+(i<a.length||j<b.length?1:0)<=1;
}
function textMatchesQuery(text,query){const hay=norm(text),terms=norm(query).trim().split(/\s+/).filter(Boolean);if(!terms.length)return true;const words=hay.split(/[^a-z0-9ñ]+/).filter(Boolean);return terms.every(term=>hay.includes(term)||(term.length>=5&&words.some(word=>editDistanceAtMostOne(term,word))));}
const getResource=id=>R.find(r=>r.id===id);
const relatedResources=r=>(r.related||[]).map(getResource).filter(Boolean);
const relatedPrintables=r=>relatedResources(r).filter(item=>item.printable);
const relatedActivities=r=>relatedResources(r).filter(item=>!item.printable);
const pick=(a,n=0)=>a[((n%a.length)+a.length)%a.length];
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
const saved=readLocal('rosa-favorites-v2',[]);
const savedInk=readLocal('rosa-ink','color');
const PERMANENT_SONGS=[
 {id:'qPzk7OIWs0M',url:'https://www.youtube.com/watch?v=qPzk7OIWs0M',title:'EL ABECEDARIO EN DEMBOW',category:'LETRAS'},
 {id:'0aoiZjpNzXI',url:'https://www.youtube.com/watch?v=0aoiZjpNzXI',title:'OTOÑO',category:'OTOÑO'},
 {id:'-1ihy3IH-Uo',url:'https://www.youtube.com/watch?v=-1ihy3IH-Uo',title:'RELAJACIONES',category:'CALMA'},
 {id:'GsqYJdLDZ_I',url:'https://www.youtube.com/watch?v=GsqYJdLDZ_I',title:'LETRA H',category:'LETRAS'},
 {id:'KWlOmow19uI',url:'https://youtu.be/KWlOmow19uI',title:'LETRA F',category:'LETRAS'},
 {id:'cKbulR2lDXs',url:'https://youtu.be/cKbulR2lDXs',title:'LETRA K',category:'LETRAS'},
 {id:'reD7lrfDwNk',url:'https://youtu.be/reD7lrfDwNk',title:'BRAQUIOSAURIO',category:'DINOSAURIOS'}
];
window.ROSA_PERMANENT_SONGS=PERMANENT_SONGS;
const DEFAULT_SONG_LINKS=PERMANENT_SONGS.map(song=>song.url);
const savedSongLinks=readLocal('rosa-song-links-v1',[]);
const initialSongLinks=[...DEFAULT_SONG_LINKS,...(Array.isArray(savedSongLinks)?savedSongLinks:[])].filter(link=>typeof link==='string'&&youtubeId(link)).filter((link,index,links)=>links.findIndex(other=>youtubeId(other)===youtubeId(link))===index).slice(0,30);
const state={favorites:new Set(Array.isArray(saved)?saved.filter(id=>R.some(r=>r.id===id)):[]),ink:['color','bn','coloring'].includes(savedInk)?savedInk:'color',filter:{area:'',type:'',project:'',q:''},today:[],questionCategory:'Emociones',questionIndex:0,challengeIndex:0,assemblyTab:'preguntas',assemblyGroup:'rosa',assemblyDuties:{saludos:'',luces:'',material:'',jabon:''},veroAssemblyDuties:{saludos:'',luces:'',material:'',jabon:''},songLinks:initialSongLinks,wordBag:[],lastWord:-1,dinoTab:'ruta',kusamaTab:'conocer',materials:{},dialogId:null,projection:null,story:null};
const AREAS=['Asamblea','Matemáticas','Lenguaje','Lógica','Grafomotricidad','Motricidad fina','Arte','Psicomotricidad','Proyecto','Juegos'];
const ICONS={'Asamblea':'☀','Matemáticas':'1','Lenguaje':'A','Lógica':'◈','Grafomotricidad':'〰','Motricidad fina':'✂','Arte':'◒','Psicomotricidad':'↟','Proyecto':'🦕','Juegos':'⚄'};
const LINKS=[['inicio','⌂','Inicio'],['matematicas','1','Matemáticas'],['lenguaje','A','Lenguaje'],['logica','◈','Lógica'],['motricidad','✂','Motricidad fina'],['arte','◒','Arte'],['movimiento','↟','Psicomotricidad'],['juegos','⚄','Juegos'],['imprimibles','▤','Imprimibles / Fichas'],['propuestas','✋','Propuestas'],['pdi','▣','Pizarra digital'],['asamblea-vero','☀','Asamblea Vero'],['canciones','♪','Canciones'],['cuentos','▰','Biblioteca Rosa'],['dinosaurios','🦕','Dinosaurios'],['kusama','●','Yayoi Kusama'],['curso','✦','Durante el curso'],['favoritos','♡','Mis favoritos'],['hoy','✧','¿Qué hago hoy?']];
const VERO_STUDENTS=['Leo','Daniela','Noel','Lozano','Martín','Martina Guisado','Valentina','Jimena Jiménez','Jimena López','Enzo','Lucía','Martina Rojas','Saúl','Vega Sánchez','Aarón','Vega Vela','Salvador','Yifan'];
const assemblyStudents=()=>state.assemblyGroup==='vero'?VERO_STUDENTS:D.students;
const studentLabel=name=>String(name).split('::')[0];
const assemblyDutyState=()=>state.assemblyGroup==='vero'?state.veroAssemblyDuties:state.assemblyDuties;
const AREA_ROUTES={matematicas:'Matemáticas',lenguaje:'Lenguaje',logica:'Lógica',motricidad:'Motricidad fina',arte:'Arte',movimiento:'Psicomotricidad',juegos:'Juegos'};
const HIDDEN_MATH_PROPOSALS=new Set(['merienda-contar','tienda','torres','repartir']);
const HIDDEN_LANGUAGE_RESOURCES=new Set(['carteleria-abecedario','bandeja-nombre','nombre-largo','sonidos-aula','cuento-tela']);
const PDI_HIDDEN_GAMES=new Set([
 'calendario','tiempo','emociones','fechas-especiales','sorpresa',
 'series-ilustradas','tamanos','ordenar-piezas',
 'vocales-ilustradas','vocabulario','silabas','posiciones','movimiento-guiado',
 'letras','cuento','parejas','colores','dino-ficha'
]);
const GAMES=[
 ['cubos-canasta','CUENTA Y ENCESTA','🏀','CUENTA LOS CUBOS DEL 1 AL 15 Y LANZA A CANASTA EL BALÓN CON LA CANTIDAD CORRECTA.','Matemáticas'],
 ['talla-calabaza','TALLA TU CALABAZA','🎃','DIBUJA CORTES SOBRE UNA CALABAZA REAL Y ENCIENDE SU LUZ INTERIOR.','Arte'],
 ['dino-world','DOCUMENTAL · LAS TRES ETAPAS','<img class="game-symbol-art" src="assets/dino-explorer/real/triceratops.webp" alt="">','UN VIAJE ILUSTRADO POR EL TRIÁSICO, EL JURÁSICO Y EL CRETÁCICO.','Proyecto'],
 ['que-pasaria','¿QUÉ PASARÍA SI…?','💭','PREGUNTAS DISPARATADAS PARA IMAGINAR, CONVERSAR Y ESCUCHAR IDEAS DIFERENTES.','Lenguaje'],
 ['contar','Cuenta conmigo','123','Cuenta dibujos del vocabulario elegido y elige la cantidad.'],['series','Continúa la serie','● ■ ●','Completa patrones con formas; elige el nivel.'],['series-ilustradas','Series ilustradas','🖼️','Cuatro escenas grandes para observar el patrón y elegir qué viene después.','Matemáticas'],['falta','¿Qué falta?','?','Mira dibujos, tapa uno y recuérdalo.'],['intruso','Encuentra el diferente','◈','Observa las formas y elige la que cambia.'],['clasificar','¿Qué comía?','🌿','Lleva cada dinosaurio a su grupo de alimentación.'],['letras','Busca la misma letra','Aa','Compara una letra modelo con tres opciones.'],['vocales-ilustradas','Vocales ilustradas','🖼️','Cuatro escenas grandes para reconocer A, E e I.','Lenguaje'],['emociones','Así me siento','🙂','Elige una emoción, un gesto o pasar turno.'],['calendario','Nuestro calendario','📅','Sitúa el día, el mes y el año de la asamblea.'],['tiempo','Miramos el cielo','🌤️','Elige el tiempo que observamos hoy.'],['dino','Dinosaurio del día','🦕','Doce dinosaurios de las tres etapas para descubrir uno a uno.'],['verdadero','¿Sí o no?','✓ ?','Doce afirmaciones con explicación al responder.'],['adivinanza','Escucha las pistas','💬','Adivinanzas con respuesta que se puede descubrir.'],['memory','Memory cooperativo','▦','Encuentra parejas con el vocabulario elegido.'],['vocabulario','Palabras del proyecto','🔎','Tarjetas grandes para conversar y señalar.'],['nombre-escribe','Escribe tu nombre','A B C','Mira tu nombre, tápalo y busca sus letras en orden.'],
 ...window.ROSA_PDI.games,...window.ROSA_PLAY.gameCatalog,...(window.ROSA_CLASSROOM?.games||[])
].filter(game=>!PDI_HIDDEN_GAMES.has(game[0]));
LINKS.splice(10,0,['taller','✂','Crea tus fichas']);
const patternState={pattern:'AB',theme:'Dinosaurios',task:'continuar',count:6,ink:savedInk};
let patternWorkshopOpen=false;
const PATTERN_TYPES=['AB','AAB','ABB','ABC','AABB'];
const PATTERN_THEMES={'Dinosaurios':['dino:trex','dino:triceratops','dino:stegosaurus'],'Animales':['🐱','🦆','🐰'],'Espacio':['⭐','🌙','☀️'],'Hojas':['🌿','🍂','🍃'],'Emociones':['🙂','😢','😮'],'Juguetes':['⚽','🚗','🧸'],'Formas':['shape:0','shape:1','shape:2'],'Colores':['color:0','color:1','color:2']};
function tokenMarkup(token,ink='color'){if(token&&typeof token==='object'){let src=token.src;if(ink==='coloring')src=src.replace(/(\.[a-z0-9]+)$/i,'-outline$1');return '<img src="'+E(src)+'" width="85" height="85" alt="'+E(token.label)+'">';}if(token.startsWith('shape:'))return shape(Number(token.slice(6)));if(token.startsWith('color:'))return '<span class="shape circle '+['','blue','yellow'][Number(token.slice(6))]+'" role="img" aria-label="'+['rosa','azul','amarillo'][Number(token.slice(6))]+'"></span>';let src=token.startsWith('dino:')?'assets/dinos-pdi/'+token.slice(5)+'.webp':'assets/symbols/'+[...token].map(c=>c.codePointAt(0).toString(16)).join('-')+'.png';if(ink==='coloring')src=src.replace(/(\.[a-z0-9]+)$/i,'-outline$1');return '<img src="'+src+'" width="85" height="85" alt="'+E(token.startsWith('dino:')?token.slice(5):token)+'">';}
function patternForRow(variant=0){return patternState.pattern==='MIX'?PATTERN_TYPES[variant%PATTERN_TYPES.length]:patternState.pattern;}
const TASK_MIXES={
  MIX_C_CU:['continuar','copiar'],
  MIX_C_QF:['continuar','falta'],
  MIX_CU_QF:['copiar','falta'],
  MIX_ALL:['continuar','copiar','falta']
};
function taskForRow(variant=0){
  const tasks=TASK_MIXES[patternState.task];
  return tasks?tasks[variant%tasks.length]:patternState.task;
}
function isTaskMix(task=patternState.task){return Boolean(TASK_MIXES[task]);}
function patternRowItems(task=patternState.task,variant=0,printable=false){
  const p=patternForRow(variant),items=patternState.items||PATTERN_THEMES[patternState.theme];
  const len=printable?(patternState.count===4?6:8):Math.max(p.length*3,8);
  const gapSets=len===6?[[1,4],[2,5],[1,3],[2,4]]:[[2,6],[1,5],[3,7],[2,6]];
  const gaps=printable?gapSets[variant%4]:[2,5];
  const shown=Math.min(len-2,Math.max(p.length*2,printable?4:p.length*2));
  const tasks=TASK_MIXES[task];
  const rowTask=tasks?tasks[variant%tasks.length]:task;
  return Array.from({length:len},(_,i)=>({
    empty:rowTask==='copiar'?i>=p.length:rowTask==='falta'?gaps.includes(i):i>=shown,
    token:items[(p[i%p.length].charCodeAt(0)-65+variant+(patternState.seed||0))%items.length]
  }));
}
function patternRowMarkup(task=patternState.task,variant=0,printable=false){
  return '<div class="'+(printable?'pattern-print-row':'workshop-strip')+'">'+patternRowItems(task,variant,printable).map(item=>
    '<div class="workshop-cell">'+(item.empty?'<span class="pattern-empty" aria-label="Espacio para completar"></span>':tokenMarkup(item.token,patternState.ink))+'</div>'
  ).join('')+'</div>';
}
function patternSheetStyle(){
  // Medidas A4 compartidas por los huecos y las piezas; el formato de 8 también reserva altura para la consigna.
  return '--pattern-count:'+patternState.count+';--pattern-items:'+(patternState.count===4?6:8)+';--pattern-cell:'+({4:28.5833,6:21.425,8:20.9}[patternState.count]);
}
function patternPiecesMarkup(){
  const items=patternState.count===4?6:8;
  const pieces=Array.from({length:patternState.count},(_,i)=>patternRowItems(patternState.task,i,true).filter(x=>x.empty).map(x=>x.token)).flat();
  const rows=Array.from({length:patternState.count},(_,i)=>'<section class="pattern-exercise"><h2 aria-hidden="true">&nbsp;</h2><div class="pattern-print-row">'+pieces.slice(i*items,(i+1)*items).map(token=>'<div class="workshop-cell pattern-cut-piece">'+tokenMarkup(token,patternState.ink)+'</div>').join('')+'</div></section>').join('');
  return '<section class="pattern-sheet pattern-pieces pattern-'+patternState.ink+' pattern-count-'+patternState.count+'" style="'+patternSheetStyle()+'"><header><strong>La Clase Rosa · Piezas para nuestras series</strong><span>'+E(patternState.theme)+' · '+patternState.count+' series · Recorta por las líneas discontinuas. Imprime al 100 %, sin ajustar.</span></header>'+patternNameField()+'<div class="pattern-series-list">'+rows+'</div>'+patternDateField()+'</section>';
}

// Las tarjetas rápidas usan el mismo generador y las mismas medidas que Matemáticas.
window.ROSA_PATTERN_PRINT={sheets(settings,onlyPage=null){
  const previous={...patternState};
  try{
    Object.assign(patternState,{count:[4,6,8].includes(Number(settings.count))?Number(settings.count):6,pattern:PATTERN_TYPES.includes(settings.pattern)?settings.pattern:'AB',theme:settings.theme,task:'continuar',ink:settings.ink||'color',items:window.ROSA_PLAY.themes[settings.theme]||window.ROSA_PLAY.themes.Dinosaurios,seed:settings.seed||0});
    return onlyPage===0?patternSheetMarkup():onlyPage===1?patternPiecesMarkup():patternSheetMarkup()+patternPiecesMarkup();
  }finally{for(const key of Object.keys(patternState))delete patternState[key];Object.assign(patternState,previous);}
}};
function patternMarkup(){return patternRowMarkup();}
function patternNameField(){
  return '<div class="pattern-student-name"><strong>NOMBRE</strong><img src="assets/brand/mano-inicio-nombre.png" alt="Empieza aquí" width="96" height="96"><span aria-hidden="true"></span></div>';
}
function patternDateField(){
  return '<div class="pattern-date-field pattern-date-full"><strong>FECHA</strong><span aria-hidden="true"></span></div>';
}
function patternTaskLabel(task){
  return {
    continuar:'C · Continuar',
    copiar:'CU · Copiar la unidad',
    falta:'QF · Qué falta',
    MIX_C_CU:'C + CU',
    MIX_C_QF:'C + QF',
    MIX_CU_QF:'CU + QF',
    MIX_ALL:'C + CU + QF'
  }[task]||task;
}
function patternSheetMarkup(){
  const instruction={continuar:'Continúa la serie',copiar:'Copia la unidad',falta:'Encuentra lo que falta'};
    const rows=Array.from({length:patternState.count},(_,i)=>{
    const rowTask=taskForRow(i);
    return '<section class="pattern-exercise"><h2>Serie '+(i+1)+' · '+instruction[rowTask]+(patternState.pattern==='MIX'?' · '+patternForRow(i):'')+'</h2>'+patternRowMarkup(patternState.task,i,true)+'</section>';
  }).join('');
  const patternInfo=patternState.pattern==='MIX'?'MIX · AB · AAB · ABB · ABC · AABB':'Patrón '+patternState.pattern;
  const ink={color:'Color',bn:'Blanco y negro',coloring:'Solo contorno'}[patternState.ink]||'Color';
  return '<section class="pattern-sheet pattern-'+patternState.ink+' pattern-count-'+patternState.count+'" style="'+patternSheetStyle()+'">'+
    '<header><strong>La Clase Rosa · '+E(patternState.theme)+'</strong><span>'+E(patternInfo+' · '+patternTaskLabel(patternState.task)+' · '+ink)+'</span></header>'+
    patternNameField()+
    '<div class="pattern-series-list">'+rows+'</div>'+
    patternDateField()+
    '</section>';
}

function patternWorkshop(){
  const mixedPattern=patternState.pattern==='MIX',mixedTask=isTaskMix(patternState.task);
  const taskOptions=[
    ['continuar','C · Continuar'],
    ['copiar','CU · Copiar la unidad'],
    ['falta','QF · Qué falta'],
    ['MIX_C_CU','C + CU'],
    ['MIX_C_QF','C + QF'],
    ['MIX_CU_QF','CU + QF'],
    ['MIX_ALL','C + CU + QF']
  ];
  return '<details class="panel no-print pattern-workshop"'+(patternWorkshopOpen?' open':'')+' style="margin-bottom:22px"><summary class="pattern-workshop-summary"><span><strong>Taller de series</strong><small>Genera 4, 6 u 8 series grandes en un A4</small></span></summary><div class="pattern-workshop-body"><div class="workshop-controls">'+
  '<label class="field">Patrón<select data-workshop="pattern">'+[...PATTERN_TYPES,'MIX'].map(p=>'<option value="'+p+'"'+(p===patternState.pattern?' selected':'')+'>'+(p==='MIX'?'MIX · AB, AAB, ABB, ABC y AABB':p)+'</option>').join('')+'</select></label>'+
  '<label class="field">Tema<select data-workshop="theme">'+Object.keys(PATTERN_THEMES).map(p=>'<option'+(p===patternState.theme?' selected':'')+'>'+p+'</option>').join('')+'</select></label>'+
  '<label class="field">Propuesta<select data-workshop="task">'+taskOptions.map(a=>'<option value="'+a[0]+'"'+(patternState.task===a[0]?' selected':'')+'>'+a[1]+'</option>').join('')+'</select></label>'+
  '<label class="field">Series por folio<select data-workshop="count">'+[4,6,8].map(n=>'<option value="'+n+'"'+(n===patternState.count?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
  '<label class="field">Versión<select data-workshop="ink">'+[['color','Color'],['bn','Blanco y negro'],['coloring','Solo contorno']].map(option=>'<option value="'+option[0]+'"'+(option[0]===patternState.ink?' selected':'')+'>'+option[1]+'</option>').join('')+'</select></label>'+
  btn('Preparar impresión','pattern-print','','pattern-print-button')+
  '</div><div id="pattern-example" class="pattern-a4-preview" aria-label="Vista previa A4 de la ficha">'+patternSheetMarkup()+patternPiecesMarkup()+'</div>'+
  '<p class="hint" id="mix-help">Siglas: C = continuar, CU = copiar la unidad, QF = qué falta. '+
    (mixedPattern?'El MIX de patrón alterna AB, AAB, ABB, ABC y AABB. ':'')+
    (mixedTask?'La combinación elegida en Propuesta se reparte entre las filas. ':'')+
    'Puedes combinar cualquier MIX de propuesta con el MIX de patrones.</p></div></details>';
}
function patternPrintHTML(){return '<!doctype html><html lang="es"><head><base href="'+E(new URL('.',location.href).href)+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Series · La Clase Rosa</title><link rel="stylesheet" href="styles.css?rev=11"><link rel="stylesheet" href="refinements.css?rev=28"><style>@page{size:A4 portrait;margin:8mm}</style></head><body class="pattern-print-document"><div class="pattern-print-tools"><button onclick="window.print()">Imprimir / Guardar PDF</button><button class="secondary" onclick="if(window.opener&&!window.opener.closed){window.opener.focus();window.close()}else{history.back()}">← Volver a la app</button></div>'+patternSheetMarkup()+patternPiecesMarkup()+'</body></html>';}
function printPattern(){window.ROSA_FICHAS.openHTML(patternPrintHTML());}
document.addEventListener('toggle',event=>{if(event.target.matches?.('.pattern-workshop'))patternWorkshopOpen=event.target.open;},true);
document.addEventListener('change',event=>{const key=event.target.dataset.workshop;if(key){patternWorkshopOpen=true;if(key==='count'){const count=Number(event.target.value);patternState.count=[4,6,8].includes(count)?count:6;}else patternState[key]=event.target.value;if(key==='ink')try{localStorage.setItem('rosa-ink',JSON.stringify(patternState.ink));}catch{}render();}});
function persistFavorites(){try{localStorage.setItem('rosa-favorites-v2',JSON.stringify([...state.favorites]));}catch{toast('Guardado durante esta visita. El navegador no permite conservarlo al cerrar.');}}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),3200);}
function route(){const view=location.hash.slice(1).split('?')[0]||'inicio';return ['semana','asamblea'].includes(view)?'inicio':view;}
function nav(){
 const current=route(),pdiViews=['pdi','pdi-proyectos','pdi-dias','pdi-juegos','pdi-que-pasaria','pdi-cumpleanos','canciones'];
 const entries=[
  ['inicio','inicio','Inicio'],
  ['imprimibles','fichas','Fichas'],
  ['pdi','pdi','PDI'],
  ['navidad','christmas/estrella.svg','Navidad'],
  ['pdi-invierno','christmas/copo.svg','Invierno'],
  ['dinosaurios','patitos-acuarela/dinosaurio-proyecto.webp','Proyecto'],
  ['cuentos','vocab-child/open-book.webp','Biblioteca Rosa'],
  ['asamblea-vero','vero','Asamblea Vero'],
  ['https://familias.laclaserosa.es/panel','diario','Acceder al diario']
 ];
 $('#navigation').innerHTML=entries.map(([id,icon,label])=>{
  const external=id.startsWith('https://');
  const active=!external&&(current===id||(id==='imprimibles'&&['taller','fichas-series'].includes(current))||(id==='pdi'&&pdiViews.includes(current))||(id==='dinosaurios'&&current==='kusama'));
  return '<a class="nav-link '+(active?'active':'')+'" href="'+(external?id:'#'+id)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+(active?' aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true"><img src="assets/'+(icon.includes('/')?icon:'patitos-acuarela/'+icon+'.webp')+'" alt="" width="80" height="80"></span>'+E(label)+'</a>';
 }).join('');
 $('#top-navigation').innerHTML='';
 const today=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
 $('#top-date').textContent=today;
 $('#fav-count').textContent=state.favorites.size+A.ui.book.favorites.length;
}
function head(title,desc='',action='',eyebrow='MI BANCO DE AULA'){return '<div class="page-head"><div><span class="eyebrow">'+E(eyebrow)+'</span><h1>'+E(title)+'</h1>'+(desc?'<p>'+E(desc)+'</p>':'')+'</div><div class="head-actions">'+action+'</div></div>';}
const btn=(label,action,value='',cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-value="'+E(value)+'"'+({'close-resource':'Cerrar material','question':'Proyectar pregunta'}[action]?' aria-label="'+({'close-resource':'Cerrar material','question':'Proyectar pregunta'}[action])+'"':'')+'>'+label+'</button>';
function favButton(r){const yes=state.favorites.has(r.id);return '<button type="button" class="favorite '+(yes?'saved':'')+'" data-action="favorite" data-value="'+r.id+'" aria-pressed="'+yes+'" aria-label="'+(yes?'Quitar de':'Guardar en')+' favoritos: '+E(r.title)+'">'+(yes?'♥':'♡')+'</button>';}
function resourceArt(r){if(r.printable||r.classroomFormerPrintable)return '<img loading="lazy" src="previews/'+r.id+'.webp" width="420" height="595" alt="Miniatura de '+E(r.title)+'">';if(r.project==='Dinosaurios')return '<img class="activity-art" loading="lazy" src="assets/dinos-pdi/'+D.dinosaurs[R.indexOf(r)%9].id+'.webp" width="544" height="544" alt="">';if(r.project==='Yayoi Kusama')return '<img class="activity-art kusama-activity-art" loading="lazy" src="assets/kusama/'+r.id+'.webp" width="512" height="512" alt="Ejemplo preparado de '+E(r.title)+'">';return '<span class="large-symbol" aria-hidden="true">'+ICONS[r.area]+'</span>';}
function printableActions(r,cls='small'){return btn('Imprimir','printable-print',r.id,cls)+btn('Compartir','printable-share',r.id,'secondary '+cls);}
function actions(r){return r.printable?btn('Abrir e imprimir','open',r.id,'small'):btn('Ver actividad','open',r.id,'small');}
function cardMaterials(r){if(r.printable)return '';const shown=r.materials.slice(0,3),more=r.materials.length-shown.length;return '<div class="card-materials"><strong>Materiales</strong><span>'+shown.map(E).join(' · ')+(more>0?' · +'+more:'')+'</span></div>';}
function printableStatus(r){if(r.printable)return '';const count=relatedPrintables(r).length;return '<div class="printable-status '+(count?'has-printable':'no-printable')+'">'+(count?'Incluye '+count+' imprimible'+(count===1?'':'s')+' de apoyo':'No necesita material imprimible')+'</div>';}
function card(r){return '<article class="resource-card '+(r.printable?'printable-card':'')+'">'+favButton(r)+'<a href="#recurso?'+r.id+'" class="resource-preview" data-action="open" data-value="'+r.id+'">'+resourceArt(r)+'</a><div class="resource-body"><div class="resource-meta"><span class="tag">'+E(r.area)+'</span><span>'+r.duration+' min · '+(r.collection==='ficha'?'Ficha':r.printable?'Propuesta · material imprimible':'Propuesta')+'</span></div><h3><a href="#recurso?'+r.id+'" data-action="open" data-value="'+r.id+'">'+E(r.title)+'</a></h3><p>'+E(r.objective)+'</p>'+(r.sourceNote?'<p class="source-note">'+E(r.sourceNote)+'</p>':'')+cardMaterials(r)+printableStatus(r)+'<div class="resource-actions">'+actions(r)+'</div></div></article>';}
const cards=rs=>'<div class="resource-grid">'+rs.filter(r=>!GENERATABLE_PRINTABLE_IDS.has(r.id)).map(card).join('')+'</div>';
function todayNew(){const pools=[R.filter(r=>r.area==='Asamblea'&&!['preguntas','retos','canciones','calendario'].includes(r.id)),R.filter(r=>r.area==='Matemáticas'),R.filter(r=>r.area==='Lenguaje'),R.filter(r=>r.area==='Motricidad fina'),R.filter(r=>r.area==='Juegos'),R.filter(r=>r.project==='Dinosaurios'&&!r.printable)];const used=new Set();state.today=pools.map(p=>{const selected=shuffle(p.filter(r=>!used.has(r.id)&&!GENERATABLE_PRINTABLE_IDS.has(r.id)))[0];used.add(selected.id);return selected.id;});}
function todayCompact(){const labels=['Asamblea','Matemáticas','Lenguaje','Manos en acción','Juego','Dinosaurios'];return state.today.map((id,i)=>{const r=getResource(id);return '<a class="today-item" href="#recurso?'+id+'" data-action="open" data-value="'+id+'"><span class="step-number">'+(i+1)+'</span><span><strong>'+E(r.title)+'</strong><small>'+labels[i]+' · '+r.duration+' min</small></span></a>';}).join('');}
function upcomingYearMoments(limit=3){
 const dates={septiembre:[8,23],octubre:[9,31],noviembre:[10,16],diciembre:[11,15],enero:[0,30],febrero:[1,15],'febrero-andalucia':[1,28],marzo:[2,20],abril:[3,23],junio:[5,20]},today=new Date();
 today.setHours(0,0,0,0);
 const schoolYear=today.getMonth()>=7?today.getFullYear():today.getFullYear()-1;
 const entries=YEAR_MOMENTS.map(moment=>{const [month,day]=dates[moment[0]],year=month>=8?schoolYear:schoolYear+1;return {moment,date:new Date(year,month,day)};});
 let upcoming=entries.filter(item=>item.date>=today);
 if(upcoming.length<limit)upcoming=upcoming.concat(entries.map(item=>({moment:item.moment,date:new Date(item.date.getFullYear()+1,item.date.getMonth(),item.date.getDate())})));
 return upcoming.sort((a,b)=>a.date-b.date).slice(0,limit);
}
function home(){
 const date=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
 const assembly=[
  ['encargado','encargados','Encargados'],
  ['asistencia','asistencia','¿Quién ha venido?'],
  ['dia-semana','dia-limpio','¿Qué día es hoy?'],
  ['calendario','calendario','Calendario'],
  ['estacion','estacion','Estación y tiempo'],
  ['emociones','emociones','Emociones'],
  ['numero','numero','Número y letra']
 ];
 return '<div class="patitos-home">'+ '<a class="xmas-home-link" href="#navidad"><span>✦ ESPECIAL NAVIDAD</span><strong>UN VIAJE LLENO DE MAGIA</strong><span>DESCUBRIR →</span></a>'+
  '<section class="patitos-stage" aria-label="Bienvenida a la asamblea">'+
    '<div class="patitos-stage-content">'+
      '<p class="patitos-date">'+E(date.charAt(0).toUpperCase()+date.slice(1))+'</p>'+
      '<h1><span>BUENOS DÍAS</span><span>MIS PATITOS</span></h1>'+
      '<button type="button" class="button patitos-start" data-action="routine" data-value="encargado">Iniciar asamblea</button>'+
    '</div>'+
  '</section>'+
  '<section class="patitos-steps" aria-label="Rutinas de la asamblea">'+
    assembly.map(([action,icon,label])=>'<button type="button" class="patitos-step" data-action="routine" data-value="'+action+'"><span class="patitos-step-illustration"><img src="assets/patitos-acuarela/'+icon+'.webp" width="240" height="180" loading="lazy" decoding="async" alt=""></span><strong>'+E(label)+'</strong></button>').join('')+
  '</section>'+
 '</div>';
}
function filterControl(label,id,options,value){return '<div class="field"><label for="'+id+'">'+label+'</label><select id="'+id+'" data-filter="'+id.replace('filter-','')+'">'+options.map(o=>'<option value="'+E(o[0])+'"'+(o[0]===value?' selected':'')+'>'+E(o[1])+'</option>').join('')+'</select></div>';}
function resourceTypes(r){return [r.printable?'Imprimible':'Actividad',r.area==='Juegos'?'Juego':'',r.area==='Asamblea'?'Asamblea':'',r.type||''].filter(Boolean);}
// Imprimibles que ya no hace falta duplicar en la página porque el Taller de series los genera a medida.
const GENERATABLE_PRINTABLE_IDS=new Set([
  'series-ab',
  'series-aab',
  'series-abb',
  'series-abc',
  'series-aabb',
  'crea-series'
]);
const isVisiblePrintable=r=>window.ROSA_CLASSROOM.isSheet(r)&&!GENERATABLE_PRINTABLE_IDS.has(r.id);

function matches(r,which){const f=state.filter;return !GENERATABLE_PRINTABLE_IDS.has(r.id)&&!(f.area==='Matemáticas'&&HIDDEN_MATH_PROPOSALS.has(r.id))&&!(f.area==='Lenguaje'&&HIDDEN_LANGUAGE_RESOURCES.has(r.id))&&(!f.area||r.area===f.area||(f.area==='Motricidad fina'&&r.area==='Grafomotricidad'))&&(!f.project||r.project===f.project)&&(!f.type||resourceTypes(r).includes(f.type))&&(!f.q||textMatchesQuery([r.title,r.objective,r.instructions,r.area,r.project,r.kind].join(' '),f.q))&&(which!=='imprimibles'||isVisiblePrintable(r))&&(which!=='propuestas'||window.ROSA_CLASSROOM.isProposal(r))&&(which!=='favoritos'||state.favorites.has(r.id));}
function bank(which){
 if(which==='imprimibles')return window.ROSA_FICHAS.page();
 const title=which==='imprimibles'?'Fichas imprimibles':which==='favoritos'?'Mis favoritos':which==='propuestas'?'Propuestas para el aula':state.filter.area||'Explora tu banco de aula';
 const scope=R.filter(r=>(which!=='imprimibles'||isVisiblePrintable(r))&&(which!=='propuestas'||window.ROSA_CLASSROOM.isProposal(r))&&(which!=='favoritos'||state.favorites.has(r.id)));
 const areaOptions=AREAS.filter(area=>scope.some(r=>r.area===area||(area==='Motricidad fina'&&r.area==='Grafomotricidad')));
 const projectOptions=['Dinosaurios','Yayoi Kusama','General'].filter(project=>scope.some(r=>r.project===project));
 const typeOptions=['Imprimible','Juego','Asamblea','Actividad','Experimento','PDI'].filter(type=>type==='PDI'?which!=='imprimibles':scope.some(r=>resourceTypes(r).includes(type)));
 const rs=R.filter(r=>matches(r,which));
 const gameAreas={contar:'Matemáticas',series:'Matemáticas','series-ilustradas':'Matemáticas','vocales-ilustradas':'Lenguaje',falta:'Lógica',intruso:'Lógica',clasificar:'Proyecto',letras:'Lenguaje',emociones:'Asamblea',calendario:'Asamblea',tiempo:'Asamblea',dino:'Proyecto','dino-world':'Proyecto',verdadero:'Proyecto',adivinanza:'Lenguaje',memory:'Juegos',vocabulario:'Lenguaje','nombre-escribe':'Lenguaje',...Object.fromEntries([...window.ROSA_PDI.games,...window.ROSA_PLAY.gameCatalog].map(g=>[g[0],g[4]]))};
 const dinoGames=['contar','falta','clasificar','dino','dino-world','dino-ficha','verdadero','memory','vocabulario','adivinanza','puzzle','ordenar-piezas','sombras','completa-dino'];
 const games=which==='imprimibles'?[]:GAMES.filter(g=>(which!=='favoritos'||A.ui.book.favorites.includes(g[0]))&&(!state.filter.area||gameAreas[g[0]]===state.filter.area)&&(!state.filter.project||(state.filter.project==='Dinosaurios'?dinoGames.includes(g[0]):state.filter.project==='General'?!dinoGames.includes(g[0]):false))&&(!state.filter.q||textMatchesQuery(g.join(' '),state.filter.q)));
 const mixedSearch=Boolean(state.filter.q&&!state.filter.type);
 const resultCount=state.filter.type==='PDI'?games.length:mixedSearch?rs.length+games.length:rs.length;
 let results='';
 if(which==='favoritos'&&state.filter.type!=='PDI'&&games.length){results+='<div class="heading-row"><h2>Mis juegos de PDI</h2></div>'+gameTiles(games)+'<div class="heading-row"><h2>Mis materiales</h2></div>';}
 if(state.filter.type==='PDI'){
   results+=games.length?gameTiles(games):'<div class="empty"><h2>No hay recursos con estos filtros</h2><p>Prueba otra palabra o limpia los filtros para ver más propuestas.</p><a class="button" href="#banco">Explorar recursos</a></div>';
 }else{
   if(mixedSearch&&games.length)results+='<section class="resource-group search-pdi-results"><div class="heading-row"><h2>Juegos de PDI</h2><span class="tag">'+games.length+' encontrados</span></div>'+gameTiles(games)+'</section>';
   if(rs.length)results+=which==='imprimibles'?window.ROSA_CLASSROOM.printGroups(rs):which==='propuestas'?cards(rs):window.ROSA_SCENES.resourceGroups(rs);
   else if(!(mixedSearch&&games.length))results+=which==='favoritos'&&games.length?'<p class="hint">Los materiales que guardes aparecerán aquí.</p>':'<div class="empty"><h2>'+((which==='favoritos'&&!state.favorites.size)?'Guarda lo que quieras volver a usar':'No hay recursos con estos filtros')+'</h2><p>'+((which==='favoritos'&&!state.favorites.size)?'Toca el corazón de cualquier recurso. Lo encontrarás aquí en este navegador.':'Prueba otra palabra o limpia los filtros para ver más propuestas.')+'</p><a class="button" href="#banco">Explorar recursos</a></div>';
 }
 return head(title,which==='favoritos'?'Tu selección se guarda en este navegador.':which==='imprimibles'?'Aquí quedan las fichas que no puedes generar a medida. Las series se crean desde Matemáticas → Taller de series.':'Materiales y propuestas breves, con preparación y variantes.')+
 '<div class="filters filters-useful">'+filterControl('Área','filter-area',[['','Todas las áreas'],...areaOptions.map(x=>[x,x==='Lenguaje'?'Lectoescritura / Lenguaje':x])],state.filter.area)+filterControl('Proyecto','filter-project',[['','Todos los proyectos'],...projectOptions.map(x=>[x,x==='General'?'Banco general':x])],state.filter.project)+(typeOptions.length>1?filterControl('Tipo','filter-type',[['','Todos los tipos'],...typeOptions.map(x=>[x,x])],state.filter.type):'')+'</div>'+
 '<div class="result-line"><span role="status">'+resultCount+' recursos'+(state.filter.q?' para «'+E(state.filter.q)+'»':'')+'</span>'+btn('Limpiar filtros','clear-filters','','quiet small')+'</div>'+results+
 (which==='imprimibles'?'<p class="hint" style="margin-top:24px">Elige en cada material: color, blanco y negro o solo contorno para colorear.</p>':'');
}
const ROUTINES=[['encargado','⭐','Encargados'],['asistencia','🙋','Quién ha venido'],['calendario','📅','Día, fecha y mes'],['estacion','🍂','Estación'],['tiempo','🌤️','Tiempo'],['emociones','🙂','Emociones'],['numero','123','Número protagonista'],['galaxia','🌌','La galaxia de las palabras'],['letra','Aa','Letra protagonista'],['saludo','👋','Buenos días'],['vocabulario','💬','Palabra del día'],['reto','✧','Reto rápido'],['adivinanza','?','Adivinanza'],['cancion','♪','Canción'],['pregunta','💬','Conversamos']];
const YEAR_MOMENTS=[
 ['septiembre','🍂','Septiembre y otoño','Acogida, cambios del entorno y rutinas de grupo.',['Nuestro árbol cambia de color','Clasificamos hojas por forma y tamaño','El tiempo de cada mañana'],'tiempo|0'],
 ['octubre','🎃','Halloween sin sustos','Miedo, imaginación, sombras, calabazas y conteo.',['Calabaza de Kusama llena de puntos','Sombras divertidas con una linterna','Contamos ojos, patas y fantasmas'],'fechas-especiales|0'],
 ['diciembre','🎄','Navidad y fin de trimestre','Series, vocabulario, generosidad y recuerdos compartidos.',['Guirnaldas con patrón AB','Una tarjeta amable para otra clase','¿Qué hemos aprendido este trimestre?'],'fechas-especiales|1'],
 ['enero','🕊️','Día de la Paz','Convivencia, emociones, escucha, ayuda y reparación.',['Palabras que cuidan','El mural de los gestos amables','Buscamos soluciones a un conflicto'],'fechas-especiales|2'],
 ['febrero','🎭','Carnaval','Juego simbólico, creatividad, identidad y movimiento.',['Adivina el personaje por dos pistas','Desfile de movimientos','Clasificamos complementos y disfraces'],'fechas-especiales|4'],
 ['febrero-andalucia','💚','Día de Andalucía','Entorno cercano, cultura, música y símbolos sin memorización forzada.',['Serie verde y blanca','Mapa afectivo: lugares que conocemos','Ritmos, juegos y palabras de nuestra tierra'],'fechas-especiales|3'],
 ['marzo','🌷','Primavera y naturaleza','Observación, plantas, insectos, cambios y cuidado del patio.',['Diario visual de una planta','Caza de colores sin arrancar flores','Clasificamos pequeños animales y plantas'],'fechas-especiales|5'],
 ['abril','📚','Día del Libro','Escucha, narración oral, imágenes, personajes y cuidado de los libros.',['Portada misteriosa','Cuento colectivo de tres escenas','Recomendamos un libro con una palabra'],'fechas-especiales|6'],
 ['junio','☀️','Fin de curso','Memoria, autonomía, pertenencia y celebración de lo aprendido.',['Museo de descubrimientos','La maleta de nuestros recuerdos','Un aplauso para cada compañero y compañera'],'fechas-especiales|7']
];
const COURSE_PRINTABLES={septiembre:['curso-otono','curso-otono-hoja'],octubre:['curso-halloween','curso-halloween-calabaza','curso-halloween-busca'],diciembre:['curso-navidad','curso-navidad-arbol','curso-navidad-bolas'],enero:['curso-paz','curso-paz-corazon'],febrero:['curso-carnaval','curso-carnaval-disfraz','carnaval-cuatro-actividades'],'febrero-andalucia':['curso-andalucia','curso-andalucia-28f'],marzo:['curso-primavera','curso-primavera-mariposa','primavera-actividades'],abril:['curso-libro','curso-libro-marcapaginas'],junio:['curso-fin','curso-fin-retrato']};
function assemblyDuties(){const roles=[['luces','💡','Luces'],['saludos','👋','Saludos'],['material','🧺','Material'],['jabon','🧼','Jabón']],students=assemblyStudents(),duties=assemblyDutyState();return '<section class="panel assembly-duties"><div class="assembly-duties-head"><div><span class="eyebrow">DENTRO DE LA ASAMBLEA</span><h2>Encargados de hoy</h2><p>Elige un nombre o sortéalo para cada responsabilidad.</p></div><span class="round-icon" aria-hidden="true">⭐</span></div><div class="duty-grid">'+roles.map(role=>'<section class="duty-card"><span aria-hidden="true">'+role[1]+'</span><h3>'+role[2]+'</h3><label><span class="sr-only">Encargado de '+role[2]+'</span><select data-assembly-duty-role="'+role[0]+'"><option value="">Elegir nombre</option>'+students.map(name=>'<option value="'+E(name)+'"'+(duties[role[0]]===name?' selected':'')+'>'+E(studentLabel(name))+'</option>').join('')+'</select></label>'+btn('Elegir al azar','assembly-duty-random',role[0],'secondary')+(duties[role[0]]?'<strong class="duty-result">'+E(studentLabel(duties[role[0]]))+'</strong>':'')+'</section>').join('')+'</div></section>';}
function youtubeId(link){try{const url=new URL(link);if(url.hostname==='youtu.be')return url.pathname.slice(1).split('/')[0];if(url.pathname.startsWith('/shorts/'))return url.pathname.split('/')[2];if(url.pathname.startsWith('/embed/'))return url.pathname.split('/')[2];return url.searchParams.get('v')||'';}catch{return '';}}
function assemblySongs(){return '<section class="panel song-links"><h2>Canciones de la clase</h2><p>Abre la colección para cantar o reproducir una canción aquí.</p><a class="button" href="#canciones">ELEGIR CANCIÓN</a></section>';}

function assembly(group='rosa'){state.assemblyGroup=group;if(group==='vero')return veroAssemblyHub();const q=D.questionGroups[state.questionCategory][state.questionIndex%10],ch=D.challenges[state.challengeIndex];return head('Nos encontramos en la asamblea','Escoge unas pocas rutinas. Alterna conversación, juego y movimiento.',btn('⭐ Abrir asamblea','routine','encargado'))+
 '<div class="assembly-panel"><section class="panel"><h2>Nuestras rutinas</h2><div class="routine-grid">'+ROUTINES.map(x=>btn('<span class="symbol" aria-hidden="true">'+x[1]+'</span>'+x[2],'routine',x[0],'routine-button')).join('')+'</div><p class="hint" style="margin-top:16px">No hace falta hacerlas todas cada día. La fecha y los nombres los acompaña la maestra.</p></section><div><section class="question-card"><span class="eyebrow">UNA PREGUNTA PARA HOY</span><p class="question">'+E(q)+'</p><div class="question-tools">'+btn('Proyectar','question',state.questionCategory+'|'+state.questionIndex)+btn('Otra pregunta','question-next','','secondary')+'</div></section><section class="panel" style="margin-top:20px"><span class="eyebrow">RETO · '+ch.duration+' MINUTOS</span><h3 style="margin-top:12px">'+E(ch.title)+'</h3><p>'+E(ch.text)+'</p><div class="question-tools">'+btn('Proyectar','challenge',state.challengeIndex,'small')+btn('Otro reto','challenge-next','','secondary small')+'</div></section></div></div>'+
 assemblyDuties()+'<div class="heading-row"><h2>Un banco para todo el curso</h2><a href="#recurso?preguntas" data-action="open" data-value="preguntas">Imprimir las 100 preguntas</a></div><div class="chips">'+btn('100 preguntas','assembly-tab','preguntas','chip '+(state.assemblyTab==='preguntas'?'active':''))+btn('50 retos','assembly-tab','retos','chip '+(state.assemblyTab==='retos'?'active':''))+btn('Canciones y adivinanzas','assembly-tab','otros','chip '+(state.assemblyTab==='otros'?'active':''))+'</div>'+
 (state.assemblyTab==='preguntas'?'<div class="chips">'+Object.keys(D.questionGroups).map(cat=>btn(E(cat),'question-category',cat,'chip '+(cat===state.questionCategory?'active':''))).join('')+'</div><div class="question-list">'+D.questionGroups[state.questionCategory].map((text,i)=>'<div class="question-row"><p>'+E(text)+'</p>'+btn('▣','question',state.questionCategory+'|'+i,'quiet')+'</div>').join('')+'</div>':state.assemblyTab==='retos'?'<div class="question-list">'+D.challenges.map((r,i)=>'<div class="question-row"><div><h3>'+E(r.title)+'</h3><p>'+E(r.text)+'</p><small>'+r.duration+' min</small></div>'+btn('▣','challenge',i,'quiet')+'</div>').join('')+'</div>':assemblySongs()+cards(['adivinanzas','emociones','rutinas'].map(getResource)));}
function veroAssemblyHub(){const steps=[['1','⭐','ENCARGADOS','encargado'],['2','🙋','¿QUIÉN HA VENIDO?','asistencia'],['3','🗓️','¿QUÉ DÍA ES HOY?','dia-semana'],['4','📅','CALENDARIO','calendario'],['5','🍂','ESTACIÓN Y TIEMPO','estacion'],['6','🙂','EMOCIONES','emociones'],['7','123','NÚMERO PROTAGONISTA','numero'],['8','🌌','LA GALAXIA DE LAS PALABRAS','galaxia'],['9','Aa','LETRA PROTAGONISTA','letra']];return '<section class="panel pdi-assembly-hub vero-assembly-hub"><div class="pdi-assembly-heading"><div><span class="eyebrow">EMPEZAMOS EL DÍA</span><h1>ASAMBLEA VERO</h1><p>LAS RUTINAS DE CADA MAÑANA, EN EL ORDEN QUE NECESITES.</p></div><div class="vero-assembly-actions"><a class="button secondary" href="#pdi">VER TODA LA PDI</a>'+btn('INICIAR ASAMBLEA','routine','encargado')+'</div></div><ol class="pdi-assembly-steps">'+steps.map(step=>'<li><button type="button" data-action="routine" data-value="'+step[3]+'"><b>'+step[0]+'</b><span aria-hidden="true">'+step[1]+'</span><strong>'+step[2]+'</strong></button></li>').join('')+'</ol></section>';}
function course(){return head('Durante el curso','Ideas breves para que las fechas especiales tengan intención educativa y no sean solo decoración.')+'<section class="panel year-intro"><div><span class="eyebrow">DE SEPTIEMBRE A JUNIO</span><h2>Un año lleno de momentos para aprender</h2><p>Cada bloque incluye propuestas para 4 años y varias opciones imprimibles.</p></div><span aria-hidden="true">✦</span></section><div class="year-grid">'+YEAR_MOMENTS.map(m=>{const printIds=COURSE_PRINTABLES[m[0]];return '<article class="year-card" id="momento-'+m[0]+'"><div class="year-card-head"><span aria-hidden="true">'+m[1]+'</span><div><small>'+m[0].replace('-andalucia','').toLocaleUpperCase('es-ES')+'</small><h2>'+m[2]+'</h2></div></div><p>'+m[3]+'</p><h3>Tres propuestas</h3><ul>'+m[4].map(a=>'<li>'+E(a)+'</li>').join('')+'</ul><div class="year-actions">'+(m[0]==='febrero-andalucia'?btn('Paseo ilustrado en PDI','andalucia-open','0')+btn('Series blanco y verde','theme-game','tema-series|Andalucía','secondary'):'')+'</div><details class="year-printables"><summary>'+printIds.length+' imprimibles <span>ver opciones</span></summary><div>'+printIds.map(id=>'<button type="button" data-action="open" data-value="'+id+'">'+E(getResource(id).title)+'</button>').join('')+'</div></details></article>';}).join('')+'</div><p class="note">Son propuestas abiertas: puedes moverlas, repetirlas o saltarlas según el calendario del centro, los intereses del grupo y las experiencias familiares.</p>';}
function nameBuilder(){return '<section class="name-builder"><div class="field"><label for="child-name">Un nombre para construir con letras</label><input id="child-name" type="text" maxlength="24" placeholder="Escribe el nombre" autocomplete="off"><small class="hint">No se guarda ni se envía.</small></div>'+btn('Proyectar nombre','name-project')+btn('Imprimir piezas','name-print','','secondary')+'</section>';}
const DINO_VIDEO_KEY='rosa-dino-videos-v1';
const savedDinoVideos=readLocal(DINO_VIDEO_KEY,[]);
const dinoVideos=Array.isArray(savedDinoVideos)?savedDinoVideos.filter(video=>video&&/^[A-Za-z0-9_-]{11}$/.test(video.id)&&typeof video.title==='string').slice(0,30):[];
function dinosaurVideos(){
 const added=dinoVideos.map(({id,title})=>'<li><button type="button" class="secondary" data-action="dino-video-play" data-value="'+id+'">▶ '+E(title)+'</button>'+
  '<button type="button" class="quiet small" data-action="dino-video-remove" data-value="'+id+'" aria-label="Quitar '+E(title)+'">Quitar</button></li>').join('');
 return '<section class="panel dino-videos"><h2>Vídeos del proyecto</h2><div class="dino-video-grid"></div>'+
  '<form class="dino-video-form" id="dino-video-form"><label>Título<input name="title" required maxlength="100" placeholder="Ej. Cómo vivían los dinosaurios"></label>'+
  '<label>Enlace de YouTube<input name="url" type="url" required placeholder="https://www.youtube.com/watch?v=…"></label><button type="submit">Añadir vídeo</button></form>'+
  '<ul class="dino-video-links" aria-label="Vídeos de YouTube">'+added+'</ul><div id="dino-video-player" hidden></div></section>';
}
function saveDinoVideos(){
 try{localStorage.setItem(DINO_VIDEO_KEY,JSON.stringify(dinoVideos));return true;}
 catch{toast('El navegador no ha podido guardar los cambios.');return false;}
}
function addDinoVideo(form){
 const fields=new FormData(form),title=String(fields.get('title')||'').trim();
 if(!title){toast('Escribe un título para el vídeo.');return;}
 let id='';
 try{
  const url=new URL(String(fields.get('url')||'').trim());
  if(['https:','http:'].includes(url.protocol)&&['youtu.be','youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)){
   id=youtubeId(url.href)||(/^\/live\//.test(url.pathname)?url.pathname.split('/')[2]:'');
  }
 }catch{}
 if(!/^[A-Za-z0-9_-]{11}$/.test(id)){toast('Pega un enlace válido de YouTube.');return;}
 if(dinoVideos.some(video=>video.id===id)){toast('Ese vídeo ya está en el proyecto.');return;}
 if(dinoVideos.length>=30){toast('Puedes guardar hasta 30 vídeos en este navegador.');return;}
 dinoVideos.push({id,title});
 if(!saveDinoVideos()){dinoVideos.pop();return;}
 render();
 $('#dino-video-form [name="title"]')?.focus();
 toast('Vídeo guardado en este navegador.');
}
function playDinoVideo(id){
 const video=dinoVideos.find(item=>item.id===id),player=$('#dino-video-player');
 if(!video||!player)return;
 player.innerHTML='<h3>'+E(video.title)+'</h3><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1" title="'+E(video.title)+'" '+
  'allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'+
  '<a href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">Abrir en YouTube</a>';
 player.hidden=false;
 player.scrollIntoView({block:'nearest'});
}
function dinosaurs(){
 const tabs=[['ruta','Ruta del trimestre'],['etapas','Las tres etapas'],['especies','12 dinosaurios'],['marinos','Reptiles marinos'],['voladores','Reptiles voladores'],['videos','Vídeos'],['cuentos','Cuentos']];
 const sections={videos:dinosaurVideos,ruta:window.ROSA_DINO_ROUTE.hub,etapas:window.ROSA_DINO.stages,cuentos:dinosaurStories};
 const section=Object.hasOwn(sections,state.dinoTab)?sections[state.dinoTab]():window.ROSA_DINO.catalog(state.dinoTab);
 return '<section class="panel dino-banner dino-project-heading"><div><span class="eyebrow">PROYECTO DEL PRIMER TRIMESTRE</span><h1>UN DINOSAURIO ES <em>UN LAGARTO TERRIBLE</em></h1></div>'+
  '<img src="assets/dino-explorer/real/triceratops.webp" width="544" height="544" alt=""></section><div class="chips dino-project-tabs">'+
  tabs.map(([id,label])=>'<button type="button" class="chip'+(state.dinoTab===id?' active':'')+'" data-action="dino-tab" data-value="'+id+'" aria-pressed="'+(state.dinoTab===id)+'">'+label+'</button>').join('')+'</div>'+section;
}
function kusama(){
 const project=R.filter(r=>r.project==='Yayoi Kusama'),activities=project.filter(r=>!window.ROSA_CLASSROOM.isSheet(r)),printables=project.filter(window.ROSA_CLASSROOM.isSheet);let section='';
 if(state.kusamaTab==='conocer')section='<section class="panel kusama-about"><figure><img src="assets/kusama/yayoi-kusama-portrait.webp?rev=4" width="1080" height="1080" alt="Ilustración de Yayoi Kusama con el pelo y la ropa rojos, rodeada de puntos rojos"><figcaption>Yayoi Kusama y su mundo de puntos.</figcaption></figure><div><span class="eyebrow">CONOCEMOS A LA ARTISTA</span><h2>Una artista que llenó el mundo de puntos</h2><p>Yayoi Kusama nació en Japón y empezó a dibujar cuando era pequeña. Convirtió los puntos, las redes, las flores, las calabazas y hasta habitaciones enteras en un lenguaje artístico propio.</p><p>Miraremos sus obras como pequeños exploradores: descubriremos qué se repite, qué colores aparecen, qué formas crecen y cómo cambia un espacio cuando todos colaboramos.</p><div class="kusama-clues"><span><b>●</b>Puntos y series</span><span><b>🎃</b>Calabazas y naturaleza</span><span><b>∞</b>Espejos y espacios</span></div><aside><strong>¿Por qué la trabajamos durante todo el curso?</strong><p>Porque permite observar, contar, comparar, hablar, moverse y crear en grupo. No buscamos copiar sus obras: aprendemos a mirar y después inventamos las nuestras.</p></aside><div class="kusama-files"><h3>Libro de Yayoi para el aula</h3><p>Los tres archivos que has aportado quedan disponibles desde aquí.</p><div class="kusama-book-actions"><a class="button" href="libros/Yayoi_Kusama_PDI.html" target="_blank" rel="noopener">ABRIR PDI</a><a class="button secondary" href="libros/Yayoi_Kusama_libro.pdf" target="_blank" rel="noopener">ABRIR LIBRO PDF</a><a class="button secondary" href="libros/Yayoi_Kusama_PDI(1).html" target="_blank" rel="noopener">ABRIR SEGUNDA PDI</a></div></div>'+btn('ABRIR EL CUENTO DENTRO DE LA WEB','story-open','yayoi-desde-aqui-hasta-el-infinito','secondary')+'</div></section><section class="panel kusama-video"><div><span class="eyebrow">PARA PROYECTAR EN LA PDI</span><h2>Conocemos a Yayoi Kusama</h2><p>Reproduce el vídeo a pantalla completa y haz pequeñas pausas para comentar los puntos, colores, formas y espacios que aparecen.</p></div><div class="video-frame"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/9z6geQASZiY?start=1&amp;rel=0" title="Vídeo para conocer a Yayoi Kusama" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div></section>';
 else if(state.kusamaTab==='ruta')section='<div class="project-steps kusama-stages">'+D.kusamaStages.map(s=>'<section class="project-step"><span class="eyebrow">'+E(s[0])+'</span><h3>'+E(s[1])+'</h3><p>'+E(s[2])+'</p><ol class="project-activity-list">'+s[3].map(id=>'<li><a href="#recurso?'+id+'" data-action="open" data-value="'+id+'">'+E(getResource(id).title)+'</a></li>').join('')+'</ol></section>').join('')+'</div><p class="note">La ruta es flexible: puedes repetir las propuestas que funcionen mejor, hacer una al mes o concentrar varias en una semana especial. Cada actividad indica sus materiales y si realmente necesita un imprimible.</p><div class="heading-row"><h2>Tres ejemplos preparados</h2><a href="#kusama" data-action="kusama-tab" data-value="todos">Ver las 18 actividades</a></div>'+cards(['kusama-conocemos','kusama-calabaza-grupo','kusama-habitacion'].map(getResource))+'<div class="heading-row"><h2>Imprimibles del proyecto</h2>'+btn('Ver los '+printables.length+' imprimibles','kusama-tab','imprimibles','quiet small')+'</div>'+cards(printables.slice(0,3));
 else if(state.kusamaTab==='imprimibles')section='<p class="note">Son materiales opcionales y concretos. Abre uno, elige Color, Bajo consumo o Para colorear cuando esté disponible, y pulsa Imprimir.</p>'+cards(printables);
 else{const list=state.kusamaTab==='todos'?activities:activities.filter(r=>r.kusamaGroup===state.kusamaTab);section=window.ROSA_SCENES.resourceGroups(list);}
 return '<section class="panel kusama-banner"><div><span class="eyebrow">PROYECTO PARA TODO EL CURSO</span><h1>El mundo de Yayoi Kusama</h1><p>Puntos, repeticiones, calabazas y espacios convertidos en experiencias abiertas y manipulativas para 4 años.</p><p class="hint">18 actividades con ejemplos visuales diferentes y '+printables.length+' materiales imprimibles.</p></div><img class="kusama-hero-art kusama-hero-portrait" src="assets/kusama/yayoi-kusama-portrait.webp?rev=3" width="1080" height="1080" alt="Ilustración de Yayoi Kusama con el pelo y la ropa rojos, rodeada de puntos rojos"></section><div class="chips">'+[['conocer','Conoce a Yayoi + vídeo'],['ruta','Ruta anual'],['imprimibles',printables.length+' imprimibles'],['puntos','Puntos y patrones'],['formas','Calabazas y naturaleza'],['espacios','Espacios y movimiento'],['lenguaje','Lenguaje y museo'],['todos','Las 18 actividades']].map(x=>btn(x[1],'kusama-tab',x[0],'chip '+(state.kusamaTab===x[0]?'active':''))).join('')+'</div>'+section;
}
function gameTiles(games=GAMES){return '<div class="game-grid">'+games.map(g=>'<section class="game-tile"><div class="game-tile-top"><span class="game-symbol" aria-hidden="true">'+g[2]+'</span>'+(g[4]?'<span class="tag pdi-new">'+E(g[4])+'</span>':'')+'</div><h3>'+g[1]+'</h3><p>'+g[3]+'</p>'+btn('Jugar / Proyectar','game',g[0])+A.cardTools(g)+'</section>').join('')+'</div>';}
function illustratedMathPdi(){return '<section class="panel illustrated-pdi-spotlight"><img src="assets/pdi-series/01-circulo-cuadrado.webp" width="1200" height="900" alt="Niño jugando con una serie de círculo rojo y cuadrado azul"><div><span class="eyebrow">PDI · ACTIVIDAD ILUSTRADA</span><h2>Series ilustradas</h2><p>Cuatro escenas grandes para mirar el patrón, pensar y elegir qué debería ir en el hueco.</p>'+btn('JUGAR / PROYECTAR','game','series-ilustradas')+'</div></section>'; }
function pdi(){return A.pdiPage();}
function storyCredits(book){return '<p class="story-credits"><strong>TEXTO:</strong> '+E(book.author)+' · <strong>ILUSTRACIONES:</strong> '+E(book.illustrator)+' · <strong>TRADUCCIÓN:</strong> '+E(book.translator)+' · '+E(book.publisher)+' · '+E(book.license||'CC BY 4.0')+'</p>';}
function storyCard(book){
 return '<article class="story-card story-ready"><img class="'+(book.coverFit==='contain'?'story-cover-contain':'')+
  '" src="'+book.cover+'" width="640" height="480" loading="lazy" alt="Portada de '+E(book.title)+'"><div>'+
  '<span class="tag">'+E(book.level)+' · DISPONIBLE EN LA APP</span><h2>'+E(book.title)+'</h2><p>'+E(book.description)+'</p>'+
  '<p class="story-by">De '+E(book.author)+' · Ilustraciones de '+E(book.illustrator)+'</p>'+
  '<div class="story-actions">'+btn('LEER / PROYECTAR','story-open',book.id)+'</div></div></article>';
}
function dinosaurStories(){
 const books=window.ROSA_STORIES.ready.filter(book=>book.project==='dinosaurios');
 return head('Cuentos','Leemos juntos en la PDI.','','PROYECTO DINOSAURIOS')+
  '<div class="story-library">'+books.map(storyCard).join('')+'</div>';
}
function stories(){
 const {ready}=window.ROSA_STORIES;
 return head('Biblioteca Rosa',ready.length+' cuentos para leer y proyectar sin salir de La Clase Rosa.','', 'LECTURA COMPARTIDA')+
  '<section class="panel story-intro"><span aria-hidden="true">▰</span><div><h2>Un cuento, una conversación</h2>'+
  '<p>Abre el cuento, usa pantalla completa y pasa las páginas con botones grandes para la PDI.</p></div></section>'+
  '<div class="story-library">'+ready.map(storyCard).join('')+'</div>'+
  '<p class="note">Todos los cuentos se leen dentro de la web y conservan sus créditos.</p>';
}
function openStory(id){const book=window.ROSA_STORIES.ready.find(item=>item.id===id);if(!book)return;state.story={id,page:0};openProjector();renderStory();}
function renderStory(){const s=state.story;if(!s)return;const book=window.ROSA_STORIES.ready.find(item=>item.id===s.id);if(!book)return;const toolbar='<div class="projection-toolbar story-toolbar"><strong>BIBLIOTECA ROSA · '+E(book.title)+'</strong><div>'+btn('← VOLVER','story-close','','quiet')+'</div></div>';if(book.readerUrl){$('#projection-content').innerHTML=toolbar+'<main class="story-reader-frame"><iframe src="'+book.readerUrl+'" title="CUENTO '+E(book.title)+'" allowfullscreen></iframe></main><footer class="story-reader-credits">'+storyCredits(book)+'</footer>';return;}const page=book.pages[s.page],first=s.page===0,last=s.page===book.pages.length-1,isYayoiCover=book.id==='yayoi-desde-aqui-hasta-el-infinito'&&first;const text=book.imageOnly?'':page[1]?'<div class="story-page-text">'+E(page[1]).replaceAll('\n','<br>')+'</div>':'<div class="story-cover-title"><h2>'+E(book.title)+'</h2><p>DE '+E(book.author)+'</p></div>';const visual=isYayoiCover?'<div class="yayoi-landscape-cover"><img src="'+page[0]+'" width="1093" height="1439" alt="PORTADA DEL LIBRO '+E(book.title)+'"><section><span>YAYOI KUSAMA</span><h2>DESDE AQUÍ HASTA EL INFINITO</h2><p>UN LIBRO PARA MIRAR JUNTOS</p></section></div>':'<img src="'+page[0]+'" width="1024" height="768" alt="ILUSTRACIÓN DE LA PÁGINA '+(s.page+1)+' DE '+E(book.title)+'">';$('#projection-content').innerHTML=toolbar+'<main class="story-reader '+(book.imageOnly?'story-image-only':'')+(isYayoiCover?' story-yayoi-cover':'')+'"><figure>'+visual+'</figure>'+text+'</main><footer class="story-footer">'+btn('← ANTERIOR','story-prev','',first?'secondary story-disabled':'secondary')+'<span aria-live="polite">PÁGINA '+(s.page+1)+' DE '+book.pages.length+'</span>'+(last?'<span></span>':btn('SIGUIENTE →','story-next'))+'</footer>'+(last?'<div class="story-reader-credits">'+storyCredits(book)+'</div>':'');window.ROSA_IMAGE_LOADING?.afterVisible($('#projection-content'),book.pages.slice(s.page+1,s.page+3).map(page=>page[0]));}
function materialList(ids){const mats=[...new Set(ids.flatMap(id=>getResource(id).materials))];return '<section class="material-check"><h2>Deja preparado</h2><ul>'+mats.map(m=>'<li>'+E(m)+'</li>').join('')+'</ul></section>';}
function today(){const labels=['Asamblea','Matemáticas','Lenguaje','Manipulación','Juego','Dinosaurios'];return head('¿Qué hago hoy?','Una selección para escoger y combinar. No es un horario ni hace falta hacer las seis.',btn('↻ Dame otras actividades','today-new')+btn('Imprimir selección','print-view','','secondary'))+'<div class="selection-list">'+state.today.map((id,i)=>{const r=getResource(id);return '<article class="selection-item"><span class="round-icon">'+(i+1)+'</span><div><span class="eyebrow">'+labels[i]+' · '+r.duration+' MIN</span><h3 style="margin-top:8px">'+E(r.title)+'</h3><p>'+E(r.preparation)+'</p><div class="resource-actions">'+actions(r)+btn(state.favorites.has(id)?'♥ Guardado':'♡ Guardar','favorite',id,'secondary small')+'</div></div></article>';}).join('')+'</div><div style="margin-top:24px">'+materialList(state.today)+'</div>';}
function render(){nav();let view=route();state.assemblyGroup=view==='asamblea-vero'?'vero':'rosa';let body;if(view==='inicio')body=home();else if(['navidad','pdi-invierno','pdi-trineo'].includes(view))body=window.ROSA_CHRISTMAS.page(view);else if(view==='asamblea-vero')body=assembly('vero');else if(view==='dinosaurios')body=dinosaurs();else if(view==='kusama')body=kusama();else if(view==='curso')body=course();else if(view==='pdi'||view==='pdi-calendario')body=pdi();else if(view==='pdi-que-pasaria')body=A.pdiWhatIfPage();else if(view==='pdi-cumpleanos')body=window.ROSA_BIRTHDAYS.page(A.pdiNav('cumpleanos'));else if(view==='pdi-proyectos')body=A.pdiProjectsPage();else if(view==='pdi-jardin-calma')body=window.ROSA_CALM_GARDEN.page(A.pdiNav(view));else if(view==='pdi-dias')body=A.pdiSpecialDaysPage();else if(view==='pdi-juegos')body=A.pdiGamesPage();else if(view==='canciones')body=window.ROSA_CLASSROOM.songs(A.pdiNav('canciones'));else if(view==='cuentos')body=stories();else if(view==='taller')body='<div class="fichas-generator-page"><a class="fichas-back" href="#imprimibles">← Volver a fichas</a><h1>Crear ficha a medida</h1>'+window.ROSA_SHEETS.panel()+'</div>';else if(view==='fichas-series'){patternWorkshopOpen=true;body='<div class="fichas-generator-page"><a class="fichas-back" href="#imprimibles">← Volver a fichas</a><h1>Generar series</h1>'+patternWorkshop()+'</div>';}else if(view==='hoy')body=today();else if(view==='recurso'){body=home();const id=location.hash.split('?')[1];if(getResource(id))setTimeout(()=>openResource(id),0);}else {body=bank(view);if(view==='lenguaje')body=body.replace('<div class="filters filters-useful">',window.ROSA_CLASSROOM.alphabet()+nameBuilder()+'<div class="filters filters-useful">');}const main=$('#contenido');main.innerHTML=body;window.ROSA_CHRISTMAS?.mount(view);window.ROSA_FICHAS.mountPreviews(main);}
function configureWorksheetExample(view){
 if(view!=='taller'&&view!=='fichas-series')return;
 const params=new URLSearchParams(location.hash.split('?')[1]||'');
 const settings=window.ROSA_FICHAS.exampleSettings(params.get('ejemplo'),view);
 if(!settings)return;
 if(view==='fichas-series')Object.assign(patternState,settings);
 else window.ROSA_SHEETS.openExample(settings);
}
function resetForRoute(){const view=route();if(state.projection?.kind==='calm-garden'&&view!=='pdi-jardin-calma')closeProjector();if(view==='pdi'||view==='pdi-juegos')A.ui.filter='Todas';configureWorksheetExample(view);if(AREA_ROUTES[view])state.filter={area:AREA_ROUTES[view],type:'',project:'',q:''};else if(['banco','imprimibles','propuestas','favoritos'].includes(view)){state.filter.area='';state.filter.type='';state.filter.project='';}else state.filter.q='';$('#search').value=state.filter.q;render();$('#sidebar').classList.remove('open');$('#menu-button').setAttribute('aria-expanded','false');$('#global-search').classList.remove('expanded');$('#search-toggle').setAttribute('aria-expanded','false');window.scrollTo({top:0});}
function openResource(id){const r=getResource(id);if(!r)return;if(GENERATABLE_PRINTABLE_IDS.has(id)){patternState.pattern=r.pattern||'AB';patternState.theme=r.theme==='dinos'?'Dinosaurios':'Formas';patternState.ink=state.ink;patternWorkshopOpen=true;$('#resource-dialog').close();location.hash='fichas-series';render();document.querySelector('.pattern-workshop')?.scrollIntoView({block:'start'});return;}state.dialogId=id;resourceDialog();if(!$('#resource-dialog').open)$('#resource-dialog').showModal();}
function resourceDialog(){const r=getResource(state.dialogId),printSupport=relatedPrintables(r),activitySupport=relatedActivities(r);if(state.ink==='coloring'&&!r.coloring)state.ink='color';const printableDetail=r.printable?'':printSupport.length?'<section class="printable-detail has-printable"><strong>Material imprimible opcional</strong><p>'+printSupport.map(item=>'<a href="#recurso?'+item.id+'" data-action="open" data-value="'+item.id+'">'+E(item.title)+'</a>').join('</p><p>')+'</p></section>':'<section class="printable-detail no-printable"><strong>No necesita material imprimible.</strong><p>Prepara únicamente lo indicado en «Materiales».</p></section>';const example=r.example?'<div class="example-caption"><strong>Ejemplo de montaje</strong><p>'+E(r.example)+'</p></div>':'';$('#dialog-content').innerHTML='<div class="dialog-header"><h2 id="dialog-title">'+E(r.title)+'</h2>'+btn('×','close-resource','','quiet close-button')+'</div><div class="dialog-body"><div class="dialog-preview">'+resourceArt(r)+example+'</div><div class="dialog-details"><div class="resource-meta"><span class="tag">'+E(r.area)+'</span><span>4 años · '+r.duration+' minutos</span></div>'+(r.sourceNote?'<p class="source-note">'+E(r.sourceNote)+'</p>':'')+'<h3>Para qué</h3><p>'+E(r.objective)+'</p><h3>Materiales exactos</h3><ul>'+r.materials.map(t=>'<li>'+E(t)+'</li>').join('')+'</ul>'+printableDetail+'<h3>Antes de empezar</h3><p>'+E(r.preparation)+'</p><h3>Así jugamos</h3><ol>'+r.steps.map(t=>'<li>'+E(t)+'</li>').join('')+'</ol><div class="adaptations"><p><strong>Más sencillo:</strong> '+E(r.easy)+'</p><p><strong>Para ampliar:</strong> '+E(r.extend)+'</p></div>'+(r.safety?'<p class="safety" style="margin-top:18px">'+E(r.safety)+'</p>':'')+
 (r.printable?'<div class="print-options"><label for="ink-mode">Versión del imprimible</label><select id="ink-mode"><option value="color"'+(state.ink==='color'?' selected':'')+'>Color</option><option value="bn"'+(state.ink==='bn'?' selected':'')+'>Blanco y negro</option><option value="coloring"'+(state.ink==='coloring'?' selected':'')+'>Solo contorno · para colorear</option></select><small>Solo contorno elimina los rellenos y conserva líneas negras claras.</small></div><div class="dialog-actions print-dialog-actions">'+printableActions(r,'')+'</div>':'')+'<div class="dialog-actions">'+btn(state.favorites.has(r.id)?'♥ Guardado':'♡ Guardar','favorite',r.id,'secondary')+(r.kind==='memory'?btn('Jugar en la pizarra','game','memory','secondary'):'')+'</div>'+(activitySupport.length?'<h3>Propuestas relacionadas</h3>'+activitySupport.map(item=>'<p><a href="#recurso?'+item.id+'" data-action="open" data-value="'+item.id+'">'+E(item.title)+'</a></p>').join(''):'')+'</div></div>';}
async function printableAction(id,target,kind='share'){if(GENERATABLE_PRINTABLE_IDS.has(id)){openResource(id);return;}const r=getResource(id);if(!r?.printable||!window.ROSA_PRINT){toast('No se ha podido preparar este imprimible.');return;}const ink=state.ink==='coloring'&&!r.coloring?'color':state.ink;target.disabled=true;try{const result=await window.ROSA_PRINT[kind]({id:r.id,title:r.title,ink});if(result==='downloaded')toast('Tu navegador no permite compartir archivos: se ha descargado el PDF.');}catch(error){toast(error?.message==='popup-blocked'?'Permite abrir ventanas para mostrar la impresión.':'No se ha podido preparar el imprimible.');}finally{target.disabled=false;}}
function imageDino(i,cls=''){const d=pick(D.dinosaurs,i);return '<img class="'+cls+'" src="assets/dinos-pdi/'+d.id+'.webp" width="544" height="544" alt="'+E(d.name)+'">';}
function vocabImage(p,i,cls=''){const pool=window.ROSA_CLASSROOM?.vocabThemes?.[p.payload?.theme]||window.ROSA_CLASSROOM?.vocabThemes?.Dinosaurios;const item=pool[((i%pool.length)+pool.length)%pool.length];return '<img class="'+cls+'" src="'+item.src+'" width="180" height="180" alt="'+E(item.label)+'">';}
function shape(i){const kind=['circle','square','triangle'][i%3],geometry={circle:'<circle class="shape-fill" cx="32" cy="32" r="24"/>',square:'<rect class="shape-fill" x="8" y="8" width="48" height="48"/>',triangle:'<polygon class="shape-fill" points="32,7 56,55 8,55"/>'}[kind];return '<svg viewBox="0 0 64 64" width="64" height="64" preserveAspectRatio="xMidYMid meet" class="shape vector-shape vector-'+kind+' '+['','blue','yellow','green'][i%4]+'" role="img" aria-label="'+['círculo','cuadrado','triángulo'][i%3]+' '+['rosa','azul','amarillo','verde'][i%4]+'">'+geometry+'</svg>';}
const ILLUSTRATED_SERIES=[
 {image:'assets/pdi-series/01-circulo-cuadrado.webp',alt:'Niño observando una serie de círculo rojo y cuadrado azul',prompt:'MIRA LA SERIE. ¿QUÉ DEBERÍA IR EN EL HUECO?',answer:'circulo-rojo',explanation:'SE REPITEN CÍRCULO ROJO Y CUADRADO AZUL. AHORA TOCA CÍRCULO ROJO.',options:[['circulo-rojo','circle','red','CÍRCULO ROJO'],['cuadrado-azul','square','blue','CUADRADO AZUL'],['triangulo-amarillo','triangle','yellow','TRIÁNGULO AMARILLO']]},
 {image:'assets/pdi-series/02-triangulos-circulo.webp',alt:'Niño observando una serie de dos triángulos azules y un círculo amarillo',prompt:'DOS TRIÁNGULOS Y UN CÍRCULO. ¿QUÉ VIENE AHORA?',answer:'circulo-amarillo',explanation:'LA UNIDAD ES TRIÁNGULO, TRIÁNGULO, CÍRCULO. DESPUÉS DE DOS TRIÁNGULOS TOCA CÍRCULO.',options:[['circulo-amarillo','circle','yellow','CÍRCULO AMARILLO'],['triangulo-azul','triangle','blue','TRIÁNGULO AZUL'],['cuadrado-rojo','square','red','CUADRADO ROJO']]},
 {image:'assets/pdi-series/03-cuentas-rojo-azul.webp',alt:'Niño ensartando una serie de cuentas rojas y azules',prompt:'ROJO, AZUL, ROJO, AZUL… ¿QUÉ CUENTA SIGUE?',answer:'rojo',explanation:'LOS COLORES SE ALTERNAN: ROJO, AZUL, ROJO, AZUL. AHORA TOCA ROJO.',options:[['rojo','circle','red','ROJO'],['azul','circle','blue','AZUL'],['amarillo','circle','yellow','AMARILLO']]},
 {image:'assets/pdi-series/04-triangulo-circulo.webp',alt:'Niño observando una serie de triángulo rojo y círculo azul',prompt:'TRIÁNGULO, CÍRCULO, TRIÁNGULO, CÍRCULO… ¿QUÉ SIGUE?',answer:'triangulo-rojo',explanation:'SE REPITEN TRIÁNGULO ROJO Y CÍRCULO AZUL. AHORA TOCA TRIÁNGULO ROJO.',options:[['triangulo-rojo','triangle','red','TRIÁNGULO ROJO'],['circulo-azul','circle','blue','CÍRCULO AZUL'],['cuadrado-amarillo','square','yellow','CUADRADO AMARILLO']]}
];
function illustratedSeriesOption(option){return '<span class="illustrated-series-option"><i class="illustrated-series-shape '+option[1]+' '+option[2]+'" aria-hidden="true"></i><strong>'+E(option[3])+'</strong></span>'; }
const ILLUSTRATED_VOWELS=[
 {image:'assets/pdi-language/01-vocales-aei.webp',alt:'Niño clasificando las vocales A, E e I en bandejas de colores',prompt:'TOCA LA VOCAL A',answer:'A',explanation:'ESTA ES LA A. ESTÁ EN LA BANDEJA ROJA.',options:['A','E','I']},
 {image:'assets/pdi-language/02-vocal-i-trazo.webp',alt:'Niño repasando con el dedo una vocal I grande',prompt:'¿QUÉ VOCAL ESTÁ REPASANDO?',answer:'I',explanation:'ES LA VOCAL I. LA RECORREMOS DE ARRIBA HACIA ABAJO.',options:['I','A','E']},
 {image:'assets/pdi-language/03-vocal-e.webp',alt:'Niño mostrando una vocal E grande en la pizarra',prompt:'¿QUÉ VOCAL VES EN LA PIZARRA?',answer:'E',explanation:'ES LA VOCAL E.',options:['E','I','A']},
 {image:'assets/pdi-language/04-vocal-a-bloques.webp',alt:'Niño mostrando una vocal A construida con bloques',prompt:'¿QUÉ VOCAL HA CONSTRUIDO CON BLOQUES?',answer:'A',explanation:'HA CONSTRUIDO LA VOCAL A.',options:['A','E','I']}
];
function nextRandomWord(){if(!state.wordBag.length){state.wordBag=shuffle(Array.from({length:D.vocab.length},(_,i)=>i).filter(i=>D.vocab.length<2||i!==state.lastWord));}const index=state.wordBag.pop();state.lastWord=index;startProjection('vocabulario',index);}
function greetingDutyIndex(p){
 return state.assemblyGroup==='rosa'?D.students.indexOf(p.duties.saludos):-1;
}
function dutiesNextLabel(p){
 return greetingDutyIndex(p)>=0?'Escribe tu nombre →':'¿Quién ha venido? →';
}
function nameStudent(p){
 return studentLabel(D.students[p.round%D.students.length]);
}
function updateProjectedDuty(role,name){
 const select=document.querySelector('#projector [data-duty-role="'+role+'"]'),result=select?.closest('.duty-card')?.querySelector('.duty-result');
 if(!select||!result){projectionRender();return;}
 select.value=name||'';result.textContent=studentLabel(name||'');result.classList.toggle('is-empty',!name);
 if(role==='saludos'){
  const next=$('#projector [data-action="assembly-after-duties"]');
  if(next)next.textContent=dutiesNextLabel(state.projection);
 }
}
function startProjection(kind,round=0,payload=null){state.projection={kind,round:Number(round)||0,payload,answered:false,answer:null,explanation:'',hidden:false,pattern:'AB',date:new Date(),weather:null,counts:{present:0,absent:0,girls:0,boys:0},countDetails:state.assemblyGroup==='vero',attendance:Object.fromEntries(assemblyStudents().map(name=>[name,state.assemblyGroup==='vero'])),attendanceStep:'names',duties:{saludos:'',luces:'',material:'',jabon:''},memory:[],flipped:[],matched:[],locked:false,pairCelebration:false,nameBuild:[],nameUsed:[],nameMessage:'',nameWrongIndex:null,nameRound:null,relateRound:null,relateItems:[],relateLeftOrder:[],relateRightOrder:[],relateSelected:null,relateMatched:[]};A.setup(state.projection);if($('#resource-dialog').open)$('#resource-dialog').close();openProjector(!payload?.inlineSpecies);projectionRender();$('#projector').scrollTop=0;}
function veroTrainAttendance(p){const students=assemblyStudents();return '<section class="attendance-train vero-original-train"><header class="train-heading"><span class="train-kicker">EL TREN DE LA CLASE DE VERO</span><h2>¿QUIÉN HA VENIDO HOY?</h2><p>TOCA EL NOMBRE DE QUIEN NO HA VENIDO.</p></header><div class="train-station" aria-hidden="true"><img src="assets/asamblea-ligera/asistencia-tren/locomotora.webp?rev=1" alt=""><span>LA CLASE DE VERO</span><i class="train-cloud"></i><i class="train-cloud cloud-two"></i></div><div class="train-carriages">'+students.map(name=>{const label=studentLabel(name);return '<button type="button" class="train-wagon'+(!p.attendance[name]?' is-absent':'')+'" data-action="attendance-toggle" data-value="'+E(name)+'" aria-pressed="'+String(!p.attendance[name])+'" aria-label="'+E(label)+(p.attendance[name]?', EN CLASE. MARCAR AUSENCIA':', HOY NO HA VENIDO. MARCAR PRESENTE')+'"><span class="wagon-roof" aria-hidden="true"></span><span class="wagon-window" aria-hidden="true"><span class="window-view"></span><span class="wagon-curtain curtain-left"></span><span class="wagon-curtain curtain-right"></span><img class="window-children" src="assets/asamblea-ligera/asamblea-infantil/clase.webp?rev=1" alt=""></span><strong class="wagon-name">'+E(label.toLocaleUpperCase('es-ES'))+'</strong><span class="wagon-status">'+(p.attendance[name]?'EN CLASE':'HOY NO HA VENIDO')+'</span><span class="wagon-wheels" aria-hidden="true"></span></button>';}).join('')+'</div><div class="sr-only" id="attendance-train-status" role="status" aria-live="polite"></div></section>';}
function attendanceNames(p){
 if(state.assemblyGroup!=='vero')return window.ROSA_PATITOS_ASISTENCIA.render(assemblyStudents(),p.attendance,studentLabel);
 return veroTrainAttendance(p)
  .replace('¿QUIÉN HA VENIDO HOY?','¿QUIÉN NO HA VENIDO HOY AL COLE?')
  .replace('<p>TOCA EL NOMBRE DE QUIEN NO HA VENIDO.</p>','');
}
function attendanceCounters(p,vero){
 const places=vero
  ?[['present','EN CLASE','clase'],['absent','HOY FALTAN','casa']]
  :[['absent','EN CASA','casa'],['present','EN EL COLE','clase']];
 const counters=places.map(([key,label,image])=>`
  <section class="count-scene count-${key}">
   <h3>${label}</h3>
   <img class="count-illustration" src="assets/asamblea-ligera/asamblea-infantil/${image}.webp?rev=1" alt="">
   <div class="counter-group">
    <button type="button" class="count-step secondary" data-action="count" data-value="${key}|-1" aria-label="Restar uno: ${label}">−</button>
    <output aria-label="${label}">${p.counts[key]}</output>
    <button type="button" class="count-step secondary" data-action="count" data-value="${key}|1" aria-label="Sumar uno: ${label}">+</button>
   </div>
  </section>`).join('');
 const extra=vero?`<details class="count-extra" ${p.countDetails?'open':''}><summary>CONTAR NIÑAS Y NIÑOS</summary><div class="choice-grid">${[['girls','NIÑAS'],['boys','NIÑOS']].map(([key,label])=>`
  <div><label>${label}</label><div class="counter-group">${btn('−','count',key+'|-1','secondary')}<output>${p.counts[key]}</output>${btn('+','count',key+'|1','secondary')}</div></div>`).join('')}</div></details>`:'';
 return `<section class="count-story"><span class="count-kicker">CONTAMOS NUESTRA CLASE</span>
  <h2>${vero?'¿CUÁNTOS HEMOS VENIDO?':'¿CUÁNTOS ESTÁN EN CASA Y CUÁNTOS EN EL COLE?'}</h2>
  <div class="attendance-count-grid">${counters}</div>${extra}</section>`;
}
function choices(values,answer){state.projection.answer=answer;if(state.projection.level===1&&values.length>2&&state.projection.kind!=='intruso'){const valueOf=v=>String(typeof v==='object'?v.value:v);const wrong=values.find(v=>valueOf(v)!==String(answer));values=values.filter(v=>valueOf(v)===String(answer)||v===wrong);}return '<div class="choice-grid">'+values.map(v=>btn(typeof v==='object'?v.label:E(v),'answer',typeof v==='object'?v.value:v,'choice')).join('')+'</div><div id="game-feedback" class="feedback" role="status" aria-live="polite"></div>';}
const BASKET_FIGURES={
  3:[
    {id:'oruga',name:'ORUGA',cells:[[3,3,'green'],[4,3,'yellow'],[5,3,'face-orange']]},
    {id:'cohete',name:'COHETE',cells:[[3,3,'flame'],[4,3,'blue'],[5,3,'window']]}
  ],
  4:[
    {id:'flor',name:'FLOR',cells:[[4,2,'yellow'],[3,2,'pink'],[5,2,'pink'],[4,3,'green']]}
  ],
  5:[
    {id:'barquito',name:'BARCO',cells:[[3,3,'blue'],[4,3,'blue'],[5,3,'blue'],[4,2,'purple'],[5,2,'red']]}
  ],
  6:[
    {id:'pato',name:'PATO',cells:[[5,2,'eye-yellow'],[6,2,'orange'],[2,3,'yellow'],[3,3,'yellow'],[4,3,'yellow'],[3,4,'orange']]},
    {id:'tortuga',name:'TORTUGA',cells:[[3,2,'green'],[4,2,'green'],[3,3,'green'],[4,3,'green'],[5,3,'face-lime'],[2,3,'lime']]}
  ],
  7:[
    {id:'velero',name:'VELERO',cells:[[2,3,'blue'],[3,3,'blue'],[4,3,'blue'],[5,3,'blue'],[6,3,'blue'],[4,2,'purple'],[5,2,'yellow']]}
  ],
  8:[
    {id:'coche',name:'COCHE',cells:[[2,3,'red'],[3,3,'red'],[4,3,'red'],[5,3,'red'],[3,2,'blue'],[4,2,'window'],[2,4,'wheel'],[5,4,'wheel']]}
  ],
  9:[
    {id:'pajaro',name:'PÁJARO',cells:[[2,3,'blue'],[3,3,'yellow'],[4,3,'yellow'],[5,3,'yellow'],[3,4,'red'],[4,4,'red'],[5,2,'eye-yellow'],[6,2,'orange'],[4,5,'orange']]},
    {id:'pez',name:'PEZ',cells:[[2,3,'blue'],[3,2,'orange'],[4,2,'orange'],[5,2,'eye-orange'],[3,3,'yellow'],[4,3,'yellow'],[5,3,'orange'],[4,1,'blue'],[4,4,'blue']]}
  ],
  10:[
    {id:'avion',name:'AVIÓN',cells:[[2,3,'blue'],[3,3,'blue'],[4,3,'blue'],[5,3,'blue'],[6,3,'blue'],[7,3,'eye-orange'],[4,2,'yellow'],[5,2,'yellow'],[4,4,'yellow'],[5,4,'yellow']]}
  ],
  11:[
    {id:'helicoptero',name:'HELICÓPTERO',cells:[[2,3,'red'],[3,3,'red'],[4,3,'red'],[5,3,'blue'],[6,3,'blue'],[5,2,'window'],[6,2,'window'],[3,1,'purple'],[4,1,'purple'],[5,1,'purple'],[6,1,'purple']]}
  ],
  12:[
    {id:'camion',name:'CAMIÓN',cells:[[2,3,'red'],[3,3,'red'],[4,3,'red'],[5,3,'blue'],[6,3,'blue'],[7,3,'blue'],[4,2,'yellow'],[5,2,'yellow'],[6,2,'blue'],[7,2,'window'],[3,4,'wheel'],[6,4,'wheel']]},
    {id:'mariposa',name:'MARIPOSA',cells:[[4,1,'purple'],[4,2,'purple'],[4,3,'purple'],[4,4,'purple'],[3,1,'pink'],[2,2,'pink'],[3,2,'pink'],[2,3,'pink'],[5,1,'aqua'],[6,2,'aqua'],[5,2,'aqua'],[6,3,'aqua']]}
  ],
  13:[
    {id:'avion-grande',name:'AVIÓN',cells:[[1,3,'orange'],[2,3,'blue'],[3,3,'blue'],[4,3,'blue'],[5,3,'blue'],[6,3,'blue'],[7,3,'eye-blue'],[3,2,'yellow'],[4,2,'yellow'],[5,2,'yellow'],[3,4,'yellow'],[4,4,'yellow'],[5,4,'yellow']]}
  ],
  14:[
    {id:'autobus',name:'AUTOBÚS',cells:[[2,2,'yellow'],[3,2,'window'],[4,2,'window'],[5,2,'window'],[6,2,'window'],[7,2,'yellow'],[2,3,'yellow'],[3,3,'yellow'],[4,3,'yellow'],[5,3,'yellow'],[6,3,'yellow'],[7,3,'yellow'],[3,4,'wheel'],[6,4,'wheel']]}
  ],
  15:[
    {id:'tren',name:'TREN',cells:[[1,3,'red'],[2,3,'red'],[3,3,'red'],[4,3,'red'],[5,3,'red'],[6,3,'blue'],[7,3,'blue'],[5,2,'yellow'],[6,2,'blue'],[7,2,'window'],[5,1,'yellow'],[6,1,'yellow'],[7,1,'yellow'],[2,4,'wheel'],[6,4,'wheel']]},
    {id:'dinosaurio',name:'DINOSAURIO',cells:[[1,2,'lime'],[1,3,'lime'],[2,3,'green'],[3,3,'green'],[4,3,'green'],[5,3,'green'],[6,3,'green'],[2,4,'green'],[3,4,'green'],[4,4,'green'],[5,4,'green'],[6,2,'lime'],[7,2,'eye-lime'],[3,5,'orange'],[5,5,'orange']]}
  ]
};
const BASKET_LEVELS={facil:{name:'FÁCIL',range:[3,4,5,6]},medio:{name:'MEDIO',range:[7,8,9,10,11]},dificil:{name:'DIFÍCIL',range:[12,13,14,15]}};
function basketCountGame(p){
  if(!p.basketLevel){p.customSpeech='Elige un nivel para empezar.';return {body:'<section class="basket-level-picker"><span class="basket-level-ball" aria-hidden="true">🏀</span><h2>ELIGE UN NIVEL</h2><div class="basket-level-options"><button type="button" data-action="basket-level" data-value="facil"><strong>FÁCIL</strong><span>DEL 3 AL 6</span><small>🌱</small></button><button type="button" data-action="basket-level" data-value="medio"><strong>MEDIO</strong><span>DEL 7 AL 11</span><small>⭐</small></button><button type="button" data-action="basket-level" data-value="dificil"><strong>DIFÍCIL</strong><span>DEL 12 AL 15</span><small>🚀</small></button></div></section>',foot:''};}
  p.basketRound=Number.isInteger(p.basketRound)?Math.min(4,p.basketRound):0;
  if(p.basketFinished)return {body:'<section class="basket-finish"><span aria-hidden="true">🏆</span><h2>¡CINCO CANASTAS!</h2><p>NIVEL '+BASKET_LEVELS[p.basketLevel].name+' SUPERADO.</p></section>',foot:btn('ELEGIR OTRO NIVEL ↻','basket-restart')};
  if(!Array.isArray(p.basketSequence)){const range=BASKET_LEVELS[p.basketLevel].range,extra=range[Math.floor(Math.random()*range.length)];p.basketSequence=shuffle([...range,extra]);}
  const amount=p.basketSequence[p.basketRound],figures=BASKET_FIGURES[amount];
  if(!p.basketFigure||!figures.some(figure=>figure.id===p.basketFigure))p.basketFigure=figures[Math.floor(Math.random()*figures.length)].id;
  const figure=figures.find(item=>item.id===p.basketFigure)||figures[0];
  if(!Array.isArray(p.basketOptions)){const candidates=[amount];for(let step=1;candidates.length<4;step++){if(amount+step<=15)candidates.push(amount+step);if(candidates.length<4&&amount-step>=1)candidates.push(amount-step);}p.basketOptions=shuffle([...new Set(candidates)]).slice(0,4);p.basketRemoved=[];p.basketShot=null;}
  const remaining=p.basketOptions.filter(value=>!p.basketRemoved.includes(value)),shot=p.basketShot?'<span class="basket-flying-ball '+p.basketShot.result+'" aria-hidden="true"><i></i><b>'+p.basketShot.value+'</b></span>':'';
  const cubes=figure.cells.map(([column,row,tone],index)=>'<span class="polycube-block cube-'+tone+'" style="--block:'+index+';grid-column:'+column+';grid-row:'+row+'" aria-hidden="true"><i></i></span>').join('');
  p.customSpeech='Cuenta los cuadrados del policubo y toca el balón que tiene la cantidad correcta.';
  return {body:'<section class="basket-count-game"><header><span>RONDA '+(p.basketRound+1)+' DE 5</span><h2>¿CUÁNTOS CUBOS HAY?</h2><p>CUENTA LOS CUADRADOS DEL POLICUBO Y LANZA EL BALÓN.</p></header><div class="basket-court"><div class="basket-wall" aria-hidden="true"><i></i><i></i><i></i></div><div class="basket-hoop'+(p.basketShot?.result==='score'?' is-scoring':'')+'" aria-hidden="true"><span class="basket-backboard"></span><span class="basket-rim"></span><span class="basket-net"></span><span class="basket-pole"></span></div><div class="polycube-card"><strong>CUENTA UNO A UNO</strong><div class="polycube-shape" data-figure="'+figure.id+'" role="img" aria-label="'+figure.name+' FORMADO POR '+amount+' CUBOS">'+cubes+'</div></div>'+shot+(p.answered?'<div class="basket-score-message"><strong>¡DENTRO!</strong><span>'+amount+' CUBOS</span></div>':'')+'</div><div class="basket-balls" aria-label="Posibles cantidades">'+remaining.map(value=>'<button type="button" class="number-basketball" data-action="basket-shot" data-value="'+value+'" aria-label="Lanzar el balón número '+value+'"><span>'+value+'</span></button>').join('')+'</div><div id="basket-feedback" class="basket-feedback" role="status" aria-live="polite">'+(p.basketShot?.result==='miss'?'HA TOCADO EL ARO Y HA FALLADO. PRUEBA CON OTRO BALÓN.':p.answered?'¡MUY BIEN! HAY '+amount+' CUBOS.':'')+'</div></section>',foot:p.answered?btn(p.basketRound===4?'VER RESULTADO →':'SIGUIENTE RONDA →','basket-next'):''};
}
function animateBasketShot(source,correct,done){const rim=document.querySelector('.basket-rim'),net=document.querySelector('.basket-net'),projector=$('#projector');if(!rim||!net||!projector){done();return;}const start=source.getBoundingClientRect(),target=rim.getBoundingClientRect(),netBox=net.getBoundingClientRect(),ball=source.cloneNode(true),size=Math.min(start.width,start.height);ball.className='basket-shot-clone';ball.style.cssText='left:'+start.left+'px;top:'+start.top+'px;width:'+size+'px;height:'+size+'px';projector.append(ball);const dx=target.left+target.width/2-(start.left+size/2),dy=target.top+target.height/2-(start.top+size/2),drop=Math.max(70,netBox.bottom-(target.top+target.height/2)-size*.1),frames=correct?[{transform:'translate(0,0) rotate(0)',offset:0},{transform:'translate('+(dx*.52)+'px,'+(dy-210)+'px) rotate(300deg)',offset:.4},{transform:'translate('+(dx*.88)+'px,'+(dy-125)+'px) rotate(520deg)',offset:.62},{transform:'translate('+dx+'px,'+(dy-5)+'px) rotate(650deg) scale(.78)',offset:.76},{transform:'translate('+dx+'px,'+(dy+drop*.62)+'px) rotate(760deg) scale(.64)',opacity:1,offset:.9},{transform:'translate('+dx+'px,'+(dy+drop+35)+'px) rotate(850deg) scale(.5)',opacity:0,offset:1}]:[{transform:'translate(0,0) rotate(0)',offset:0},{transform:'translate('+(dx*.54)+'px,'+(dy-195)+'px) rotate(300deg)',offset:.44},{transform:'translate('+(dx-28)+'px,'+(dy-18)+'px) rotate(560deg)',offset:.7},{transform:'translate('+(dx-180)+'px,'+(dy+190)+'px) rotate(850deg)',opacity:0,offset:1}];if(correct)setTimeout(()=>document.querySelector('.basket-hoop')?.classList.add('is-scoring'),800);const animation=ball.animate(frames,{duration:correct?1550:1250,easing:'cubic-bezier(.22,.68,.32,1)',fill:'forwards'});animation.finished.catch(()=>{}).then(()=>{ball.remove();done();});}
function easterSunday(year){const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,mm=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*mm+114)/31)-1,day=((h+l-7*mm+114)%31)+1;return new Date(year,month,day);}
function isSchoolHoliday(date){
 const y=date.getFullYear(),m=date.getMonth(),d=date.getDate();
 const fixed=[[0,1],[0,6],[1,28],[4,1],[9,12],[10,1],[11,6],[11,8]];
 if(fixed.some(([fm,fd])=>fm===m&&fd===d))return true;
 if((m===11&&d>=23)||(m===0&&d<=7))return true;
 if((m===5&&d>=23)||m===6||m===7||(m===8&&d===1))return true;
 const easter=easterSunday(y),start=new Date(easter);start.setDate(easter.getDate()-3);const end=new Date(easter);end.setDate(easter.getDate()+1);
 if(date>=start&&date<=end)return true;
 return false;
}
function calendarHTML(date,external=false){const y=date.getFullYear(),m=date.getMonth(),count=new Date(y,m+1,0).getDate(),offset=(new Date(y,m,1).getDay()+6)%7,now=new Date();now.setHours(0,0,0,0);const reference=external?now:new Date(y,m,date.getDate());return '<div class="calendar-mini '+(external?'calendar-external':'')+'">'+['L','M','X','J','V','S','D'].map(x=>'<b>'+x+'</b>').join('')+'<i style="grid-column:span '+(offset||1)+';'+(!offset?'display:none':'')+'"></i>'+Array.from({length:count},(_,i)=>{const day=new Date(y,m,i+1),weekend=day.getDay()===0||day.getDay()===6,holiday=isSchoolHoliday(day),today=external?day.getTime()===now.getTime():i+1===date.getDate(),past=day<reference,cls=[today?'today':'',past?'past':'',weekend?'weekend':'',holiday?'holiday':''].filter(Boolean).join(' ');return '<span class="'+cls+'"'+(holiday?' aria-label="Día festivo o sin cole"':weekend?' aria-label="Fin de semana"':'')+'><strong class="calendar-day-number">'+(i+1)+'</strong>'+(!external&&(weekend||holiday)?'<small aria-hidden="true">'+(holiday?'🏖️':'☀️')+'</small>':'')+'</span>';}).join('')+'</div>';}
function projectionRender(){window.ROSA_DINO_ROUTE?.unmount();const p=state.projection;if(!p)return;p.customSpeech='';const n=p.round;let title=GAMES.find(g=>g[0]===p.kind)?.[1]||ROUTINES.find(r=>r[0]===p.kind)?.[2]||'Nuestra asamblea',body='',foot='';
 if(p.kind==='calm-garden'){
  const content=$('#projection-content');
  content.innerHTML=window.ROSA_CALM_GARDEN.markup();
  window.ROSA_CALM_GARDEN.mount(content);
  return;
 }
 if(p.kind==='dino-route'){
  const content=$('#projection-content');
  content.innerHTML=window.ROSA_DINO_ROUTE.project(p);
  window.ROSA_DINO_ROUTE.mount(content);
  return;
 }
 if(p.kind==='dia-semana')title='Día de la semana';
 if(p.payload?.missionWeek)title='Misión de la semana '+p.payload.missionWeek;
 const next=btn('Otra propuesta →','projection-next');
 p.answer=null;p.explanation='';
 const custom=window.ROSA_DINO?.projection(p)||window.ROSA_CLASSROOM?.projection(p)||A.custom(p);const extra=(p.kind==='que-pasaria'||(p.kind==='palabra-imagen'&&n>=5&&!p.payload?.assemblyGalaxy))?null:window.ROSA_PDI.round(p.kind,n,p.hidden,p.level,p.payload);
 if(p.kind==='que-pasaria'){const prompts=window.ROSA_PDI.whatIfPrompts,prompt=pick(prompts,n);p.customSpeech='¿Qué pasaría si '+prompt.slice(1);body='<section class="what-if-card"><div class="what-if-sky" aria-hidden="true"><span>💡</span><b>?</b></div><span class="what-if-kicker">IMAGINA · PIENSA · CUÉNTALO</span><h2>'+E(prompt.toLocaleUpperCase('es-ES'))+'</h2><p>NO HAY UNA SOLA RESPUESTA. ¿QUÉ IDEA TIENES TÚ?</p></section>';foot='<span class="what-if-counter">'+((n%prompts.length)+1)+' / '+prompts.length+'</span>'+btn('OTRA PREGUNTA →','projection-next');}
 else if(p.kind==='palabra-imagen'&&n>=5&&!p.payload?.assemblyGalaxy){body='<section class="pdi-word-picture-finish"><span class="pdi-word-picture-finish-count">5 / 5</span><div class="pdi-word-picture-finish-planet" aria-hidden="true"><i></i><i></i><i></i></div><h2>5 RONDAS COMPLETADAS</h2></section>';foot=btn('VOLVER A JUGAR','word-picture-restart');}
 else if(p.kind==='talla-calabaza'){body=window.ROSA_PUMPKIN.markup();foot='';}
 else if(custom){body=custom.body;foot=custom.foot;}
 else if(extra){p.customSpeech=p.kind==='palabra-imagen'?' ':p.kind==='nombre-letras'?'¿Cuántas letras tiene este nombre?':(extra.speech||extra.prompt);p.explanation=extra.explanation;body='<h2>'+E(extra.prompt)+'</h2>'+extra.visual+(p.kind==='consonante-inicial'?'<div class="consonant-reveal">'+(p.wordRevealed?'<strong class="pdi-word">'+E(extra.word)+'</strong>':'')+btn(p.wordRevealed?'OCULTAR PALABRA':'DESVELAR PALABRA','consonant-reveal','','secondary')+'</div>':'')+(extra.needsReveal?btn(p.kind==='nombre-falta'?'Ya miramos. Tapar un nombre':'Ya miramos. Tapar los dibujos','hide-piece','','secondary'):choices(extra.options,extra.answer));foot=p.kind==='palabra-imagen'?(p.payload?.assemblyGalaxy?'<button type="button" data-action="projection-next"'+(p.answered?'':' disabled')+'>LETRA PROTAGONISTA →</button>':btn(n===4?'TERMINAR':'SIGUIENTE · '+(n+2)+' / 5','projection-next')):next;}
 else if(p.kind==='nombre-escribe'){
   if(p.nameRound!==n){p.nameRound=n;p.hidden=false;p.nameBuild=[];p.nameUsed=[];p.nameMessage='';p.nameWrongIndex=null;p.answered=false;}
   const student=nameStudent(p),upper=student.toLocaleUpperCase('es-ES'),letters=[...upper.replace(/\s/g,'')],shift=n%letters.length,bank=[...letters.map((letter,index)=>({letter,index}))];bank.push(...bank.splice(0,shift));
   const assemblyGreeting=p.payload?.assemblyGreeting;
   const select=assemblyGreeting
    ?'<p class="name-student-picker">Saludo de hoy · <strong>'+E(student)+'</strong></p>'
    :'<label class="name-student-picker">Le toca a <select id="name-student">'+D.students.map((name,index)=>'<option value="'+index+'"'+(index===n%D.students.length?' selected':'')+'>'+E(studentLabel(name))+'</option>').join('')+'</select></label>';
   if(!p.hidden){p.customSpeech=(assemblyGreeting?student+', es tu turno. ':'')+'Escribe tu nombre. Miramos y decimos el nombre. Tocamos cada letra de izquierda a derecha.';body=select+'<h2>Escribe tu nombre</h2><div class="pdi-name-copy">'+E(upper)+'</div><p>Miramos el nombre y tocamos cada letra de izquierda a derecha.</p>'+btn('Ya lo hemos visto. Tapar','hide-name-model','','secondary');}
   else if(p.answered){p.customSpeech='¡Nombre completo!';body=select+celebration(n,'Has construido '+student+'.','¡Nombre completo!');}
   else{p.customSpeech='Escribe tu nombre. Busca las letras en orden. Empieza por la primera letra.';let cursor=0;const slots=upper.split(' ').map(word=>'<span class="pdi-name-word">'+[...word].map(()=>'<i>'+(p.nameBuild[cursor++]||'')+'</i>').join('')+'</span>').join('<b aria-label="espacio"></b>');body=select+'<h2>Escribe tu nombre</h2><p class="hint">Busca las letras en orden.</p><div class="pdi-name-slots">'+slots+'</div><div class="pdi-letter-bank">'+bank.map(item=>btn(E(item.letter),'name-letter',item.index+'|'+encodeURIComponent(item.letter),'name-letter '+(p.nameUsed.includes(item.index)?'used':p.nameWrongIndex===item.index?'incorrect':''))).join('')+'</div><div class="feedback" id="name-feedback" role="status" aria-live="polite">'+E(p.nameMessage||'Empieza por la primera letra.')+'</div>';}
   foot=assemblyGreeting?btn('¿Quién ha venido? →','routine','asistencia'):next;
 }
 else if(['relaciona-dino','relaciona-vocabulario','relaciona-cantidades'].includes(p.kind)){
   if(p.relateRound!==n){
   const quantities=Array.from({length:10},(_,index)=>({label:String(index+1),visual:'<span class="relate-quantity" aria-label="'+(index+1)+' puntos">'+Array.from({length:index+1},()=>'<i></i>').join('')+'</span>'})),pool=p.kind==='relaciona-cantidades'?quantities:(window.ROSA_CLASSROOM?.vocabThemes?.[p.payload?.theme]||window.ROSA_CLASSROOM?.vocabThemes?.Dinosaurios),total=Math.min(pool.length,[3,3,4,4][p.level-1]),start=n%Math.max(1,pool.length-total+1),chosen=Array.from({length:total},(_,i)=>{const index=(start+i)%pool.length,item=pool[index];return {id:String(index),item};});
     const relateIds=chosen.map(d=>d.id),leftOrder=shuffle(relateIds);
     let rightOrder=[...leftOrder];
     if(p.level===2)rightOrder=[...leftOrder.slice(1),...leftOrder.slice(0,1)];
     else if(p.level===3){const shift=1+(n%Math.max(1,total-1));rightOrder=[...leftOrder.slice(shift),...leftOrder.slice(0,shift)];}
     else if(p.level>=4)rightOrder=[...leftOrder].reverse();
     p.relateRound=n;p.relateItems=chosen;p.relateLeftOrder=leftOrder;p.relateRightOrder=rightOrder;p.relateSelected=null;p.relateMatched=[];p.answered=false;
   }
   const complete=p.relateMatched.length===p.relateItems.length;p.answered=complete;
  p.customSpeech=p.kind==='relaciona-cantidades'?'UNE CADA GRUPO DE PUNTOS CON SU NÚMERO. ARRASTRA UNA FLECHA.':'UNE CADA IMAGEN CON SU PALABRA. ARRASTRA UNA FLECHA DESDE LA IMAGEN HASTA SU NOMBRE.';
  const card=(side,id,label)=>{const done=p.relateMatched.includes(id),selected=p.relateSelected?.side===side&&p.relateSelected?.id===id;return '<button type="button" class="relate-card '+(done?'done':'')+' '+(selected?'selected':'')+'" data-action="relate-pick" data-value="'+side+'|'+id+'" data-relate-side="'+side+'" data-relate-id="'+id+'"'+(done?' disabled':'')+' aria-pressed="'+selected+'">'+label+'<i class="relate-anchor" aria-hidden="true"></i></button>';};
  const itemFor=id=>p.relateItems.find(entry=>entry.id===id)?.item;
  const leftCol=p.relateLeftOrder.map(id=>card('img',id,itemFor(id).visual||'<img src="'+itemFor(id).src+'" alt="" width="110" height="110">')).join('');
  const rightCol=p.relateRightOrder.map(id=>card('name',id,E(String(itemFor(id).label).toLocaleUpperCase('es-ES')))).join('');
  const lines=p.relateMatched.map(id=>'<line data-relate-line="'+id+'" class="relate-line" marker-end="url(#relate-arrow)"></line>').join('');
  body='<h2>'+(p.kind==='relaciona-cantidades'?'UNE CADA CANTIDAD CON SU NÚMERO':'UNE CADA IMAGEN CON SU PALABRA')+'</h2><div class="relate-board"><svg class="relate-lines" aria-hidden="true"><defs><marker id="relate-arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L9,3 z"></path></marker></defs>'+lines+'<line class="relate-line relate-line-live" marker-end="url(#relate-arrow)"></line></svg><div class="relate-columns"><div class="relate-col">'+leftCol+'</div><div class="relate-col">'+rightCol+'</div></div></div><div id="game-feedback" class="feedback" role="status" aria-live="polite">'+(complete?celebration(n,'',window.ROSA_PDI_REWARD?.praise(n)||'¡Muy bien!'):'')+'</div>';
   foot=next;
 }
 else if(p.kind==='cubos-canasta'){const game=basketCountGame(p);body=game.body;foot=game.foot;}
 else if(p.kind==='contar'){const max=[3,6,10,12][p.level-1],minimum=[1,2,4,7][p.level-1],amount=minimum+n%(max-minimum+1);const options=shuffle([amount,...shuffle(Array.from({length:max},(_,i)=>i+1).filter(v=>v!==amount&&v>=minimum)).slice(0,p.level+0)]);body='<h2>¿Cuántos dibujos hay?</h2><div class="game-stage">'+Array.from({length:amount},()=>vocabImage(p,n)).join('')+'</div>'+choices(options,String(amount));foot=next;}
 else if(p.kind==='series'){const pattern=p.pattern;const length=pattern.length*2+n%pattern.length;const arr=pattern.repeat(4).slice(0,length).split('');const expected=(pattern[length%pattern.length].charCodeAt(0)-65+n)%3;body='<div class="calendar-controls"><label for="pattern-mode">Patrón <select id="pattern-mode">'+['AB','AAB','ABB','ABC','AABB'].map(x=>'<option'+(x===pattern?' selected':'')+'>'+x+'</option>').join('')+'</select></label></div><h2>¿Qué viene después?</h2><div class="game-stage">'+arr.map(t=>shape((t.charCodeAt(0)-65+n)%3)).join('')+'<span class="token">?</span></div>'+choices(shuffle([0,1,2]).map(i=>({label:shape(i),value:String(i)})),String(expected));foot=next;}
 else if(p.kind==='series-ilustradas'){const i=n%ILLUSTRATED_SERIES.length,r=ILLUSTRATED_SERIES[i];p.explanation=r.explanation;body='<span class="tag illustrated-series-progress">SERIES ILUSTRADAS · '+(i+1)+' / '+ILLUSTRATED_SERIES.length+'</span><h2>'+r.prompt+'</h2><figure class="illustrated-series-scene"><img src="'+r.image+'" width="1200" height="900" alt="'+E(r.alt)+'"></figure><p class="illustrated-series-hint">FÍJATE EN EL PATRÓN. LA PIEZA QUE TIENE EL NIÑO PUEDE DESPISTAR.</p>'+choices(r.options.map(option=>({value:option[0],label:illustratedSeriesOption(option)})),r.answer);foot=btn(i===ILLUSTRATED_SERIES.length-1?'VOLVER A EMPEZAR ↻':'SIGUIENTE IMAGEN →','projection-next');}
 else if(p.kind==='vocales-ilustradas'){const i=n%ILLUSTRATED_VOWELS.length,r=ILLUSTRATED_VOWELS[i];p.explanation=r.explanation;p.customSpeech=r.prompt;body='<span class="tag illustrated-language-progress">VOCALES ILUSTRADAS · '+(i+1)+' / '+ILLUSTRATED_VOWELS.length+'</span><h2>'+r.prompt+'</h2><figure class="illustrated-language-scene"><img src="'+r.image+'" width="1200" height="900" alt="'+E(r.alt)+'"></figure>'+choices(r.options,r.answer);foot=btn(i===ILLUSTRATED_VOWELS.length-1?'VOLVER A EMPEZAR ↻':'SIGUIENTE IMAGEN →','projection-next');}
 else if(p.kind==='intruso'){const normal=n%3,different=(normal+1)%3,total=[3,4,6,8][p.level-1],pos=n%total;body='<h2>¿Cuál tiene otra forma?</h2>'+choices(Array.from({length:total},(_,i)=>({label:shape(i===pos?different:normal),value:String(i)})),String(pos));foot=next;}
 else if(p.kind==='falta'){const total=[2,3,4,5][p.level-1],trio=Array.from({length:total},(_,i)=>(n+i)%((window.ROSA_CLASSROOM?.vocabThemes?.[p.payload?.theme]||D.dinosaurs).length)),missing=trio[n%trio.length];body='<h2>'+(p.hidden?'¿Qué dibujo falta?':'Mira estos dibujos')+'</h2><div class="game-stage">'+trio.map(i=>p.hidden&&i===missing?'<span class="token">?</span>':vocabImage(p,i)).join('')+'</div>'+(p.hidden?choices(shuffle(trio).map(i=>({label:vocabImage(p,i),value:String(i)})),String(missing)):btn('Ya miramos. Ocultar uno','hide-piece','','secondary'));foot=next;}
 else if(p.kind==='clasificar'){const d=pick(D.dinosaurs,n);body='<h2>¿Qué comía '+E(d.short)+'?</h2><div class="game-stage">'+imageDino(n)+'</div>'+(p.level===1?'<p class="hint">Pista: '+E(d.fact)+'</p>':'')+choices([{label:'🌿<br><span style="font-size:1.4rem">Plantas</span>',value:'Herbívoro'},{label:'🐟<br><span style="font-size:1.4rem">Otros animales</span>',value:'Carnívoro'}],d.diet);foot=next;}
 else if(p.kind==='letras'){const alphabet='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',l=alphabet[n%alphabet.length],answer=p.level===3?l.toLowerCase():l;const others=Array.from({length:p.level+1},(_,i)=>{const letter=alphabet[(n+i*2)%alphabet.length];return p.level===3?letter.toLowerCase():letter;});body='<h2>'+(p.level===3?'Busca su letra minúscula':'Busca una letra igual')+'</h2><span class="prompt-symbol" style="font-family:Nunito;font-weight:900;color:var(--rose)">'+l+'</span>'+choices(shuffle(others),answer);foot=next;}
 else if(p.kind==='emociones'){body='<h2>¿Cómo te sientes?</h2><div class="choice-grid emotion-choices">'+[['🙂','Alegría'],['😢','Tristeza'],['😠','Enfado'],['😟','Miedo'],['😮','Sorpresa'],['😌','Calma'],['❓','No lo sé'],['✋','Paso turno']].map(a=>btn('<span>'+a[0]+'</span>'+a[1],'emotion',a[1],'choice')).join('')+'</div><div id="game-feedback" class="feedback" role="status"></div>';foot=btn('Miramos el calendario →','routine','calendario');}
 else if(p.kind==='tiempo'){body='<h2>¿Qué vemos en el cielo?</h2><div class="choice-grid emotion-choices">'+[['☀️','Sol'],['☁️','Nubes'],['🌧️','Lluvia'],['💨','Viento'],['🌫️','Niebla'],['🌤️','Sol y nubes']].map(a=>btn('<span>'+a[0]+'</span>'+a[1],'weather',a[1],'choice'+(p.weather===a[1]?' correct':''))).join('')+'</div><div class="feedback" role="status">'+(p.weather?'Hoy observamos: '+E(p.weather):'Miremos por la ventana.')+'</div>';foot=btn('Emociones →','routine','emociones');}
 else if(p.kind==='dia-semana'){const days=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES'],icons=['lunes','martes','miercoles','jueves','viernes'],alts=['L de león','M de mariposa','M de mono','J de jirafa','V de vaca'],today=(new Date().getDay()+6)%7,schoolToday=today<5?today:null,selected=Number.isInteger(p.weekday)?p.weekday:null,correct=schoolToday!==null&&selected===schoolToday;p.customSpeech='¿Qué día de la semana es hoy? Elige un día.';body='<section class="weekday-activity"><span class="weekday-kicker">NUESTRA RUTINA DE HOY</span><h2>¿Qué día de la semana es hoy?</h2><div class="weekday-cards">'+days.map((day,i)=>btn('<span class="weekday-icon"><img class="weekday-letter-animal" src="assets/asamblea-ligera/weekdays/'+icons[i]+'.webp?rev=1" alt="'+alts[i]+'"></span><strong>'+day+'</strong>','weekday',i,'weekday-card '+(i===selected?'is-selected':'')+(correct&&i===schoolToday?' is-today':''))).join('')+'</div><div class="weekday-answer" aria-live="polite">'+(selected===null?'<span>ELIGE UN DÍA</span>':correct?'<span>¡MUY BIEN!</span><strong>HOY ES '+days[schoolToday]+'</strong>':'<span>CASI…</span><strong>PRUEBA OTRA VEZ</strong>')+'</div></section>';foot=btn('Miramos el calendario →','routine','calendario');}
 else if(p.kind==='calendario'){const external=Boolean(p.payload?.externalCalendar),local=p.date.getFullYear()+'-'+String(p.date.getMonth()+1).padStart(2,'0')+'-'+String(p.date.getDate()).padStart(2,'0'),display=p.date.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}).replaceAll(' de ',' ').toLocaleUpperCase('es-ES'),month=p.date.toLocaleDateString('es-ES',{month:'long',year:'numeric'}).toLocaleUpperCase('es-ES');body=external?'<div class="external-calendar-heading"><button type="button" class="calendar-month-arrow" data-action="calendar-month" data-value="-1" aria-label="Mes anterior">←</button><h2>'+E(month)+'</h2><button type="button" class="calendar-month-arrow" data-action="calendar-month" data-value="1" aria-label="Mes siguiente">→</button></div>':'<h2 class="craft-date">'+E(display)+'</h2><div class="calendar-controls"><label>Elegir fecha <input type="date" id="assembly-date" value="'+local+'"></label>'+btn('Hoy','calendar-today','','secondary')+'</div>';body+=calendarHTML(p.date,external);if(!external){const weekday=p.date.toLocaleDateString('es-ES',{weekday:'long'}).toLocaleUpperCase('es-ES'),season=['invierno','invierno','primavera','primavera','primavera','verano','verano','verano','otono','otono','otono','invierno'][p.date.getMonth()];body='<section class="calendar-story" data-season="'+season+'"><header class="story-calendar-heading"><span class="story-calendar-kicker">NUESTRO CALENDARIO</span><h2>HOY ES '+E(weekday)+'</h2><strong>'+E(display)+'</strong></header><div class="story-calendar-paper">'+['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES','SÁBADO','DOMINGO'].reduce((html,day,i)=>html.replace('<b>'+['L','M','X','J','V','S','D'][i]+'</b>','<b>'+day+'</b>'),calendarHTML(p.date,false))+'</div><div class="story-calendar-controls"><label>Elegir fecha <input type="date" id="assembly-date" value="'+local+'"></label>'+btn('Hoy','calendar-today','','secondary')+'</div></section>';}foot=external?'':btn('Estación y tiempo →','routine','estacion');}
 else if(p.kind==='dino'){const d=pick(D.dinosaurs,n);body='<h2>'+E(d.short)+'</h2><figure class="pdi-dino-presentation"><img src="assets/dinos-pdi/'+d.id+'.webp" width="544" height="544" alt="'+E(d.short)+'. '+E(d.clue)+'"><figcaption>'+E(d.fact)+'</figcaption></figure><span class="tag">'+E(d.name)+' · '+d.diet+' · '+d.period+'</span><p class="hint dino-art-note">Colores imaginados. Los dibujos no están a escala.</p>';foot=next;}
 else if(p.kind==='vocabulario'){const v=pick(D.vocab,n);body='<span class="prompt-symbol" aria-hidden="true">'+v.icon+'</span><h2>'+E(v.word)+'</h2><p>'+E(v.definition)+'</p>';foot=btn('Otra palabra al azar ↻','random-word');}
 else if(p.kind==='verdadero'){const v=pick(D.truth,n);body='<h2>'+E(v[0])+'</h2>'+(p.level===1?'<p class="hint">Lo recordamos: '+E(v[2])+'</p>':'')+choices([{label:'Sí ✓',value:'true'},{label:'No ✕',value:'false'}],String(v[1]));foot=next;}
 else if(p.kind==='adivinanza'){const r=pick(D.riddles,n);const art=r[2].startsWith('dino:')?'<img style="height:240px;object-fit:contain" src="assets/dinos-pdi/'+r[2].slice(5)+'.webp" alt="'+E(r[1])+'">':'<span class="prompt-symbol">'+r[2]+'</span>';body='<span class="prompt-symbol">?</span><h2>'+E(r[0])+'</h2><div id="riddle-answer" class="hidden">'+art+'<p>'+E(r[1])+'</p></div>'+btn('Descubrir respuesta','reveal-riddle','','secondary');foot=next;}
 else if(p.kind==='memory'){const complete=p.matched.length===p.memory.length;body='<h2>Buscamos parejas juntos</h2><div class="memory-grid">'+p.memory.map((i,j)=>{const visible=p.flipped.includes(j)||p.matched.includes(j);return btn(visible?(p.payload?.theme?window.ROSA_CLASSROOM.memoryImage(p.payload.theme,i):imageDino(i)):'<span aria-label="Destapar tarjeta '+(j+1)+'">?</span>','memory-flip',j,'memory-card '+(p.matched.includes(j)?'matched':''));}).join('')+'</div><div id="memory-feedback" class="feedback" role="status" aria-live="polite" aria-atomic="true">'+(p.pairCelebration?celebration(p.matched.length/2,'',p.pairHeadline||pdiPraise(p.matched.length/2)) : p.matched.length/2+' de '+p.memory.length/2+' parejas')+'</div>';foot=btn('Volver a mezclar','projection-next');}
 else if(p.kind==='question'){const cat=p.payload;body='<span class="eyebrow">'+E(cat)+'</span><h2>'+E(pick(D.questionGroups[cat],n))+'</h2><p>Podemos hablar, hacer un gesto o pasar turno.</p>';foot=next;}
 else if(p.kind==='challenge'){const ch=pick(D.challenges,n);body='<span class="eyebrow">UN RETO DE '+ch.duration+' MINUTOS</span><h2>'+E(ch.title)+'</h2><p>'+E(ch.text)+'</p>';foot=next;}
 else if(p.kind==='cancion'){const s=pick(D.songs,n);body='<span class="prompt-symbol">♪</span><h2>'+E(s[0])+'</h2><p style="font-size:1.8rem">'+E(s[1]).replaceAll(' / ','<br>')+'</p><p class="hint" style="font-size:1rem">'+E(s[2])+'</p>';foot=next;}
 else if(p.kind==='saludo'){body='<span class="prompt-symbol">👋</span><h2>¡Buenos días, clase!</h2><p>¿Con la mano, con una palabra o con un gesto?</p><p>También puedes mirar y escuchar.</p>';foot=btn('¿Quién ha venido? →','routine','asistencia');}
 else if(p.kind==='asistencia'){
  const vero=state.assemblyGroup==='vero';
  if(!vero&&p.attendanceStep==='tally')p.attendanceStep='count';
  if(p.attendanceStep==='names'){
   body=attendanceNames(p);
   foot=btn('Continuar al conteo →','attendance-count');
  }else if(vero){
   body=attendanceCounters(p,vero);
   foot=btn('← Volver a los nombres','attendance-names','','secondary')+btn('¿Qué día es hoy? →','routine','dia-semana');
  }else{
   p.hatchCount??=window.ROSA_PATITOS_ASISTENCIA.startCount(assemblyStudents(),p.attendance,studentLabel);
   body=window.ROSA_PATITOS_ASISTENCIA.renderCount(p.hatchCount,p.attendanceStep);
   foot=p.attendanceStep==='absent'
    ?btn('← Volver a la suma','attendance-count','','secondary')+btn('¿Qué día es hoy? →','routine','dia-semana')
    :btn('← Volver al estanque','attendance-names','','secondary')+btn('Contar los que faltan →','attendance-absent');
  }
 }
 else if(p.kind==='estacion'){body='<section class="season-story"><h2>¿EN QUÉ ESTACIÓN ESTAMOS?</h2><div class="season-story-choices">'+[['primavera','Primavera'],['verano','Verano'],['otono','Otoño'],['invierno','Invierno']].map(a=>btn('<img src="assets/asamblea-ligera/estaciones-cuento/'+a[0]+'.webp?rev=1" alt="" width="1024" height="1536"><strong>'+a[1].toLocaleUpperCase('es-ES')+'</strong>','season',a[1],'season-story-card season-'+a[0])).join('')+'</div><div id="game-feedback" class="feedback season-story-feedback" role="status"></div></section>';foot=btn('Miramos el tiempo →','routine','tiempo');}
 else if(p.kind==='encargado'){const roles=[['luces','💡','Luces'],['saludos','👋','Saludos'],['material','🧺','Material'],['jabon','🧼','Jabón']],students=assemblyStudents();body='<section class="duties-activity"><span class="duties-kicker">NUESTRO EQUIPO DE HOY</span><h2>Encargados de hoy</h2><p>Elige un nombre o deja que la PDI lo escoja al azar.</p><div class="duty-grid">'+roles.map(role=>'<section class="duty-card duty-card-'+role[0]+'"><span class="duty-art" aria-hidden="true"><img src="assets/asamblea-ligera/encargados/'+role[0]+'.webp?rev=1" alt=""></span><h3>'+role[2]+'</h3><label><span class="sr-only">Encargado de '+role[2]+'</span><select data-duty-role="'+role[0]+'"><option value="">Elegir nombre</option>'+students.map(name=>'<option value="'+E(name)+'"'+(p.duties[role[0]]===name?' selected':'')+'>'+E(studentLabel(name))+'</option>').join('')+'</select></label>'+btn('Elegir al azar','duty-random',role[0],'secondary')+'<strong class="duty-result'+(p.duties[role[0]]?'':' is-empty')+'">'+E(studentLabel(p.duties[role[0]]||''))+'</strong>'+'</section>').join('')+'</div><div id="game-feedback" class="feedback" role="status"></div></section>';foot=state.assemblyGroup==='vero'
  ?btn('¿Quién ha venido? →','routine','asistencia')
  :btn(dutiesNextLabel(p),'assembly-after-duties');}
 else if(p.kind==='numero'){const v=Math.min(30,Math.max(1,n+1)),density=v<=10?'few':v<=20?'medium':'many';body='<section class="routine-book routine-number"><header><h2>EL NÚMERO PROTAGONISTA</h2><label>ELEGIR NÚMERO <select id="assembly-number">'+Array.from({length:30},(_,i)=>'<option value="'+i+'"'+(i===v-1?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label></header><div class="routine-book-spread"><section class="routine-book-page"><span class="routine-page-kicker">NUESTRO NÚMERO DE HOY</span><strong class="routine-glyph" aria-label="Número '+v+'">'+v+'</strong><p>LO DIBUJAMOS EN EL AIRE</p></section><section class="routine-book-page"><h3>CONTAMOS '+v+' '+(v===1?'HOJA DE OTOÑO':'HOJAS DE OTOÑO')+'</h3><div class="routine-leaf-grid routine-leaf-grid-'+density+'" style="--leaf-count:'+v+'" role="img" aria-label="'+v+' '+(v===1?'hoja de otoño':'hojas de otoño')+'">'+Array.from({length:v},(_,i)=>'<span class="routine-leaf" style="--leaf-index:'+i+';--leaf-turn:'+((i%5)-2)*7+'deg" aria-hidden="true"><img src="assets/vocab-child/autumn-leaf.webp" alt=""></span>').join('')+'</div><p>LAS CONTAMOS UNA A UNA</p></section></div></section>';foot=btn('La galaxia de las palabras →','routine','galaxia');}
 else if(p.kind==='letra'){const alphabet='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',l=alphabet[n%alphabet.length],same=char=>char.toLocaleUpperCase('es-ES').normalize('NFD').replace(/[\u0301\u0308]/g,'').normalize('NFC')===l,names=assemblyStudents().filter(name=>[...studentLabel(name)].some(same));p.customSpeech='La letra protagonista es '+l;body='<section class="routine-book routine-letter"><header><h2>LA LETRA PROTAGONISTA</h2><label>ELEGIR LETRA <select id="assembly-letter">'+[...alphabet].map((a,i)=>'<option value="'+i+'"'+(a===l?' selected':'')+'>'+a+'</option>').join('')+'</select></label></header><div class="routine-book-spread"><section class="routine-book-page"><span class="routine-page-kicker">NUESTRA LETRA DE HOY</span><strong class="routine-glyph" aria-label="Letra '+l+'">'+l+'</strong><p>LA DIBUJAMOS EN EL AIRE</p></section><section class="routine-book-page"><h3>LA BUSCAMOS EN NUESTROS NOMBRES</h3><div class="routine-name-chips">'+(names.length?names.map(name=>'<span>'+[...studentLabel(name).toLocaleUpperCase('es-ES')].map(char=>same(char)?'<mark>'+E(char)+'</mark>':E(char)).join('')+'</span>').join(''):'<p class="routine-name-empty">BUSCAMOS PALABRAS CON LA '+l+'</p>')+'</div><p>¿DÓNDE MÁS LA VEMOS?</p></section></div></section>';foot=btn('Palabra del día aleatoria →','random-word');}
 else if(p.kind==='nombre'){body='<h2>Así es mi nombre</h2><div class="name-letters">'+[...p.payload].map(l=>'<span>'+E(l)+'</span>').join('')+'</div><p>Busco las mismas letras y las coloco en orden.</p>';}
 if(p.kind==='encargado')p.customSpeech='Vamos a elegir quién se encarga de las luces, de los saludos, del material y del jabón.';
 if(p.kind==='asistencia'&&p.attendanceStep==='names')p.customSpeech=state.assemblyGroup==='vero'?'¿Quién no ha venido hoy al cole?':'¿Quién ha venido hoy? Toca el huevo con tu nombre.';
 if(p.kind==='asistencia'&&p.attendanceStep!=='names'){
  const prompts={
   tally:'¿Cuántos están en casa y cuántos están en el cole? Toca el más una vez por cada persona.',
   count:'Cuenta las niñas y los niños. Escribe cuántos hay en cada mesa y suma el total.',
   absent:'Cuenta los huevos que siguen cerrados y escribe cuántos faltan.'
  };
  p.customSpeech=state.assemblyGroup==='vero'?'¿Cuántos hemos venido hoy al cole?':prompts[p.attendanceStep];
 }
 if(p.kind==='dia-semana')body=body.replace('<span class="weekday-kicker">NUESTRA RUTINA DE HOY</span>','');
 if(p.kind==='estacion')p.customSpeech='¿En qué estación estamos?';
 if(p.kind==='letra')p.customSpeech='La letra protagonista. '+('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'[n%27])+'.';
 $('#projection-content').innerHTML='<div class="projection-toolbar"><strong>La Clase Rosa · '+E(title)+'</strong><div>'+btn(p.payload?.routeNotebook?'← VOLVER AL CUADERNO':'← Volver','close-projection','','quiet')+'</div></div>'+A.toolbar(p)+'<div class="projection-main" data-theme="'+E(p.payload?.theme||(p.kind.startsWith('dino')||['expedicion','clasificar','contar','falta','memory'].includes(p.kind)?'Dinosaurios':'General'))+'" data-game="'+E(p.kind)+'" data-level="'+p.level+'">'+body+'</div><div class="projection-footer">'+A.footer(foot)+'</div>';window.ROSA_SCENES?.decorate(p);setupRelateBoard();A.afterRender(body);window.ROSA_PUMPKIN?.init(p);window.ROSA_DINO?.init(p);
 if(p.kind==='asistencia'&&p.hatchCount&&['count','absent'].includes(p.attendanceStep)&&state.assemblyGroup!=='vero'){
  window.ROSA_PATITOS_ASISTENCIA.bindWriting(p.hatchCount,$('.pond-writing'));
 }
}
const PDI_PRAISE=[
  {headline:'¡Muy bien!',voice:'¡Muy bien! ¡Un aplauso para ti!'},
  {headline:'¡Buen trabajo!',voice:'¡Buen trabajo! ¡Lo has conseguido!'},
  {headline:'¡Lo has encontrado!',voice:'¡Lo has encontrado! ¡Muy bien!'},
  {headline:'¡Lo has conseguido!',voice:'¡Lo has conseguido! ¡Buen trabajo!'},
  {headline:'¡Qué bien lo has pensado!',voice:'¡Qué bien lo has pensado! ¡Muy bien!'},
  {headline:'¡Un aplauso para ti!',voice:'¡Un aplauso para ti!'}
];
const pdiPraise=index=>PDI_PRAISE[Math.abs(Number(index)||0)%PDI_PRAISE.length].headline;
const pdiPraiseVoice=index=>PDI_PRAISE[Math.abs(Number(index)||0)%PDI_PRAISE.length].voice;

let pdiRewardAudioContext=null;
function setupRelateBoard(){
 const p=state.projection,board=$('.relate-board');if(!board?.querySelector||!p||!['relaciona-dino','relaciona-vocabulario','relaciona-cantidades'].includes(p.kind))return;
 const svg=board.querySelector('.relate-lines'),live=svg.querySelector('.relate-line-live');let origin=null,pointerId=null,startClient=null,moved=false;
 const pointFor=(card,side)=>{const boardRect=board.getBoundingClientRect(),rect=card.getBoundingClientRect();return {x:(side==='img'?rect.right:rect.left)-boardRect.left,y:rect.top+rect.height/2-boardRect.top};};
 const resize=()=>{const rect=board.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);svg.querySelectorAll('[data-relate-line]').forEach(line=>{const id=line.dataset.relateLine,left=board.querySelector('[data-relate-side="img"][data-relate-id="'+CSS.escape(id)+'"]'),right=board.querySelector('[data-relate-side="name"][data-relate-id="'+CSS.escape(id)+'"]');if(!left||!right)return;const a=pointFor(left,'img'),b=pointFor(right,'name');line.setAttribute('x1',a.x);line.setAttribute('y1',a.y);line.setAttribute('x2',b.x);line.setAttribute('y2',b.y);});};
 const clearVisual=()=>{origin?.classList.remove('selected');origin=null;pointerId=null;startClient=null;moved=false;live.classList.remove('active');};
 const cancel=()=>{p.relateSelected=null;clearVisual();};
 const finish=(target)=>{if(!origin||!target||target.disabled||target.dataset.relateSide===origin.dataset.relateSide){cancel();return;}if(target.dataset.relateId!==origin.dataset.relateId){const failedOrigin=origin;failedOrigin.classList.add('incorrect');target.classList.add('incorrect');live.classList.add('incorrect','active');A.feedbackVoice('No es esa pareja. Inténtalo otra vez.');setTimeout(()=>{failedOrigin.classList.remove('incorrect');target.classList.remove('incorrect');cancel();live.classList.remove('incorrect');},650);return;}p.relateMatched.push(origin.dataset.relateId);p.relatePointerHandledUntil=Date.now()+500;p.relateSelected=null;clearVisual();const complete=p.relateMatched.length===p.relateItems.length;if(complete){p.answered=true;playPdiApplause();window.ROSA_CLASSROOM?.burstConfetti?.();A.feedbackVoice(pdiPraise(p.relateItems.length));}projectionRender();};
 board.addEventListener('pointerdown',event=>{const card=event.target.closest('.relate-card');if(!card||card.disabled)return;origin=card;pointerId=event.pointerId;startClient={x:event.clientX,y:event.clientY};moved=false;card.classList.add('selected');board.setPointerCapture?.(pointerId);const start=pointFor(card,card.dataset.relateSide);live.setAttribute('x1',start.x);live.setAttribute('y1',start.y);live.setAttribute('x2',start.x);live.setAttribute('y2',start.y);live.classList.add('active');});
 board.addEventListener('pointermove',event=>{if(event.pointerId!==pointerId||!origin)return;if(Math.hypot(event.clientX-startClient.x,event.clientY-startClient.y)>8)moved=true;const rect=board.getBoundingClientRect();live.setAttribute('x2',event.clientX-rect.left);live.setAttribute('y2',event.clientY-rect.top);});
 board.addEventListener('pointerup',event=>{if(event.pointerId!==pointerId)return;const dragged=moved||startClient&&Math.hypot(event.clientX-startClient.x,event.clientY-startClient.y)>8;if(!dragged){clearVisual();return;}const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('.relate-card');finish(target);});
 board.addEventListener('pointercancel',cancel);window.addEventListener('resize',resize,{once:true});requestAnimationFrame(resize);
}
function playPdiScreenConfetti(){
  if(typeof document.createElement!=='function')return;
  const old=document.querySelector('.pdi-screen-confetti');
  old?.remove();

  const layer=document.createElement('div');
  layer.className='pdi-screen-confetti';
  layer.setAttribute('aria-hidden','true');

  const total=72;
  layer.innerHTML=Array.from({length:total},(_,i)=>{
    const left=(i*37)%100;
    const drift=((i*53)%41)-20;
    const delay=((i%12)*0.055).toFixed(3);
    const duration=(2.7+((i*17)%15)/10).toFixed(2);
    const spin=240+((i*71)%620);
    const size=7+((i*11)%8);
    return '<i style="--x:'+left+'vw;--drift:'+drift+'vw;--delay:'+delay+'s;--dur:'+duration+'s;--spin:'+spin+'deg;--size:'+size+'px"></i>';
  }).join('');

  document.body.appendChild(layer);
  window.setTimeout(()=>layer.remove(),4700);
}

function playPdiApplause(){
  playPdiScreenConfetti();
  try{
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)return;
    const ctx=pdiRewardAudioContext||(pdiRewardAudioContext=new AudioCtx());
    if(ctx.state==='suspended')ctx.resume?.();

    const start=ctx.currentTime+.01;
    [0,.10,.21,.33].forEach((offset,clapIndex)=>{
      const duration=.075;
      const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
      const data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++){
        const t=i/data.length;
        data[i]=(Math.random()*2-1)*Math.pow(1-t,3.2);
      }
      const source=ctx.createBufferSource();
      source.buffer=buffer;

      const filter=ctx.createBiquadFilter();
      filter.type='bandpass';
      filter.frequency.value=1400+(clapIndex%2)*350;
      filter.Q.value=.75;

      const gain=ctx.createGain();
      gain.gain.setValueAtTime(.0001,start+offset);
      gain.gain.exponentialRampToValueAtTime(.16,start+offset+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,start+offset+duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(start+offset);
      source.stop(start+offset+duration+.01);
    });
  }catch{}
}


function launchPdiConfetti(){
  const stage=document.querySelector('#projector .projection-main')||document.querySelector('.projection-main');
  if(!stage)return;

  stage.querySelector('.pdi-screen-confetti')?.remove();

  const layer=document.createElement('span');
  layer.className='pdi-screen-confetti';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML=Array.from({length:54},(_,i)=>
    '<i style="--i:'+i+';--x:'+((i*37)%101)+';--d:'+(i%9)+';--r:'+((i*71)%360)+'deg"></i>'
  ).join('');

  stage.appendChild(layer);
  window.setTimeout(()=>layer.remove(),3200);
}

window.ROSA_PDI_REWARD=Object.freeze({praise:pdiPraise,voice:pdiPraiseVoice,applause:playPdiApplause});
function celebration(index,explanation='',headline=''){
  const faces=['🥳','🤩','😄','😊','🦕','👏'];
  return '<div class="pdi-celebration">'+(window.ROSA_CLASSROOM?.confetti()||'')+
    '<div class="pdi-celebration-art" aria-hidden="true"><span class="pdi-star star-left">⭐</span><span class="pdi-happy-face">'+pick(faces,index)+'</span><span class="pdi-star star-right">✨</span><span class="pdi-spark spark-one">✦</span><span class="pdi-spark spark-two">✦</span></div>'+
    '<div class="pdi-celebration-copy"><strong>'+E(headline||pdiPraise(index))+'</strong>'+(explanation?'<p>'+E(explanation)+'</p>':'')+'</div>'+
  '</div>';
}
function answer(target){
  const p=state.projection;
  if(!p||p.answered||p.answer===null)return;

  const correct=target.dataset.value===p.answer;
  target.classList.remove('incorrect');
  target.classList.add(correct?'correct':'incorrect');
  const fb=$('#game-feedback');

  if(p.kind==='palabra-imagen'){
    target.parentElement?.querySelectorAll('.incorrect').forEach(choice=>{
      if(choice!==target)choice.classList.remove('incorrect');
    });
    if(correct){
      p.answered=true;A.won(p,'');
      if(p.payload?.assemblyGalaxy){const next=$('#projection-content .projection-footer [data-action="projection-next"]');if(next)next.disabled=false;}
      const image=target.querySelector?.('img'),src=image?.getAttribute?.('src')||'';
      const sparks=Array.from({length:36},(_,index)=>'<i style="--i:'+index+';--a:'+(index*10)+'deg;--d:'+(28+index%7*6)+'vmin"></i>').join('');
      fb.innerHTML='<div class="galaxy-result galaxy-result-correct"><span aria-hidden="true">✓</span> ¡MUY BIEN!</div>'+
        '<div class="pdi-word-picture-success" aria-hidden="true"><span class="pdi-word-picture-burst">'+sparks+'</span><span class="pdi-word-picture-orbit orbit-one"></span><span class="pdi-word-picture-orbit orbit-two"></span><span class="pdi-word-picture-winner">'+(src?'<img'+(src.startsWith('assets/autumn-vocab/')?' class="pdi-word-picture-photo"':'')+' src="'+E(src)+'" alt="">':'')+'</span></div>';
      setTimeout(()=>fb.querySelector?.('.pdi-word-picture-success')?.remove(),2200);
    }else{
      fb.innerHTML='<div class="galaxy-result galaxy-result-retry"><span aria-hidden="true">✕</span> PRUEBA CON OTRO DIBUJO</div>';
    }
    return;
  }

  if(correct){
    p.answered=true;

    const explanation=
      p.kind==='verdadero' ? pick(D.truth,p.round)[2] :
      p.kind==='clasificar' ? pick(D.dinosaurs,p.round).fact :
      '';

    const praise=pdiPraise(p.round);
    const headline=A.won(p,praise)||praise;

    fb.innerHTML=celebration(p.round,explanation,headline);
    playPdiApplause();window.ROSA_CLASSROOM?.burstConfetti?.();
    A.feedbackVoice(praise);
    fb.scrollIntoView?.({block:'nearest',behavior:'auto'});
  }else{
    fb.textContent='Mira con calma. Puedes probar otra opción.';
    A.feedbackVoice(fb.textContent);
  }
}
function memoryFlip(index){
  const p=state.projection;
  if(!p||p.kind!=='memory'||p.locked||!Number.isInteger(index)||index<0||index>=p.memory.length||p.matched.includes(index)||p.flipped.includes(index))return;

  p.pairCelebration=false;
  p.flipped.push(index);

  if(p.flipped.length===2){
    const [a,b]=p.flipped;
    if(p.memory[a]===p.memory[b]){
      p.matched.push(a,b);
      p.flipped=[];
      p.pairCelebration=true;

      const praise=pdiPraise(p.matched.length/2);
      p.pairHeadline=A.won(p,praise)||praise;
      playPdiApplause();window.ROSA_CLASSROOM?.burstConfetti?.();
      A.feedbackVoice(praise);
    }else{
      p.locked=true;
      const current=p;
      setTimeout(()=>{
        if(state.projection===current){
          p.flipped=[];
          p.locked=false;
          projectionRender();
        }
      },1400);
    }
  }

  projectionRender();
  if(p.pairCelebration)$('#memory-feedback').scrollIntoView?.({block:'nearest',behavior:'auto'});
}
function printName(){const raw=$('#child-name')?.value.trim();if(!raw){toast('Escribe primero un nombre.');return;}const name=raw.toLocaleUpperCase('es-ES').slice(0,24);const win=window.open('','_blank');if(!win){toast('El navegador ha bloqueado la ventana de impresión. Permite abrirla e inténtalo de nuevo.');return;}win.document.open();win.document.write('<!doctype html><html lang="es"><meta charset="utf-8"><title>Mi nombre · La Clase Rosa</title><style>body{font-family:Arial;margin:35px;color:#302c35}h1{font-size:24px}h2{font-size:38px;letter-spacing:5px;padding:25px;border:2px solid #555}.letters{display:flex;flex-wrap:wrap;gap:15px}.letters span{font-size:54px;font-weight:bold;border:2px dashed #777;width:85px;height:100px;display:grid;place-items:center}button{padding:12px;font-size:18px;margin-bottom:30px}@media print{button{display:none}@page{size:A4;margin:15mm}}</style><button onclick="window.print()">Imprimir / Guardar PDF</button><h1>La Clase Rosa · Mi nombre, pieza a pieza</h1><p>La maestra lee el nombre. Busca letras iguales y ordénalas con el modelo.</p><h2>'+E(name)+'</h2><div class="letters">'+[...name.replace(/\s/g,'')].map(l=>'<span>'+E(l)+'</span>').join('')+'</div></html>');win.document.close();win.opener=null;}
document.addEventListener('click',event=>{const target=event.target.closest('[data-action]');if(!target)return;event.preventDefault();const action=target.dataset.action,value=target.dataset.value;
 if(window.ROSA_SHEETS?.handle(action,value))return;
 if(window.ROSA_MISSIONS?.handle(action,value,target))return;
 if(window.ROSA_EPISODE?.handle(action,value,target))return;
 if(window.ROSA_PUMPKIN?.handle(action,value,target))return;
 if(window.ROSA_CLASSROOM?.handle(action,value,target))return;if(A.handle(action,value,target))return;
 if(action==='open')openResource(value);
 else if(action==='favorite'){state.favorites.has(value)?state.favorites.delete(value):state.favorites.add(value);persistFavorites();const pos=window.scrollY;render();window.scrollTo({top:pos});if($('#resource-dialog').open)resourceDialog();toast(state.favorites.has(value)?'Guardado en Mis favoritos':'Quitado de Mis favoritos');}
 else if(action==='today-new'){todayNew();render();}
 else if(action==='clear-filters'){state.filter={area:'',type:'',project:'',q:''};$('#search').value='';render();}
 else if(action==='close-resource')$('#resource-dialog').close();
 else if(action==='printable-share')void printableAction(value,target);
 else if(action==='printable-print')void printableAction(value,target,'print');
 else if(action==='assembly-tab'){state.assemblyTab=value;render();}
 else if(action==='question-category'){state.questionCategory=value;state.questionIndex=0;render();}
 else if(action==='question-next'){state.questionIndex=(state.questionIndex+1)%10;render();}
 else if(action==='challenge-next'){state.challengeIndex=(state.challengeIndex+1)%50;render();}
 else if(action==='question'){const [cat,index]=value.split('|');startProjection('question',index,cat);}
 else if(action==='challenge')startProjection('challenge',value);
 else if(action==='game')void A.launch(value);
 else if(action==='basket-level'){const p=state.projection;if(p?.kind==='cubos-canasta'&&BASKET_LEVELS[value]){p.basketLevel=value;p.basketRound=0;p.basketFinished=false;p.basketSequence=null;p.basketOptions=null;p.basketRemoved=[];p.basketShot=null;p.basketFigure=null;projectionRender();A.feedbackVoice('Nivel '+BASKET_LEVELS[value].name.toLocaleLowerCase('es-ES')+'. Cuenta los cubos y encesta.');}}
 else if(action==='basket-shot'){const p=state.projection,chosen=Number(value);if(!p||p.kind!=='cubos-canasta'||p.answered||p.basketAnimating||p.basketRemoved.includes(chosen))return;const amount=p.basketSequence?.[p.basketRound];if(!Number.isInteger(amount))return;const correct=chosen===amount;p.basketAnimating=true;A.feedbackVoice(correct?'¡Va hacia la canasta!':'Vamos a ver el lanzamiento.');animateBasketShot(target,correct,()=>{if(state.projection!==p)return;p.basketAnimating=false;if(correct){p.answered=true;p.basketShot={value:chosen,result:'score'};projectionRender();A.feedbackVoice('¡Dentro! Hay '+amount+' cubos.');window.ROSA_PDI_REWARD?.applause();window.ROSA_CLASSROOM?.burstConfetti?.();setTimeout(()=>{if(state.projection!==p||!p.answered)return;if(p.basketRound>=4)p.basketFinished=true;else p.basketRound++;p.answered=false;p.basketOptions=null;p.basketRemoved=[];p.basketShot=null;p.basketFigure=null;projectionRender();},1050);}else{p.basketRemoved.push(chosen);p.basketShot={value:chosen,result:'miss'};projectionRender();A.feedbackVoice('Ha tocado el aro y ha fallado. Prueba con otro balón.');setTimeout(()=>{if(state.projection===p&&!p.answered){p.basketShot=null;projectionRender();}},850);}});}
 else if(action==='basket-next'){const p=state.projection;if(p?.kind==='cubos-canasta'&&p.answered){if(p.basketRound>=4)p.basketFinished=true;else p.basketRound++;p.answered=false;p.basketOptions=null;p.basketRemoved=[];p.basketShot=null;p.basketFigure=null;projectionRender();}}
 else if(action==='basket-restart'){const p=state.projection;if(p?.kind==='cubos-canasta'){p.basketLevel=null;p.basketRound=0;p.basketFinished=false;p.answered=false;p.basketSequence=null;p.basketOptions=null;p.basketRemoved=[];p.basketShot=null;p.basketFigure=null;projectionRender();}}
 else if(action==='what-if-open')void A.launch('que-pasaria',{round:Number(value)||0});
 else if(action==='start-assembly'){
  state.assemblyLetter=Math.floor(Math.random()*27);
  startProjection('encargado');
 }
 else if(action==='assembly-after-duties'){
  const p=state.projection;
  if(p?.kind!=='encargado')return;
  const index=greetingDutyIndex(p);
  if(index>=0)startProjection('nombre-escribe',index,{assemblyGreeting:true});
  else startProjection('asistencia');
 }
 else if(action==='routine'){if(value==='encargado')state.assemblyLetter=Math.floor(Math.random()*27);if(value==='cancion'){A.stopVoice();$('#projector').close();location.hash='canciones';render();}else if(value==='galaxia')startProjection('palabra-imagen',0,{assemblyGalaxy:state.assemblyGroup});else if(value==='pregunta')startProjection('question',state.questionIndex,state.questionCategory);else if(value==='reto')startProjection('challenge',state.challengeIndex);else startProjection(value,value==='numero'?Math.floor(Math.random()*30):value==='letra'?(Number.isInteger(state.assemblyLetter)?state.assemblyLetter:(state.assemblyLetter=Math.floor(Math.random()*27))):0);}
 else if(action==='random-word')nextRandomWord();
 else if(action==='attendance-toggle'){const p=state.projection;if(p?.kind==='asistencia'&&Object.hasOwn(p.attendance,value)){p.attendance[value]=!p.attendance[value];if(target.classList.contains('hatch-egg')){p.hatchCount=null;p.counts.present=0;p.counts.absent=0;window.ROSA_PATITOS_ASISTENCIA.update(target,studentLabel(value),p.attendance[value]);}else if(target.classList.contains('train-wagon')){const absent=!p.attendance[value];target.classList.toggle('is-absent',absent);target.setAttribute('aria-pressed',String(absent));target.setAttribute('aria-label',value+(absent?', HOY NO HA VENIDO. MARCAR PRESENTE':', EN CLASE. MARCAR AUSENCIA'));target.querySelector('.wagon-status').textContent=absent?'HOY NO HA VENIDO':'EN CLASE';$('#attendance-train-status').textContent=value+(absent?' HOY NO HA VENIDO':' ESTÁ EN CLASE');}else projectionRender();}}
 else if(action==='pond-count-token'||action==='pond-count-erase'){
  const p=state.projection;
  const root=target.closest('.pond-writing');
  if(p?.kind==='asistencia'&&p.hatchCount&&root){
   const attendance=window.ROSA_PATITOS_ASISTENCIA;
   if(action==='pond-count-token')attendance.toggleCounted(p.hatchCount,value,target);
   else attendance.clearWriting(p.hatchCount,value,root);
  }
 }
 else if(action==='attendance-absent'){
  const p=state.projection;
  if(p?.kind==='asistencia'&&p.hatchCount&&state.assemblyGroup!=='vero'){
   p.attendanceStep='absent';
   projectionRender();
  }
 }
 else if(action==='attendance-tally'){
  const p=state.projection;
  if(p?.kind==='asistencia'&&state.assemblyGroup!=='vero'){
   p.attendanceStep='count';
   projectionRender();
  }
 }
 else if(action==='attendance-count'){const p=state.projection;if(p?.kind==='asistencia'){p.attendanceStep='count';if(state.assemblyGroup==='vero')p.counts={present:0,absent:0,girls:0,boys:0};projectionRender();}}
 else if(action==='attendance-names'){const p=state.projection;if(p?.kind==='asistencia'){p.attendanceStep='names';projectionRender();}}
 else if(action==='dino')startProjection('dino',value);
 else if(action==='dino-project-species'){
  const catalog=target.closest('[data-dino-catalog-root]');
  const fact=catalog?.querySelector('button[data-dino-catalog-fact][aria-pressed="true"]');
  startProjection('dino',value,{projectSpecies:target.dataset.speciesGroup||'especies',catalogFact:fact?.dataset.dinoCatalogFact,inlineSpecies:target.hasAttribute('data-species-detail')});
 }
 else if(action==='calm-garden-open')startProjection('calm-garden');
 else if(action==='dino-route-open'){
  const index=Number(value);
  if(Number.isInteger(index)&&index>=0&&index<window.ROSA_DINO_ROUTE.count){
   startProjection('dino-route',index);
   $('#projection-content .route-pdi h2')?.focus();
  }
 }
 else if(action==='dino-route-era'&&state.projection?.kind==='dino-route'){
  if(['triassic','jurassic','cretaceous'].includes(value)){
   const notebook=state.projection;
   window.ROSA_DINO_ROUTE.unmount();
   startProjection('dino-world',0,{era:value,routeNotebook:notebook});
  }
 }
 else if(action==='dino-route-return')restoreRouteNotebook();
 else if(action.startsWith('dino-route-')&&state.projection?.kind==='dino-route'){
  if(window.ROSA_DINO_ROUTE.update(state.projection,action.slice('dino-route-'.length),Number(value))){
   projectionRender();
   const selector=action==='dino-route-answer'?'[data-action="dino-route-answer"][data-value="'+value+'"]':['dino-route-step','dino-route-erase'].includes(action)?'.route-pdi h3':'.route-pdi h2';
   $('#projection-content '+selector)?.focus();
  }
 }
 else if(action==='dino-era-open')startProjection('dino-world',0,{era:value});
 else if(action==='dino-tab'){state.dinoTab=value;render();}
 else if(action==='dino-video-play')playDinoVideo(value);
 else if(action==='dino-video-remove'){
  const index=dinoVideos.findIndex(video=>video.id===value);
  if(index<0)return;
  const [video]=dinoVideos.splice(index,1);
  if(!saveDinoVideos()){dinoVideos.splice(index,0,video);return;}
  render();
 }
 else if(action==='kusama-tab'){state.kusamaTab=value;render();}
 else if(action==='story-open')openStory(value);
 else if(action==='story-prev'){if(state.story&&state.story.page>0){state.story.page--;renderStory();}}
 else if(action==='story-next'){if(state.story){const book=window.ROSA_STORIES.ready.find(item=>item.id===state.story.id);if(book?.pages&&state.story.page<book.pages.length-1){state.story.page++;renderStory();}}}
 else if(action==='story-close')closeProjector();
 else if(action==='projection-next')A.next();
 else if(action==='word-picture-restart'){const p=state.projection;if(p?.kind==='palabra-imagen'){p.round=0;p.payload={};p.answered=false;p.rewarded=false;projectionRender();}}
 else if(action==='consonant-reveal'){const p=state.projection;if(p?.kind==='consonante-inicial'){p.wordRevealed=!p.wordRevealed;projectionRender();}}
 else if(action==='hide-piece'){state.projection.hidden=true;projectionRender();}
 else if(action==='hide-name-model'){state.projection.hidden=true;state.projection.nameBuild=[];state.projection.nameUsed=[];state.projection.nameMessage='';projectionRender();}
 else if(action==='name-letter'){const p=state.projection;if(!p||p.kind!=='nombre-escribe'||p.answered)return;const split=value.indexOf('|'),index=Number(value.slice(0,split)),letter=decodeURIComponent(value.slice(split+1)),target=[...nameStudent(p).toLocaleUpperCase('es-ES').replace(/\s/g,'')];if(p.nameUsed.includes(index))return;let voice='';if(letter===target[p.nameBuild.length]){p.nameWrongIndex=null;p.nameBuild.push(letter);p.nameUsed.push(index);p.nameMessage='¡Sí! Busca la siguiente letra.';voice='¡Muy bien! Busca la siguiente letra.';if(p.nameBuild.length===target.length){p.answered=true;p.nameMessage='¡Nombre completo!';voice=pdiPraiseVoice(p.round);window.ROSA_PDI_REWARD?.applause();window.ROSA_CLASSROOM?.burstConfetti?.();window.ROSA_PDI_REWARD?.confetti?.();}}else{p.nameWrongIndex=index;p.nameMessage='Esa no es la letra que sigue. Busca otra.';voice='Esa no es la letra que sigue. Busca otra.';}projectionRender();A.feedbackVoice(voice);}
 else if(action==='answer')answer(target);
 else if(action==='relate-pick'){
  const p=state.projection;if(!p||!['relaciona-dino','relaciona-vocabulario','relaciona-cantidades'].includes(p.kind)||p.answered)return;
   if(p.relatePointerHandledUntil>Date.now())return;
   const [side,id]=value.split('|');if(p.relateMatched.includes(id))return;
   if(!p.relateSelected||p.relateSelected.side===side){p.relateSelected={side,id};projectionRender();return;}
   if(p.relateSelected.id===id){
     p.relateMatched.push(id);p.relateSelected=null;
     const complete=p.relateMatched.length===p.relateItems.length;
     if(complete){p.answered=true;const praise=pdiPraise(p.relateItems.length);const headline=A.won(p,praise)||praise;playPdiApplause();window.ROSA_CLASSROOM?.burstConfetti?.();A.feedbackVoice(praise);projectionRender();$('#game-feedback').innerHTML=celebration(p.round,'',headline);$('#game-feedback').scrollIntoView?.({block:'nearest'});}
     else projectionRender();
   }else{p.relateSelected=null;projectionRender();}
 }
 else if(action==='emotion'){if(state.projection?.answered)return;const p=state.projection;p.answered=true;const message=value==='Paso turno'?'Está bien. Puedes escuchar.':'Gracias por compartirlo. ¿Qué necesitas ahora?';if(p.kind==='emociones'){p.emotionScene={'Confusión':'colores','Alegría':'alegria','Tristeza':'tristeza','Enfado':'enfado','Miedo':'miedo','Calma':'calma','Cariño':'carino'}[value]||null;p.emotionMessage=message;projectionRender();}else{$('#game-feedback').textContent=message;target.classList.add('correct');}A.feedbackVoice(message);}
 else if(action==='emotion-back'){const p=state.projection;if(p?.kind==='emociones'){p.answered=false;delete p.emotionScene;delete p.emotionMessage;projectionRender();}}
 else if(action==='weather'){state.projection.weather=value;projectionRender();}
 else if(action==='season'){$('#game-feedback').textContent='Observamos los cambios de '+value.toLowerCase()+'.';target.classList.add('correct');A.feedbackVoice($('#game-feedback').textContent);}
 else if(action==='weekday'){const p=state.projection,index=Number(value),days=['LUNES','MARTES','MIÉRCOLES','JUEVES','VIERNES'],today=(new Date().getDay()+6)%7;if(p?.kind==='dia-semana'&&Number.isInteger(index)&&index>=0&&index<5){p.weekday=index;projectionRender();A.feedbackVoice(today<5&&index===today?'¡Muy bien! Hoy es '+days[index].toLocaleLowerCase('es-ES')+'.':today<5?'Prueba otra vez. Ese no es el día de hoy.':'Hoy no es día de cole.');}}
 else if(action==='duty-random'){const names=assemblyStudents(),role=value,current=state.projection.duties[role],pool=names.filter(name=>name!==current),chosen=pool[Math.floor(Math.random()*pool.length)]||names[0];state.projection.duties[role]=chosen;updateProjectedDuty(role,chosen);A.feedbackVoice(window.ROSA_SCENES.dutySpeech(role,studentLabel(chosen)));}
 else if(action==='assembly-duty-random'){const names=assemblyStudents(),duties=assemblyDutyState(),role=value,current=duties[role],pool=names.filter(name=>name!==current),chosen=pool[Math.floor(Math.random()*pool.length)]||names[0];duties[role]=chosen;render();A.announce(window.ROSA_SCENES.dutySpeech(role,studentLabel(chosen)));}
 else if(action==='song-link-add'){const title=$('#song-title')?.value.trim();if(!title){toast('Escribe el nombre de la canción.');return;}const input=$('#song-link'),raw=input?.value.trim();try{const url=new URL(raw),host=url.hostname.toLowerCase();if(!(host==='youtu.be'||host==='youtube.com'||host.endsWith('.youtube.com')))throw new Error('youtube');const id=youtubeId(url.href);if(!id)throw new Error('youtube');const titles=readLocal('rosa-song-titles-v1',{});titles[id]=title;localStorage.setItem('rosa-song-titles-v1',JSON.stringify(titles));if(!state.songLinks.some(link=>youtubeId(link)===id))state.songLinks.push(url.href);localStorage.setItem('rosa-song-links-v1',JSON.stringify(state.songLinks));render();toast('Canción guardada.');}catch{toast('Pega un enlace válido de YouTube.');}}
 else if(action==='song-link-remove'){const index=Number(value);if(Number.isInteger(index)&&index>=0&&index<state.songLinks.length){state.songLinks.splice(index,1);try{localStorage.setItem('rosa-song-links-v1',JSON.stringify(state.songLinks));}catch{}render();}}
 else if(action==='song-manager'){A.stopVoice();if($('#projector').open)$('#projector').close();location.hash='canciones';render();}
 else if(action==='calendar-today'){state.projection.date=new Date();projectionRender();}
 else if(action==='calendar-month'){const p=state.projection;if(p?.kind==='calendario'&&p.payload?.externalCalendar){const next=new Date(p.date);next.setDate(1);next.setMonth(next.getMonth()+Number(value));p.date=next;projectionRender();}}
 else if(action==='count'){
  const [key,delta]=value.split('|'),p=state.projection;
  p.counts[key]=Math.max(0,Math.min(40,p.counts[key]+Number(delta)));
  if(p.attendanceStep==='tally'){
   target.closest('.counter-group').querySelector('output').value=p.counts[key];
  }else{
   p.countDetails=['girls','boys'].includes(key);
   projectionRender();
  }
 }
 else if(action==='reveal-riddle'){$('#riddle-answer').classList.remove('hidden');target.disabled=true;A.feedbackVoice(pick(D.riddles,state.projection.round)[1]);}
 else if(action==='memory-flip')memoryFlip(Number(value));
 else if(action==='close-projection')closeProjector();
 else if(action==='print-view')window.print();
 else if(action==='name-project'){const name=$('#child-name')?.value.trim();if(name)startProjection('nombre',0,name.toLocaleUpperCase('es-ES').replace(/\s/g,''));else toast('Escribe primero un nombre.');}
 else if(action==='name-print')printName();
 else if(action==='pattern-print')printPattern();
});
document.addEventListener('change',event=>{const t=event.target;if(t.dataset.dutyRole){event.stopImmediatePropagation();state.projection.duties[t.dataset.dutyRole]=t.value;updateProjectedDuty(t.dataset.dutyRole,t.value);if(t.value)A.feedbackVoice(window.ROSA_SCENES.dutySpeech(t.dataset.dutyRole,studentLabel(t.value)));return;}if(!t.dataset.assemblyDutyRole)return;event.stopImmediatePropagation();assemblyDutyState()[t.dataset.assemblyDutyRole]=t.value;render();if(t.value)A.announce(window.ROSA_SCENES.dutySpeech(t.dataset.assemblyDutyRole,studentLabel(t.value)));},true);
document.addEventListener('input',event=>{
 const input=event.target;
 if(input.dataset?.studioCustom!==undefined)window.ROSA_SHEETS.updateCustomText(input);
});
document.addEventListener('change',event=>{const t=event.target;if(window.ROSA_MISSIONS?.change(event))return;if(A.change(t))return;if(t.dataset.filter){state.filter[t.dataset.filter]=t.value;render();}else if(t.id==='ink-mode'){state.ink=t.value;try{localStorage.setItem('rosa-ink',JSON.stringify(state.ink));}catch{}resourceDialog();}else if(t.id==='pattern-mode'){state.projection.pattern=t.value;state.projection.answered=false;projectionRender();}else if(t.id==='name-student'){state.projection.round=Number(t.value);state.projection.nameRound=null;projectionRender();}else if(t.id==='assembly-letter'){state.projection.round=Number(t.value);state.assemblyLetter=Number(t.value);projectionRender();}else if(t.id==='assembly-number'){state.projection.round=Number(t.value);projectionRender();}else if(t.dataset.dutyRole){state.projection.duties[t.dataset.dutyRole]=t.value;updateProjectedDuty(t.dataset.dutyRole,t.value);if(t.value)A.feedbackVoice(window.ROSA_SCENES.dutySpeech(t.dataset.dutyRole,t.value));}else if(t.dataset.assemblyDutyRole){state.assemblyDuties[t.dataset.assemblyDutyRole]=t.value;render();if(t.value)A.announce(window.ROSA_SCENES.dutySpeech(t.dataset.assemblyDutyRole,t.value));}else if(t.id==='assembly-date'&&t.value){const dt=new Date(t.value+'T12:00:00');if(!isNaN(dt)){state.projection.date=dt;projectionRender();}}});
document.addEventListener('submit',event=>{if(event.target.id==='dino-video-form'){event.preventDefault();addDinoVideo(event.target);}});
$('#global-search').addEventListener('submit',event=>{event.preventDefault();state.filter={area:'',type:'',project:'',q:$('#search').value.trim()};if(route()==='banco')render();else location.hash='banco';});
$('#search-toggle').addEventListener('click',()=>{const form=$('#global-search'),open=form.classList.toggle('expanded');$('#search-toggle').setAttribute('aria-expanded',String(open));if(open)$('#search').focus();else $('#search-toggle').blur();});
$('#search').addEventListener('keydown',event=>{if(event.key==='Escape'){$('#global-search').classList.remove('expanded');$('#search-toggle').setAttribute('aria-expanded','false');$('#search-toggle').focus();}});
$('#menu-button').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#menu-button').setAttribute('aria-expanded',String(open));});
$('#sidebar-close').addEventListener('click',()=>{$('#sidebar').classList.remove('open');$('#menu-button').setAttribute('aria-expanded','false');$('#menu-button').focus();});
$('#projector').addEventListener('cancel',event=>{
 event.preventDefault();
 closeProjector();
});
$('#projector').addEventListener('close',()=>{
 if(!$('#projector').open)finishProjector();
});

let activePdiSurface=null,pdiOwnsNative=false,pdiRequestPending=false;
const nativePdiFullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
function exitNativePdiFullscreen(){
 return (document.exitFullscreen||document.webkitExitFullscreen)?.call(document)?.catch?.(()=>{});
}
async function enterPdiFullscreen(surface){
 activePdiSurface=surface;
 const root=document.documentElement;
 const request=root?.requestFullscreen||root?.webkitRequestFullscreen;
 if(!request||nativePdiFullscreen()||pdiRequestPending||window.navigator?.userActivation?.isActive===false)return;
 pdiRequestPending=true;
 try{
  // Keep modal dialogs and any nested player visible in the fullscreen document.
  await request.call(root);
  pdiOwnsNative=nativePdiFullscreen()===root;
  if(!activePdiSurface&&pdiOwnsNative){
   pdiOwnsNative=false;
   exitNativePdiFullscreen();
  }
 }catch{/* The surface already fills the viewport when native fullscreen is unavailable. */}
 finally{pdiRequestPending=false;}
}
function leavePdiFullscreen(surface){
 if(activePdiSurface!==surface)return;
 activePdiSurface=null;
 if(pdiOwnsNative&&nativePdiFullscreen())exitNativePdiFullscreen();
 pdiOwnsNative=false;
}
function onPdiFullscreenChange(){
 if(!nativePdiFullscreen())pdiOwnsNative=false;
}
document.addEventListener('fullscreenchange',onPdiFullscreenChange);
document.addEventListener('webkitfullscreenchange',onPdiFullscreenChange);
function openProjector(fullscreen=true){
 const projector=$('#projector');
 if(!projector.open)projector.showModal();
 document.body.classList.add('story-fullscreen-fallback');
 if(fullscreen&&activePdiSurface!==projector)void enterPdiFullscreen(projector);
}
function finishProjector(){
 window.ROSA_DINO_ROUTE?.unmount();
 if(state.projection?.kind==='calm-garden')window.ROSA_CALM_GARDEN.close();
 if(state.projection)A.close();
 state.projection=null;
 state.story=null;
 $('#projection-content').innerHTML='';
 document.body.classList.remove('story-fullscreen-fallback');
 leavePdiFullscreen($('#projector'));
}
function restoreRouteNotebook(){
 const notebook=state.projection?.payload?.routeNotebook;
 if(!notebook)return false;
 A.stopVoice?.();state.projection=notebook;projectionRender();
 $('#projector').scrollTop=0;$('#projection-content .nb-page-heading h2')?.focus();
 return true;
}
$('#projector').addEventListener('cancel',event=>{if(state.projection?.payload?.routeNotebook){event.preventDefault();restoreRouteNotebook();}});
function closeProjector(){
 if(restoreRouteNotebook())return;

 const projector=$('#projector');
 if(projector.open)projector.close();
 finishProjector();
}
document.addEventListener('keydown',event=>{if(!state.story)return;const book=window.ROSA_STORIES.ready.find(item=>item.id===state.story.id);if(!book?.pages)return;if(event.key==='ArrowRight'){event.preventDefault();if(state.story.page<book.pages.length-1){state.story.page++;renderStory();}}else if(event.key==='ArrowLeft'&&state.story.page>0){event.preventDefault();state.story.page--;renderStory();}});
$('.skip').addEventListener('click',event=>{event.preventDefault();$('#contenido').focus();});
window.addEventListener('hashchange',resetForRoute);
window.addEventListener('storage',event=>{if(event.key==='rosa-favorites-v2'){const vals=readLocal('rosa-favorites-v2',[]);state.favorites=new Set(Array.isArray(vals)?vals.filter(id=>getResource(id)):[]);render();}});
// El listado de páginas es auxiliar: una respuesta retenida no espera indefinidamente.
(async()=>{const controller=typeof AbortController==='function'?new AbortController():null;let timer;const deadline=new Promise((resolve,reject)=>{timer=setTimeout(()=>{controller?.abort();reject(new Error('materials-timeout'));},10000);});const request=(async()=>{const r=await fetch('materials.json',{signal:controller?.signal});if(!r.ok)throw new Error('materials');return r.json();})();try{const m=await Promise.race([request,deadline]);state.materials=m;if($('#resource-dialog').open)resourceDialog();}catch{toast('No se pudo cargar el número de páginas. Los PDF siguen disponibles.');}finally{clearTimeout(timer);}})();
todayNew();resetForRoute();A.init();
window.ROSA_STARTUP?.appReady();










