'use strict';
window.ROSA_WINTER=(()=>{
 const S=[
 ['EL TIEMPO',[['FRÍO','pdf-0-0'],['LLUEVE','pdf-0-1'],['VIENTO','pdf-0-2'],['NIEVE','snow-real']]],
 ['FRUTAS DEL INVIERNO',[['NARANJA','winter-orange'],['AGUACATE','pdf-0-3'],['UVAS','pdf-0-4'],['KIWI','pdf-0-5']]],
 ['NOS ABRIGAMOS',[['ABRIGO','winter-new-12'],['PULÓVER','pdf-1-0'],['GORRO','winter-new-11'],['GUANTES','winter-0-0']]],
 ['ROPA PARA SALIR',[['BOTAS','winter-0-3'],['PARAGUAS','pdf-1-1'],['ANORAK','pdf-1-2'],['BUFANDA','winter-0-5']]],
 ['ESTAMOS CALENTITOS',[['MANTA','pdf-1-3'],['CHIMENEA','winter-2-5'],['ESTUFA','winter-new-10'],['RADIADOR','winter-3-5']]],
 ['COMIDAS Y BEBIDAS',[['SOPA','pdf-1-4'],['CHOCOLATE CON CHURROS','pdf-1-5'],['INFUSIÓN','pdf-2-0'],['COLA CAO','pdf-2-1']]],
 ['COLORES DEL INVIERNO',[['AZUL','color-azul'],['CELESTE','color-celeste'],['VIOLETA','color-violeta'],['GRIS','color-gris']]],
 ['ANIMALES DE OTROS LUGARES',[['PINGÜINO','pdf-2-2'],['FOCA','pdf-2-3'],['OSO POLAR','pdf-2-4'],['LOBO','pdf-2-5']]]
 ];
 const all=S.flatMap(s=>s[1]),byLabel=new Map(all.map(x=>[x[0],x]));
 const colors={azul:'#215ac0',celeste:'#91d9f5',violeta:'#9561bb',gris:'#9fa6ad'};
 let mode='hub',pageIndex=0,seen=new Set(),activity=null,round=0,solved=false;
 const B=(label,action,value='')=>`<button type="button" data-winter="${action}" data-value="${value}">${label}</button>`;
 const picture=(label)=>{const entry=byLabel.get(label);if(!entry)return `<span class="winter-text-card">${label}</span>`;const file=entry[1];if(file==='snow-real')return '<img src="https://images.pexels.com/photos/12956072/pexels-photo-12956072.jpeg?auto=compress&amp;w=1000" alt="NIEVE: fotografía de nieve real en el suelo" draggable="false" referrerpolicy="no-referrer">';return file.startsWith('color-')?`<span class="winter-swatch" style="background:${colors[file.slice(6)]}" role="img" aria-label="${label}"></span>`:`<img src="assets/christmas/${file}.webp" alt="${label}" draggable="false">`;};
 const acts={
 animales:{title:'CONOCEMOS OTROS ANIMALES',icon:'🐧',desc:'OBSERVAMOS ANIMALES DE OTROS LUGARES.',qs:[['BUSCA EL PINGÜINO.','PINGÜINO',['FOCA','PINGÜINO','LOBO']],['BUSCA LA FOCA.','FOCA',['FOCA','OSO POLAR','LOBO']],['BUSCA EL OSO POLAR.','OSO POLAR',['LOBO','FOCA','OSO POLAR']],['BUSCA EL LOBO.','LOBO',['PINGÜINO','LOBO','FOCA']]]},
 estaciones:{title:'LAS ESTACIONES',icon:'🍂',desc:'DESCUBRIMOS QUÉ ESTACIÓN VIENE DESPUÉS.',qs:[['DESPUÉS DEL OTOÑO LLEGA…','INVIERNO',['VERANO','INVIERNO','PRIMAVERA']],['DESPUÉS DEL INVIERNO LLEGA…','PRIMAVERA',['OTOÑO','PRIMAVERA','VERANO']],['DESPUÉS DE LA PRIMAVERA LLEGA…','VERANO',['INVIERNO','OTOÑO','VERANO']],['DESPUÉS DEL VERANO LLEGA…','OTOÑO',['OTOÑO','PRIMAVERA','INVIERNO']]]},
 ropa:{title:'¿QUÉ ME PONGO?',icon:'🧥',desc:'ELIGE ROPA SEGÚN EL TIEMPO.',qs:[['LLUEVE. ¿QUÉ NOS PROTEGE DE LA LLUVIA?','PARAGUAS',['PARAGUAS','MANTA','RADIADOR']],['HACE FRÍO. ¿QUÉ PONEMOS EN LAS MANOS?','GUANTES',['GORRO','GUANTES','BOTAS']],['¿QUÉ NOS ABRIGA EL CUELLO?','BUFANDA',['BOTAS','BUFANDA','PARAGUAS']],['HACE FRÍO. ¿QUÉ NOS PONEMOS EN LA CABEZA?','GORRO',['MANTA','GUANTES','GORRO']],['¿QUÉ NOS PONEMOS EN LOS PIES?','BOTAS',['BOTAS','PULÓVER','BUFANDA']],['¿QUÉ PRENDA ABRIGA EL TRONCO Y LOS BRAZOS?','PULÓVER',['GUANTES','PULÓVER','GORRO']]]},
 frutas:{title:'LA CESTA DE FRUTAS',icon:'🍊',desc:'RECONOCE LAS FRUTAS DEL INVIERNO.',qs:[['BUSCA LA NARANJA.','NARANJA',['KIWI','NARANJA','AGUACATE']],['BUSCA EL AGUACATE.','AGUACATE',['AGUACATE','UVAS','NARANJA']],['BUSCA LAS UVAS.','UVAS',['KIWI','NARANJA','UVAS']],['BUSCA EL KIWI.','KIWI',['NARANJA','KIWI','AGUACATE']],['¿CUÁL DE ESTAS IMÁGENES ES UNA FRUTA?','UVAS',['MANTA','UVAS','PARAGUAS']]]},
 calor:{title:'NOS CALENTAMOS',icon:'☕',desc:'CLASIFICA LO QUE NOS AYUDA A ENTRAR EN CALOR.',qs:[['¿CON QUÉ NOS TAPAMOS CUANDO TENEMOS FRÍO?','MANTA',['PARAGUAS','MANTA','UVAS']],['¿CUÁL SIRVE PARA CALENTAR UNA HABITACIÓN?','RADIADOR',['RADIADOR','GUANTES','BOTAS']],['¿QUÉ COMIDA PODEMOS TOMAR CALENTITA?','SOPA',['KIWI','SOPA','NARANJA']],['¿QUÉ BEBIDA SUELE SERVIRSE CALIENTE?','INFUSIÓN',['NIEVE','INFUSIÓN','UVAS']],['BUSCA LA ESTUFA.','ESTUFA',['ESTUFA','MANTA','PULÓVER']],['BUSCA LA CHIMENEA.','CHIMENEA',['RADIADOR','CHIMENEA','PARAGUAS']]]},
 colores:{title:'COLORES DEL INVIERNO',icon:'🎨',desc:'BUSCA AZUL, CELESTE, VIOLETA Y GRIS.',qs:['AZUL','CELESTE','VIOLETA','GRIS'].map((c,i)=>['BUSCA EL COLOR '+c+'.',c,[c,...['AZUL','CELESTE','VIOLETA','GRIS'].filter(x=>x!==c)].slice(0,3).sort((a,b)=>a.localeCompare(b))])},
 meses:{title:'LOS MESES DE INVIERNO',icon:'📅',desc:'DESCUBRE EL ORDEN DE LOS MESES.',qs:[['EL INVIERNO EMPIEZA EN UNA PARTE DE…','DICIEMBRE',['DICIEMBRE','JUNIO','AGOSTO']],['DESPUÉS DE DICIEMBRE VIENE…','ENERO',['MARZO','ENERO','JULIO']],['DESPUÉS DE ENERO VIENE…','FEBRERO',['ABRIL','FEBRERO','MAYO']],['EL INVIERNO TERMINA EN UNA PARTE DE…','MARZO',['SEPTIEMBRE','MARZO','JULIO']]]},
 };
 function header(title){return `<header class="winter-header"><a href="#pdi">← PDI</a><strong>${title}</strong><div>${B('INVIERNO','hub')}${B('⛶','fullscreen')}</div></header>`;}
 function credits(){return '<p class="winter-source">ADAPTADO DEL PDF «EL INVIERNO». PICTOGRAMAS: SERGIO PALAO · ARASAAC. FOTOGRAFÍAS DEL ORIGINAL: #SOYVISUAL · CRISTINA CASTELLANO RIVERO · CC BY-NC-SA. AQUÍ SE UTILIZAN IMÁGENES NUEVAS DE ESTILO FOTOGRÁFICO.</p>';}
 function page(){
 if(mode==='vocab'){const [title,items]=S[pageIndex];return `<section class="winter-full">${header('PALABRAS DE INVIERNO')}<h1>${title}</h1>${pageIndex===7?'<p class="winter-note">LOS OBSERVAMOS PARA CONOCERLOS. NO SON ANIMALES PROPIOS DE NUESTRO PUEBLO.</p>':''}<div class="winter-cards">${items.map(([label],i)=>`<button data-winter="reveal" data-value="${i}" aria-label="Descubrir imagen ${i+1}">${picture(label)}<strong>${seen.has(i)?label:'¿QUÉ VES?'}</strong></button>`).join('')}</div><footer>${B('← ANTERIOR','prev')}<span>${pageIndex+1} / ${S.length}</span>${B(pageIndex===S.length-1?'TERMINAR':'SIGUIENTE →',pageIndex===S.length-1?'hub':'next')}</footer></section>`;}
 if(mode==='play'){const a=acts[activity];if(round>=a.qs.length)return `<section class="winter-full winter-end">${header(a.title)}<h1>¡LO HEMOS CONSEGUIDO!</h1><p>HEMOS COMPARTIDO ${a.qs.length} RETOS.</p>${B('OTRA VEZ','start',activity)}${B('ELEGIR ACTIVIDAD','hub')}</section>`;const [prompt,correct,options]=a.qs[round];return `<section class="winter-full">${header(a.title)}<p class="winter-progress">RETO ${round+1} / ${a.qs.length}</p><h1>${prompt}</h1><div class="winter-options">${options.map(label=>`<button data-winter="answer" data-value="${label}">${picture(label)}<strong>${['meses','fiestas','estaciones'].includes(activity)?label:''}</strong></button>`).join('')}</div><p class="winter-feedback" role="status">${solved?'¡MUY BIEN!':'OBSERVA Y ELIGE.'}</p><footer>${B('VOLVER A ACTIVIDADES','hub')}${solved?B('SIGUIENTE →','advance'):''}</footer></section>`;}
 const thumbs={animales:'christmas/pdf-2-4.webp',estaciones:'patitos-acuarela/estacion.webp',ropa:'christmas/pdf-1-2.webp',frutas:'christmas/winter-orange.webp',calor:'christmas/winter-2-5.webp',colores:'christmas/colores-invierno.svg',meses:'patitos-acuarela/calendario.webp'};
 const card=(title,src,action,value='')=>`<button type="button" class="pdi-catalog-card" data-winter="${action}" data-value="${value}"><img src="assets/${src}" width="480" height="270" alt="" loading="lazy" decoding="async"><span class="pdi-catalog-caption"><strong>${title}</strong><span aria-hidden="true">▶</span></span></button>`;
 return `<section class="pdi-page-section winter-catalog"><header class="page-head"><div><span class="eyebrow">PIZARRA DIGITAL</span><h1>INVIERNO</h1><p>VOCABULARIO Y ACTIVIDADES DE INVIERNO.</p></div></header>${window.ROSA_AULA.pdiNav('invierno')}<section class="panel pdi-games-browser" aria-label="Vocabulario y actividades de invierno"><div class="pdi-catalog-grid">${card('VOCABULARIO DE INVIERNO','christmas/winter-new-12.webp','vocab')}${Object.entries(acts).map(([id,a])=>card(a.title,thumbs[id],'start',id)).join('')}</div></section>${credits()}</section>`;
 }
 function render(){document.querySelector('#contenido').innerHTML=page();}
 document.addEventListener('click',event=>{const el=event.target.closest('[data-winter]');if(!el)return;const {winter:action,value}=el.dataset;
 if(action==='fullscreen'){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});return;}
 if(action==='hub'){mode='hub';}
 else if(action==='vocab'){mode='vocab';pageIndex=0;seen=new Set();}
 else if(action==='next'||action==='prev'){pageIndex=Math.max(0,Math.min(S.length-1,pageIndex+(action==='next'?1:-1)));seen=new Set();}
 else if(action==='reveal'){const i=Number(value);seen.add(i);el.querySelector('strong').textContent=S[pageIndex][1][i][0];el.setAttribute('aria-label',S[pageIndex][1][i][0]);return;}
 else if(action==='start'){if(!acts[value])return;activity=value;mode='play';round=0;solved=false;}
 else if(action==='answer'){if(solved)return;const correct=acts[activity].qs[round][1];if(value!==correct){el.classList.add('winter-retry');document.querySelector('.winter-feedback').textContent='PRUEBA OTRA VEZ. OBSERVAMOS JUNTOS.';return;}solved=true;render();const buttons=document.querySelectorAll('[data-winter="answer"]');buttons.forEach(b=>{b.disabled=true;if(b.dataset.value===correct)b.classList.add('winter-correct');});return;}
 else if(action==='advance'){if(!solved)return;round++;solved=false;}
 render();
 });
 window.addEventListener('hashchange',()=>{mode='hub';seen=new Set();});
 return {page,sections:S,activities:acts,picture};
})();
